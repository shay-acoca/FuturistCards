// Visual definition of each card material. The ids come from backend/data/card-options.json.
export const TEMPLATES = {
  aurora: {
    id: 'aurora',
    name: 'Aurora',
    dark: true,
    surface:
      'radial-gradient(120% 140% at 0% 0%, rgba(94,234,212,0.55), transparent 55%), radial-gradient(120% 120% at 100% 100%, rgba(139,92,246,0.6), transparent 55%), linear-gradient(135deg, #1b2333, #10131b)',
    ink: '#f5f7fb',
    muted: 'rgba(245,247,251,0.68)',
    line: 'rgba(255,255,255,0.18)',
    glow: 'rgba(94,234,212,0.35)',
    decor: 'sheen',
  },
  graphite: {
    id: 'graphite',
    name: 'Graphite',
    dark: true,
    surface:
      'repeating-linear-gradient(115deg, rgba(255,255,255,0.025) 0 2px, transparent 2px 5px), linear-gradient(140deg, #30343b 0%, #181a1e 48%, #262a31 100%)',
    ink: '#eef0f3',
    muted: 'rgba(238,240,243,0.64)',
    line: 'rgba(255,255,255,0.14)',
    glow: 'rgba(148,163,184,0.3)',
    decor: 'lines',
  },
  prism: {
    id: 'prism',
    name: 'Prism',
    dark: true,
    surface:
      'linear-gradient(135deg, rgba(255,255,255,0.2), rgba(255,255,255,0.04) 60%), conic-gradient(from 210deg at 85% 15%, rgba(244,114,182,0.35), rgba(129,140,248,0.35), rgba(94,234,212,0.35), rgba(250,204,21,0.25), rgba(244,114,182,0.35)), linear-gradient(160deg, #1a1f2c, #0f121a)',
    ink: '#ffffff',
    muted: 'rgba(255,255,255,0.7)',
    line: 'rgba(255,255,255,0.28)',
    glow: 'rgba(196,181,253,0.38)',
    decor: 'prism',
  },
  paper: {
    id: 'paper',
    name: 'Paper',
    dark: false,
    surface: 'radial-gradient(120% 100% at 0% 0%, #fbf8f1, transparent 60%), linear-gradient(160deg, #f4eee2, #e8dfcd)',
    ink: '#1d1b16',
    muted: 'rgba(29,27,22,0.64)',
    line: 'rgba(29,27,22,0.14)',
    glow: 'rgba(253,230,138,0.25)',
    decor: 'none',
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight',
    dark: true,
    surface:
      'radial-gradient(1px 1px at 18% 30%, rgba(255,255,255,0.7), transparent), radial-gradient(1px 1px at 72% 18%, rgba(255,255,255,0.55), transparent), radial-gradient(1.5px 1.5px at 84% 64%, rgba(255,255,255,0.6), transparent), radial-gradient(1px 1px at 40% 80%, rgba(255,255,255,0.45), transparent), radial-gradient(90% 120% at 85% 0%, #22305f 0%, transparent 60%), linear-gradient(180deg, #0b1022, #05060c)',
    ink: '#e8ecff',
    muted: 'rgba(232,236,255,0.66)',
    line: 'rgba(165,180,252,0.2)',
    glow: 'rgba(129,140,248,0.4)',
    decor: 'none',
  },
  solar: {
    id: 'solar',
    name: 'Solar',
    dark: true,
    surface:
      'radial-gradient(120% 120% at 100% 0%, rgba(253,186,116,0.85), transparent 55%), radial-gradient(100% 100% at 0% 100%, rgba(244,114,182,0.5), transparent 60%), linear-gradient(135deg, #3b1d1a, #1d0f14)',
    ink: '#fff7ed',
    muted: 'rgba(255,247,237,0.72)',
    line: 'rgba(255,237,213,0.22)',
    glow: 'rgba(251,146,60,0.38)',
    decor: 'sheen',
  },
};

export const TEMPLATE_LIST = Object.values(TEMPLATES);
export const templateOf = (id) => TEMPLATES[id] || TEMPLATES.aurora;
