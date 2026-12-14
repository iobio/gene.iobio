<template>
  <UApp>
    <div class="min-h-screen flex flex-col bg-slate-100 text-slate-700">
      <header class="h-14 flex items-center gap-3 px-4 bg-[#003d5b] text-white shrink-0">
        <div class="flex items-baseline gap-1.5 mr-4"><span class="text-xl font-light">gene.iobio</span><span class="text-[11px] text-sky-300">{{ gene.version }}</span></div>
        <UInput v-model="geneName" icon="i-lucide-search" placeholder="Gene name" size="sm" class="w-36" :ui="{ base: 'bg-white/10 text-white ring-white/25 placeholder:text-white/60', leadingIcon: 'text-white/70' }" />
        <UChip :text="genes.length" size="3xl" color="primary" :ui="{ base: 'bg-sky-500 ring-[#003d5b]' }">
          <UButton label="Gene list" icon="i-lucide-list" color="neutral" variant="ghost" size="sm" class="text-white hover:bg-white/10" @click="showGenes = true" />
        </UChip>
        <span class="text-xs text-sky-300 hidden md:inline">or</span>
        <UInput v-model="phenotype" placeholder="Phenotype" size="sm" class="w-44 hidden md:block" :ui="{ base: 'bg-white/10 text-white ring-white/25 placeholder:text-white/60' }" />
        <div class="flex-1" />
        <UButton label="Load" icon="i-lucide-upload" variant="outline" size="sm" class="text-white ring-white/60 hover:bg-white/10" color="neutral" />
        <UButton label="Save" icon="i-lucide-download" variant="outline" size="sm" class="text-white ring-white/60 hover:bg-white/10" color="neutral" />
        <UTooltip text="Settings"><UButton icon="i-lucide-settings" variant="ghost" color="neutral" class="text-white hover:bg-white/10" aria-label="Settings" /></UTooltip>
        <UBadge :label="gene.build" size="sm" class="bg-sky-600" />
      </header>

      <div class="flex flex-1 min-h-0">
        <aside class="w-[300px] shrink-0 bg-white border-r border-slate-200 hidden md:flex flex-col">
          <UTabs v-model="sideTab" :items="[{ label: 'Genes', value: 'genes' }, { label: 'Variants', value: 'variants' }]" :content="false" variant="link" class="px-2 pt-2" :ui="{ list: 'w-full', trigger: 'flex-1' }" />
          <UAccordion v-model="open" type="multiple" :items="accItems" class="px-3" :ui="{ trigger: 'py-3 text-sm', body: 'pb-2' }">
            <template #trailing="{ item }">
              <UBadge :label="String(item.count)" size="sm" :color="item.count ? 'primary' : 'neutral'" :variant="item.count ? 'solid' : 'soft'" class="ms-auto me-2" />
            </template>
            <template #body="{ item }">
              <ul class="space-y-1">
                <li v-for="v in item.variants" :key="v.n" class="flex items-center gap-2.5 rounded-md px-2 py-1.5 hover:bg-slate-50 cursor-pointer">
                  <span class="inline-flex items-center justify-center min-w-6 h-5 px-1.5 rounded-full ring ring-slate-300 text-[11px]">{{ v.n }}</span>
                  <div class="min-w-0 flex-1">
                    <div class="text-sm"><b class="font-semibold text-slate-800">{{ v.gene }}</b> <span class="text-xs text-slate-500">{{ v.hgvs }}</span></div>
                    <div class="text-xs text-slate-500 truncate">{{ v.protein }} · {{ v.zygosity }} · gnomAD {{ v.af }}</div>
                  </div>
                  <span class="size-2.5 rounded-full" :style="{ background: impactColor[v.impact] }" :title="v.impact" />
                </li>
                <li v-if="!item.variants.length" class="text-xs text-slate-400 px-2 py-1">No variants pass this filter</li>
              </ul>
            </template>
          </UAccordion>
        </aside>

        <main class="flex-1 min-w-0 p-3 space-y-3">
          <UCard :ui="{ body: 'p-4 sm:p-4' }">
            <div class="flex items-baseline gap-3"><span class="text-2xl font-semibold text-iobio-500">{{ gene.name }}</span><span class="text-sm text-slate-500">{{ gene.description }}</span></div>
            <div class="flex flex-wrap items-center gap-3 mt-2 text-sm">
              <span>{{ gene.chr }} {{ fmt(gene.start) }} - {{ fmt(gene.end) }}</span>
              <span class="text-slate-400 text-xs">{{ gene.strand }}</span>
              <span class="text-slate-500">+ -</span>
              <UInputNumber v-model="offset" size="sm" class="w-28" :step="500" :min="0" />
              <USelect v-model="transcript" :items="transcripts" label-key="text" value-key="value" size="sm" class="w-60" />
              <UButton label="Links" icon="i-lucide-external-link" size="sm" variant="soft" />
            </div>
            <UTabs v-model="tab" :items="tabItems" :content="false" variant="link" size="sm" class="mt-3" />
            <Tracks class="mt-1" />
          </UCard>

          <UCard :ui="{ body: 'p-4 sm:p-4' }">
            <div class="flex items-center gap-3">
              <span class="inline-flex items-center justify-center min-w-8 h-6 rounded-full ring ring-slate-300 text-sm">1</span>
              <div class="flex-1 min-w-0"><div class="font-semibold text-slate-800">BRCA1 c.5266dupC</div><div class="text-xs text-slate-500">p.Gln1756fs · frameshift · Het in proband</div></div>
              <USelect v-model="interp" :items="interpretations" label-key="text" value-key="value" size="sm" class="w-56" :ui="{ base: 'text-white ring-0' }" :style="{ backgroundColor: interpByValue[interp].color }">
                <template #item-leading="{ item }"><span class="size-2.5 rounded-full" :style="{ background: item.color }" /></template>
              </USelect>
            </div>
            <div class="flex flex-wrap gap-1.5 mt-3">
              <UBadge v-for="s in samples" :key="s.name" :label="`${s.rel} ${s.name}`" icon="i-lucide-user" :color="s.affected ? 'error' : 'neutral'" variant="soft" />
              <UBadge label="ClinVar pathogenic" color="error" />
              <UBadge label="gnomAD 0.012%" color="neutral" variant="outline" />
            </div>
          </UCard>
        </main>
      </div>
    </div>

    <UModal v-model:open="showGenes" title="Gene list" description="Pick a panel or type gene names.">
      <template #body>
        <div class="space-y-4">
          <USelect v-model="panel" :items="genePanels" label-key="text" value-key="value" class="w-full" />
          <UTextarea v-model="geneText" :rows="4" class="w-full" />
        </div>
      </template>
      <template #footer>
        <div class="flex justify-end gap-2 w-full"><UButton label="Cancel" color="neutral" variant="ghost" @click="showGenes = false" /><UButton label="Apply" @click="showGenes = false" /></div>
      </template>
    </UModal>
  </UApp>
</template>

<script setup>
import { ref } from 'vue'
import Tracks from '../shared/Tracks.vue'
import { gene, transcripts, interpretations, genePanels, genes, variantGroups, samples, impactColor, interpByValue } from '../shared/data.js'
const geneName = ref('BRCA1'), phenotype = ref(''), showGenes = ref(false), sideTab = ref('variants'), tab = ref('summary')
const open = ref(['clinvar', 'denovo']), offset = ref(1000), transcript = ref('NM_007294.4'), interp = ref('sig')
const panel = ref('hboc'), geneText = ref(genes.join(', '))
const accItems = variantGroups.map(g => ({ label: g.label, value: g.key, count: g.variants.length, variants: g.variants }))
const tabItems = [{ label: 'Summary', value: 'summary' }, { label: 'Phenotypes', value: 'pheno' }, { label: 'PubMed (163)', value: 'pubmed' }]
const fmt = n => n.toLocaleString('en-US')
</script>
