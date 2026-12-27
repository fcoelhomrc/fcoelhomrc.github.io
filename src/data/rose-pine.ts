export interface Swatch {
  name: string;
  hex: string;
  lightness: string;
  chroma: string;
  hue: string;
  wcag: string;
  role: string;
}

export interface ThemeMetric {
  label: string;
  base: string;
  dot: string;
  meanChroma: number;
  maxChroma: number;
  textWcag: number;
  accentWcag: number;
  pinned?: boolean;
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

export const themeComparison: ThemeMetric[] = [
  { label: "Rosé Pine", base: "#191724", dot: "#ebbcba", meanChroma: 0.092, maxChroma: 0.156, textWcag: 13.39, accentWcag: 8.25, pinned: true },
  { label: "Rosé Pine Moon", base: "#232136", dot: "#ea9a97", meanChroma: 0.101, maxChroma: 0.156, textWcag: 11.86, accentWcag: 7.17 },
  { label: "Kanagawa Dragon", base: "#181616", dot: "#c4746e", meanChroma: 0.057, maxChroma: 0.102, textWcag: 10.76, accentWcag: 6.96 },
  { label: "Nord", base: "#2e3440", dot: "#88c0d0", meanChroma: 0.081, maxChroma: 0.121, textWcag: 9.25, accentWcag: 5.27 },
  { label: "Everforest Dark", base: "#2d353b", dot: "#a7c080", meanChroma: 0.092, maxChroma: 0.128, textWcag: 7.38, accentWcag: 5.72 },
  { label: "Catppuccin Frappé", base: "#303446", dot: "#ca9ee6", meanChroma: 0.101, maxChroma: 0.124, textWcag: 8.06, accentWcag: 6.07 },
  { label: "Catppuccin Mocha", base: "#1e1e2e", dot: "#cba6f7", meanChroma: 0.103, maxChroma: 0.130, textWcag: 11.34, accentWcag: 9.59 },
  { label: "Catppuccin Macchiato", base: "#24273a", dot: "#c6a0f6", meanChroma: 0.104, maxChroma: 0.126, textWcag: 9.92, accentWcag: 7.87 },
  { label: "Kanagawa Wave", base: "#1f1f28", dot: "#7e9cd8", meanChroma: 0.104, maxChroma: 0.154, textWcag: 11.26, accentWcag: 6.75 },
  { label: "Gruvbox Material", base: "#282828", dot: "#e78a4e", meanChroma: 0.108, maxChroma: 0.161, textWcag: 8.16, accentWcag: 5.91 },
  { label: "Nightfox", base: "#192330", dot: "#719cd6", meanChroma: 0.112, maxChroma: 0.157, textWcag: 10.06, accentWcag: 6.51 },
  { label: "One Dark", base: "#282c34", dot: "#61afef", meanChroma: 0.118, maxChroma: 0.164, textWcag: 6.57, accentWcag: 5.96 },
  { label: "Ayu Mirage", base: "#242936", dot: "#ffcc66", meanChroma: 0.125, maxChroma: 0.161, textWcag: 8.85, accentWcag: 8.98 },
  { label: "Tokyo Night", base: "#1a1b26", dot: "#7aa2f7", meanChroma: 0.130, maxChroma: 0.159, textWcag: 10.59, accentWcag: 8.17 },
  { label: "Tokyo Night Storm", base: "#24283b", dot: "#7dcfff", meanChroma: 0.130, maxChroma: 0.159, textWcag: 9.02, accentWcag: 6.93 },
  { label: "Gruvbox Dark", base: "#282828", dot: "#fabd2f", meanChroma: 0.138, maxChroma: 0.218, textWcag: 10.75, accentWcag: 6.26 },
  { label: "Monokai Pro", base: "#2d2a2e", dot: "#ffd866", meanChroma: 0.138, maxChroma: 0.194, textWcag: 13.79, accentWcag: 7.60 },
  { label: "Ayu Dark", base: "#0b0e14", dot: "#ffb454", meanChroma: 0.140, maxChroma: 0.175, textWcag: 10.27, accentWcag: 9.94 },
  { label: "Solarized Dark", base: "#002b36", dot: "#2aa198", meanChroma: 0.154, maxChroma: 0.206, textWcag: 4.75, accentWcag: 3.93 },
  { label: "Carbonfox", base: "#161616", dot: "#78a9ff", meanChroma: 0.156, maxChroma: 0.199, textWcag: 16.43, accentWcag: 7.28 },
  { label: "GitHub Dark", base: "#0d1117", dot: "#58a6ff", meanChroma: 0.157, maxChroma: 0.181, textWcag: 16.02, accentWcag: 7.87 },
  { label: "Dracula", base: "#282a36", dot: "#50fa7b", meanChroma: 0.158, maxChroma: 0.220, textWcag: 13.36, accentWcag: 8.31 },
  { label: "SynthWave '84", base: "#262335", dot: "#ff7edb", meanChroma: 0.169, maxChroma: 0.221, textWcag: 15.28, accentWcag: 8.64 },
];
