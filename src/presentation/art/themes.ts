// The looks an event can have. `lobes` and `depth` give its badge its outline.
export const themes = {
  rose: { deep: "#4a1632", main: "#a8406c", light: "#ffc6dc", lobes: 24, depth: 0.022, metal: ["#fff3df", "#e2b070", "#8c5a2b", "#f7d9a8", "#b07a3e"] },
  indigo: { deep: "#191a4d", main: "#4347b5", light: "#c9ccff", lobes: 8, depth: 0.03, metal: ["#ffffff", "#bcc4da", "#5e6784", "#e6eaf5", "#8c96b4"] },
  emerald: { deep: "#06372f", main: "#12806a", light: "#b3f2df", lobes: 6, depth: 0.04, metal: ["#fff6da", "#dcb765", "#846022", "#f6dfa4", "#a87f38"] },
  amber: { deep: "#58220a", main: "#c2601a", light: "#ffdcae", lobes: 16, depth: 0.03, metal: ["#ffe9da", "#d99873", "#7d4226", "#f5c8ad", "#a9674a"] },
  sky: { deep: "#072f52", main: "#1677b8", light: "#bfe6ff", lobes: 12, depth: 0.028, metal: ["#ffffff", "#c3cdd6", "#64727f", "#eaf0f4", "#93a2ae"] },
  graphite: { deep: "#17151a", main: "#4b4551", light: "#e2d9e6", lobes: 10, depth: 0.034, metal: ["#fff0f6", "#dfa6bf", "#84466a", "#f6cfe0", "#b5708f"] },
} as const;

export type ThemeName = keyof typeof themes;
export const themeOf = (name: string) => themes[name as ThemeName] ?? themes.rose;
