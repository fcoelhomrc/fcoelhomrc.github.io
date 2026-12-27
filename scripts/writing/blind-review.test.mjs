import assert from "node:assert/strict";
import test from "node:test";
import { buildBlindPrompt, extractReaderView } from "./blind-review.mjs";

const SAMPLE = `---
title: Sample Post
description: Short summary here.
published: 2026-11-01
---

import BarChart from "../../components/viz/BarChart.astro";
export const views = [
  { label: "One", groups: [] },
];

<SeriesNav title="Series" parts={[]} current="sample" />

Opening paragraph with real prose.

<Diagram src="blog/x.svg" alt="Flow A to B" caption="Caption A to B" />

<ExampleCard
  label="Case"
  title="Card title"
  rows={[
    { key: "Input", value: "Value one", highlight: "muted" },
  ]}
  caption="Card footer"
/>
`;

test("extractReaderView strips MDX boilerplate and preserves reader-facing visuals", () => {
  const view = extractReaderView(SAMPLE);
  assert.match(view, /^TITLE: Sample Post/);
  assert.match(view, /SUBTITLE: Short summary here\./);
  assert.doesNotMatch(view, /import BarChart/);
  assert.doesNotMatch(view, /export const views/);
  assert.doesNotMatch(view, /SeriesNav/);
  assert.match(view, /\[FIGURE: Caption A to B\]/);
  assert.match(view, /\[EXAMPLE CARD \(Case\): Card title\]/);
  assert.match(view, /- Input: Value one/);
});

test("buildBlindPrompt wraps reader view with strict zero-context rubric", () => {
  const prompt = buildBlindPrompt(SAMPLE);
  assert.match(prompt, /DROPPED_OUT_OF_NOWHERE/);
  assert.match(prompt, /--- ARTICLE START ---/);
  assert.match(prompt, /Opening paragraph with real prose\./);
});
