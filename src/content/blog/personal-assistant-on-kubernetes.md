---
title: A personal AI assistant on my Kubernetes homelab
description: How I run an agent, an email triage copilot and a self-hosted LLM on k3s, with one GPU that stays free most of the day.
published: 2026-10-19
tags:
  - agents
  - llm
  - kubernetes
  - homelab
draft: false
---

Since early October I have been building a personal assistant that runs on the same k3s node as my media server. It reads my mail, labels and files it, drafts replies, answers questions about my notes and calendar, and talks to me on Discord. Everything runs locally except one deliberate exit to Claude for hard tasks.

## What runs in the namespace

The `assistant` namespace runs:

- `mail`: talks to Proton Mail Bridge over IMAP and exposes folders, search, read, label, archive and draft as MCP tools. The same pod runs the triage loop and serves a small web console.
- `vllm`: Qwen 3.5 9B (AWQ, 4-bit) behind an OpenAI-compatible API, on a single 16 GB GPU.
- `router`: a small proxy of my own in front of vLLM. It wakes the model on request and puts it back to sleep when nobody is using it.
- `vault`: read-only MCP tools over my Obsidian vault.
- `hermes`: the agent, running the upstream Hermes Agent image. Its model is Qwen through the router, and its tools are the mail and vault MCP servers.
- `mlflow`: traces from every service and one run per evaluation.

```
            Proton Mail Bridge (host, 127.0.0.1)
                        │ IMAP
   ┌────────────────────┴───────────────────────┐
   │ mail pod (hostNetwork)                     │
   │  mcp ──── MCP tools (no send)              │
   │  triage ─ every 5 min: labels, folder,     │
   │           drafts; serves the console       │
   └───────────────┬────────────────────────────┘
                   │ OpenAI API
                   ▼
               router ──► vllm (GPU)
       wakes on request, sleeps after 15 min idle

   hermes (agent) ── model: router ── tools: mail, vault, ask-claude
   mlflow ◄── spans from mail, router, vLLM and hermes
```

## One GPU, shared with everything else

The GPU in this machine is also the one I train models and play games on, so the assistant cannot hold it all day. vLLM has a sleep mode that frees the weights and KV cache while keeping the process alive, and waking it takes about 2 seconds since the weights reload from a local volume.

The router does the bookkeeping. When a request arrives and vLLM is asleep, it wakes it, holds the request (and any others that arrive meanwhile) and forwards it once the model is ready, streaming included. After 15 minutes with nothing in flight it puts vLLM back to sleep. The timeout is in a ConfigMap that the router rereads, so I can change it without a restart.

Sleep mode needs vLLM's dev endpoints (`/sleep`, `/wake_up`, `/collective_rpc`), and those let anyone who reaches them run worker methods. So vLLM sits behind its own Service, the router only forwards paths under `/v1/`, and a NetworkPolicy lets nothing but the router in:

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: vllm-engine
  namespace: assistant
spec:
  podSelector:
    matchLabels:
      app.kubernetes.io/name: vllm
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app.kubernetes.io/name: router
      ports:
        - port: 8000
```

Two vLLM flags mattered. The default of 256 concurrent sequences reserves more KV cache than a 16 GB card has left for a single user, so `--max-num-seqs=4`. The quantized checkpoint ships no sampling defaults, so vLLM sampled at temperature 1.0 and the agent skipped the mail tool on about half of "how many unread emails do I have?" turns. Forcing greedy decoding with `--override-generation-config={"temperature": 0}` fixed it. The Deployment itself uses the `Recreate` strategy, since there is only one GPU to hand over.

To free the GPU completely, I scale vLLM to zero replicas. The router then holds requests for up to five minutes and answers 503 with `Retry-After`.

## Mail triage as multiple choice

Triage runs every five minutes over unread mail. It adds labels, moves mail into a small set of folders (Needs reply, Keep around, To archive, To delete, Feed) and, when an email needs a simple answer, saves a draft reply to Proton. It never sends anything.

The decisions come from a question tree: "What is this email?" picks a group (personal mail, documents, bulk feed), then a second question picks a label within the group. Each question goes to the model with its options as letters, and vLLM is constrained to answer with exactly one letter. The softmax over those letters' log probabilities gives a usable confidence, so each label gets a threshold, and below it the email gets no label. A question takes about 0.2 seconds once the model is awake.

Some labels need no model at all. Mail that came through my university accounts gets its label from the address, by rule. When two or more validated emails from the same sender share a label, new mail from that sender gets it too.

Later I moved classification off the GPU entirely: a 4B model with a scoring head, merged and quantized to 4 bits and run by llama.cpp on the CPU at low priority. It takes about 13 seconds per email, which is fine every five minutes, and on my eval split it scored a macro F1 of 0.81 with fewer wrong labels than the 9B model. Now the GPU only wakes for drafts and the agent.

## Evaluation from my own corrections

The ground truth comes from my own mail app. Each email gets a ledger row keyed by its Message-ID, holding the labels it already had, the model's answer and what triage wrote. Every hour a sweep compares that with the labels and folder the email has now. Whatever I changed in the Proton app, and kept that way for a couple of hours, becomes ground truth with the model's answer stored next to it.

A hash of the Message-ID decides train or eval, so the split never shifts as examples are added. The console has a Backtest page that scores the current question tree on the eval split against the previous run: exact match, per-label precision and recall, folder accuracy with a confusion table, and every miss linked to its email. Answers are cached by model, question and email, so editing one question only re-asks that question. Each backtest is logged as an MLflow run with the label tree as an artifact.

Writing to Proton is behind switches (labels, one per folder) that start off. With a switch off, triage only logs what it would have done, which made it easy to run the whole thing in dry run for a few days before trusting it.

## The agent, and when it asks for help

Hermes is the agent I talk to on Discord and from the console's Chat page. It uses the same mail tools as the console, served from the same index, so a draft it writes shows up in the mail client marked as its own. Tool approvals are on, and a request with nobody around to approve it is denied. The MCP server rejects requests without a bearer token, and there is no send tool.

When a task is too much for Qwen, Hermes can call `ask-claude`, a small wrapper that runs Claude Code in print mode (prepaid API key first, my subscription as a fallback) with a fixed set of flags: read and search tools only, a working directory it can't leave, at most 30 turns, no saved sessions and a clean environment that doesn't carry the MCP token. The wrapper enforces a daily cap of calls and dollars and logs every call with its tokens and cost. It is not a hard wall, since Hermes and Claude run as the same user; the container is the real sandbox.

## Tracing

mail, the router and vLLM all export OpenTelemetry spans to MLflow and pass a `traceparent` along, so one triaged email is one trace: the triage span, one span per question to the model, the router span (with a `wake` span inside when it had to wake vLLM) and vLLM's own request span under it. Hermes traces each turn through a plugin, with a span per model call and per tool call. When the agent gives a wrong answer, I can open the trace and see which tool it called and what came back.

## Deploying it

Plain manifests, applied in order: namespace, storage, secrets, then the workloads.

```bash
kubectl apply -f kubernetes/namespace.yaml
kubectl apply -f kubernetes/storage/
for f in secrets/*.sops.yaml; do sops -d "$f" | kubectl apply -f -; done

for app in mlflow mail vllm router hermes; do
  kubectl apply -f "kubernetes/$app/"
done
```

Storage follows the media stack: static local PersistentVolumes on the node with the `Retain` policy, so a deleted claim never takes the data with it. Config files like the question tree and the automations live on the volume and are reread on change, so most tuning needs no rebuild.

Secrets follow ownership. The Proton Bridge password belongs to the host, so sops-nix decrypts it there and the pod mounts that one file read-only; there is no Kubernetes copy to keep in sync. Secrets that only the assistant uses are sops-encrypted in the repo as Kubernetes Secrets with only their values encrypted, so they are safe to commit.

GitHub Actions builds the three custom images on every push and pushes them to GHCR. The deployments pull with `imagePullPolicy: Always`, so a deploy is a push and a `kubectl rollout restart`. Each image also gets its commit SHA as a tag for rollbacks.

Next up is a notes page over the vault tools and more of the calendar, both through the same MCP and console setup.
