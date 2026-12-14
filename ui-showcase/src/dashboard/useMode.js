// gene.iobio's modes in one place. The mode lives on <html data-mode="..."> so CSS can react through the
// advanced:, simple: and edu: variants (see base.css), while behaviour (what is shown, what is computed)
// reads the feature flags below instead of hiding things with CSS.
import { computed, ref, watchEffect } from 'vue'

export const modes = [
  { value: 'advanced', label: 'Advanced', icon: 'i-lucide-sliders-horizontal', description: 'Every column, filter and track' },
  { value: 'simple', label: 'Simple', icon: 'i-lucide-square-dashed-mouse-pointer', description: 'Fewer controls for a quick review' },
  { value: 'edu', label: 'Edu', icon: 'i-lucide-graduation-cap', description: 'Plain words and explanations for teaching' }
]

const features = {
  advanced: { flank: true, pubmed: true, trio: true, filters: true, columns: 'all', explain: false, glossary: false },
  simple: { flank: false, pubmed: false, trio: true, filters: false, columns: 'core', explain: false, glossary: false },
  edu: { flank: false, pubmed: false, trio: true, filters: false, columns: 'core', explain: true, glossary: true }
}

const root = typeof document === 'undefined' ? null : document.documentElement
const mode = ref(root?.dataset.mode || 'advanced')
watchEffect(() => { if (root) root.dataset.mode = mode.value })

export function useMode() {
  return {
    mode,
    modes,
    features: computed(() => features[mode.value] ?? features.advanced),
    is: name => mode.value === name
  }
}
