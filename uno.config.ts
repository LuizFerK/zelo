import { defineConfig, presetWind3, presetAttributify } from 'unocss'

export default defineConfig({
  presets: [
    presetWind3(),
    presetAttributify({
      // SVG presentation attributes share names with utilities: stroke-opacity="1" became 1% opacity
      // and font-size="15" a 60px font. They are real SVG attributes, never utilities.
      ignoreAttributes: ['fill', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-linecap', 'stroke-dasharray', 'font-size', 'font-weight', 'text-anchor', 'transform'],
    }),
  ],
  theme: {
    fontFamily: {
      sans: '"Bricolage Grotesque", system-ui, -apple-system, sans-serif',
    },
    colors: {
      ink: '#0A0A0C',
      panel: '#0E0E11',
      surface: '#141417',
      raised: '#1C1C21',
      track: '#26262C',
      fg: '#F4F4F5',
      muted: '#A1A1AA',
      subtle: '#8B8B94',
      faint: '#5E5E68',
      done: '#6E6E78',
      accent: '#C5F05A',
      negative: '#FF8A7A',
    },
  },
  shortcuts: {
    'card': 'bg-surface border border-white/6 rounded-5',
    'btn-primary': 'h-11 px-4 rounded-xl bg-accent text-ink font-semibold flex items-center justify-center gap-2 transition active:scale-97 disabled:opacity-40 disabled:cursor-not-allowed',
    'btn-secondary': 'h-11 px-4 rounded-xl bg-raised border border-white/8 text-fg font-medium flex items-center justify-center gap-2 transition hover:bg-track',
    'btn-danger': 'h-11 px-4 rounded-xl bg-negative text-ink font-semibold flex items-center justify-center gap-2 transition active:scale-97',
    'btn-ghost': 'h-11 px-3.5 rounded-full border border-white/8 bg-surface text-muted text-sm font-medium transition hover:text-fg',
    'btn-plus': 'w-11 h-11 flex-shrink-0 rounded-full bg-accent text-ink grid place-items-center transition active:scale-95',
    'section-label': 'text-xs font-semibold uppercase tracking-[0.08em] text-muted',
    'field': 'w-full h-12 px-4 rounded-xl bg-raised border border-white/8 text-fg text-base placeholder-subtle outline-none transition focus:border-accent/50',
    'page-x': 'px-5 md:px-10',
  },
})
