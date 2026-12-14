<template>
  <UPopover v-if="features.glossary && glossary[word]" mode="hover" :content="{ side: 'top' }">
    <button type="button" class="underline decoration-dotted decoration-primary underline-offset-4 cursor-help">{{ label || word }}</button>
    <template #content><p class="max-w-64 p-3 text-sm">{{ glossary[word] }}</p></template>
  </UPopover>
  <template v-else>{{ label || word }}</template>
</template>

<script setup>
// A glossary term: plain text in advanced and simple mode, a definition on hover in edu mode.
import { useMode } from './useMode.js'
defineProps({ word: { type: String, required: true }, label: String })
const { features } = useMode()
const glossary = {
  frameshift: 'An insertion or deletion that shifts how the DNA is read, so every amino acid after it changes.',
  missense: 'A single-letter change that swaps one amino acid for another.',
  heterozygous: 'One of the two copies of the gene carries the change.',
  homozygous: 'Both copies of the gene carry the change.',
  ClinVar: 'A public database where clinical labs share what they concluded about variants.',
  gnomAD: 'A reference of variants seen in over 800,000 people. Rare means seen in very few of them.'
}
</script>
