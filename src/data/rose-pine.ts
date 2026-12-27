export interface Swatch {
  name: string;
  hex: string;
  lightness: string;
  chroma: string;
  hue: string;
  wcag: string;
  role: string;
}

export const rosePineNeutrals: Swatch[] = [
  { name: "Base", hex: "#191724", lightness: "0.21", chroma: "0.025", hue: "291°", wcag: "1.0:1", role: "Canvas" },
  { name: "Surface", hex: "#1f1d2e", lightness: "0.24", chroma: "0.032", hue: "289°", wcag: "1.1:1", role: "Cards" },
  { name: "Overlay", hex: "#26233a", lightness: "0.27", chroma: "0.042", hue: "289°", wcag: "1.2:1", role: "Popups" },
  { name: "Muted", hex: "#6e6a86", lightness: "0.54", chroma: "0.044", hue: "291°", wcag: "3.4:1", role: "Comments" },
  { name: "Subtle", hex: "#908caa", lightness: "0.65", chroma: "0.044", hue: "291°", wcag: "5.5:1", role: "Secondary" },
  { name: "Text", hex: "#e0def4", lightness: "0.91", chroma: "0.030", hue: "290°", wcag: "13.4:1", role: "Body copy" },
];

export const rosePineAccents: Swatch[] = [
  { name: "Love", hex: "#eb6f92", lightness: "0.70", chroma: "0.156", hue: "4°", wcag: "6.1:1", role: "Alerts & diffs" },
  { name: "Gold", hex: "#f6c177", lightness: "0.84", chroma: "0.110", hue: "75°", wcag: "10.8:1", role: "Strings & warnings" },
  { name: "Rose", hex: "#ebbcba", lightness: "0.84", chroma: "0.054", hue: "21°", wcag: "10.5:1", role: "Primary accent" },
  { name: "Pine", hex: "#31748f", lightness: "0.53", chroma: "0.079", hue: "228°", wcag: "3.4:1", role: "Structural tint" },
  { name: "Foam", hex: "#9ccfd8", lightness: "0.82", chroma: "0.054", hue: "210°", wcag: "10.4:1", role: "Links & info" },
  { name: "Iris", hex: "#c4a7e7", lightness: "0.78", chroma: "0.095", hue: "305°", wcag: "8.4:1", role: "Keywords & types" },
];

export const themeComparison = [
  { label: "Rosé Pine", meanChroma: 0.092, maxChroma: 0.156, textWcag: 13.39, accentWcag: 8.25 },
  { label: "Solarized Dark", meanChroma: 0.154, maxChroma: 0.206, textWcag: 4.75, accentWcag: 3.93 },
  { label: "Dracula", meanChroma: 0.158, maxChroma: 0.22, textWcag: 13.36, accentWcag: 8.31 },
];
