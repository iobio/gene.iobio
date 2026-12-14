<template>
  <UApp :tooltip="{ delayDuration: 150 }">
    <UDashboardGroup unit="rem" :persistent="false">
      <!-- Left: navigation and variant groups. Resizable, collapsible to icons, a slideover on phones. -->
      <UDashboardSidebar id="nav" collapsible resizable :min-size="13" :default-size="17" :max-size="24" :ui="{ footer: 'border-t border-default' }">
        <template #header="{ collapsed }">
          <div class="flex items-center gap-2 min-w-0">
            <span class="grid place-items-center size-8 rounded-(--ui-radius) bg-primary text-inverted shrink-0"><UIcon name="i-lucide-dna" class="size-5" /></span>
            <div v-if="!collapsed" class="min-w-0 leading-tight">
              <div class="font-semibold text-highlighted">gene.iobio</div>
              <div class="text-xs text-muted">{{ theme.name }} direction</div>
            </div>
          </div>
        </template>

        <template #default="{ collapsed }">
          <UDashboardSearchButton :collapsed="collapsed" label="Search genes, variants, actions" class="w-full" />
          <UNavigationMenu :collapsed="collapsed" :items="navItems" orientation="vertical" tooltip />

          <template v-if="!collapsed">
            <div class="mt-2 px-2 flex items-center justify-between text-xs font-medium text-muted">
              <span>{{ is('edu') ? 'Variants worth a look' : 'Variant filters' }}</span>
              <UButton v-if="features.filters" icon="i-lucide-filter" variant="ghost" color="neutral" size="xs" aria-label="Edit filters" />
            </div>
            <ul class="space-y-0.5">
              <li v-for="g in groups" :key="g.key">
                <button type="button" class="w-full flex items-center gap-2 rounded-(--ui-radius) px-2 py-1.5 text-sm text-left hover:bg-elevated/60 aria-pressed:bg-elevated aria-pressed:text-highlighted"
                        :aria-pressed="filter === g.key" @click="filter = filter === g.key ? null : g.key">
                  <span class="size-2 rounded-full shrink-0" :class="g.count ? 'bg-primary' : 'bg-(--ui-border-accented)'" />
                  <span class="flex-1 truncate">{{ g.label }}</span>
                  <UBadge :label="String(g.count)" :color="g.count ? 'primary' : 'neutral'" size="sm" />
                </button>
                <p v-if="features.explain && g.explain" class="px-6 pb-1 text-xs text-muted">{{ g.explain }}</p>
              </li>
            </ul>
          </template>
        </template>

        <template #footer="{ collapsed }">
          <div class="flex items-center gap-2 min-w-0 w-full">
            <UAvatarGroup size="xs" :max="3">
              <UAvatar v-for="s in samples" :key="s.name" :alt="s.rel" :text="s.rel[0]" :class="s.affected ? 'ring-error' : ''" />
            </UAvatarGroup>
            <div v-if="!collapsed" class="min-w-0 text-xs leading-tight">
              <div class="text-highlighted font-medium truncate">Trio NA12878</div>
              <div class="text-muted">Sample data</div>
            </div>
          </div>
        </template>
      </UDashboardSidebar>

      <!-- Centre: the gene. -->
      <UDashboardPanel id="gene" :min-size="30">
        <template #header>
          <UDashboardNavbar :title="gene.name" :ui="{ title: 'text-lg edu:text-xl' }">
            <template #leading><UDashboardSidebarCollapse /></template>
            <template #trailing>
              <span class="hidden sm:inline text-sm text-muted truncate">{{ gene.description }}</span>
              <UBadge :label="gene.build" color="neutral" variant="outline" size="sm" />
            </template>
            <template #right>
              <UTabs v-model="mode" :items="modeTabs" :content="false" size="xs" class="hidden md:flex" :ui="{ list: 'p-0.5' }" />
              <UTooltip text="Gene list"><UButton icon="i-lucide-list" color="neutral" variant="ghost" aria-label="Gene list" @click="showGenes = true"><UChip :text="genes.length" size="lg" inset standalone /></UButton></UTooltip>
              <UDropdownMenu :items="fileMenu"><UButton icon="i-lucide-folder-open" color="neutral" variant="ghost" aria-label="Load or save" /></UDropdownMenu>
            </template>
          </UDashboardNavbar>

          <UDashboardToolbar>
            <template #left>
              <span class="font-mono text-sm text-toned whitespace-nowrap">{{ gene.chr }}:{{ fmt(gene.start) }}-{{ fmt(gene.end) }}</span>
              <USelect v-model="transcript" :items="transcripts" label-key="text" value-key="value" class="w-56" icon="i-lucide-git-branch" />
              <span v-if="features.flank" class="text-xs text-muted">Flank</span><UInputNumber v-if="features.flank" aria-label="Flank in base pairs" v-model="flank" :step="500" :min="0" class="w-32" :format-options="{ maximumFractionDigits: 0 }" />
            </template>
            <template #right>
              <UTabs v-model="tab" :items="tabItems" :content="false" variant="link" size="sm" />
            </template>
          </UDashboardToolbar>
        </template>

        <template #body>
          <UAlert v-if="features.explain" icon="i-lucide-lightbulb" color="primary" variant="subtle"
                  title="What you are looking at"
                  description="BRCA1 helps repair broken DNA. The bars at the bottom are its exons, the dots are places where this family's DNA differs from the reference, and the shaded area shows how many sequencing reads cover each spot." />

          <UCard :ui="{ body: 'p-3 sm:p-4 edu:sm:p-5' }">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1 text-xs text-muted">
              <span>Coverage, variants and gene model</span>
              <span class="flex items-center gap-3">
                <span v-for="(c, k) in impactLegend" :key="k" class="flex items-center gap-1"><span class="size-2 rounded-full" :class="c" />{{ k }}</span>
              </span>
            </div>
            <Tracks />
          </UCard>

          <UCard :ui="{ body: 'p-0 sm:p-0', header: 'px-3 py-2 sm:px-4' }">
            <template #header>
              <div class="flex items-center justify-between gap-2">
                <span class="font-medium text-highlighted">{{ filter ? groups.find(g => g.key === filter).label : 'All variants' }} <span class="text-muted font-normal">· {{ rows.length }}</span></span>
                <UInput v-if="features.filters" v-model="query" icon="i-lucide-search" placeholder="Filter" class="w-40" />
              </div>
            </template>
            <UTable :data="rows" :columns="columns" sticky class="max-h-80 edu:max-h-none" :ui="{ td: 'edu:py-3 edu:text-base', th: 'edu:text-sm' }"
                    :meta="{ class: { tr: r => r.original.n === selected ? 'bg-elevated' : 'cursor-pointer' } }"
                    @select="(e, r) => (selected = r.original.n)">
              <template #hgvs-cell="{ row }"><span class="font-mono">{{ row.original.hgvs }}</span></template>
              <template #impact-cell="{ row }">
                <span class="inline-flex items-center gap-1.5"><span class="size-2 rounded-full" :class="impactDot[row.original.impact]" />{{ is('edu') ? plainImpact[row.original.impact] : row.original.impact }}</span>
              </template>
              <template #interp-cell="{ row }"><UBadge :label="interpByValue[row.original.interp].text" :class="interpClass[row.original.interp]" variant="soft" /></template>
            </UTable>
          </UCard>
        </template>
      </UDashboardPanel>

      <!-- Right: the selected variant. Resizable. -->
      <UDashboardPanel id="variant" resizable :default-size="24" :min-size="19" :max-size="34">
        <template #header>
          <UDashboardNavbar :toggle="false">
            <template #title>
              <span class="flex items-center gap-2"><span class="grid place-items-center min-w-7 h-6 px-1.5 rounded-full ring ring-default text-xs">{{ v.n }}</span>{{ v.gene }} <span class="font-mono font-normal text-toned">{{ v.hgvs }}</span></span>
            </template>
          </UDashboardNavbar>
        </template>
        <template #body>
          <div class="space-y-1">
            <div class="text-sm text-muted">{{ v.protein }} · <Term word="frameshift" v-if="v.type !== 'snp'" /><Term word="missense" v-else /> · <Term :word="v.zygosity === 'Hom' ? 'homozygous' : 'heterozygous'" /></div>
            <USelect v-model="interp" :items="interpretations" label-key="text" value-key="value" class="w-full" :ui="{ base: interpClass[interp] }">
              <template #leading><span class="size-2.5 rounded-full" :class="interpDot[interp]" /></template>
              <template #item-leading="{ item }"><span class="size-2.5 rounded-full" :class="interpDot[item.value]" /></template>
            </USelect>
          </div>

          <USeparator :label="is('edu') ? 'Who carries it' : 'Trio'" />
          <ul v-if="features.trio" class="space-y-1.5">
            <li v-for="s in trio" :key="s.name" class="flex items-center gap-2 text-sm">
              <UIcon :name="s.affected ? 'i-lucide-user-round-x' : 'i-lucide-user-round'" class="size-4" :class="s.affected ? 'text-error' : 'text-muted'" />
              <span class="flex-1">{{ s.rel }} <span class="text-muted text-xs">{{ s.name }}</span></span>
              <UBadge :label="s.gt" :color="s.gt === 'Ref' ? 'neutral' : 'primary'" />
            </li>
          </ul>

          <USeparator :label="is('edu') ? 'What we know' : 'Evidence'" />
          <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm">
            <template v-for="e in evidence" :key="e.k">
              <dt class="text-muted"><Term v-if="e.term" :word="e.term" :label="e.k" /><template v-else>{{ e.k }}</template></dt>
              <dd class="text-highlighted">{{ e.v }}</dd>
            </template>
          </dl>

          <UAlert v-if="features.explain" icon="i-lucide-book-open" color="neutral" variant="soft" title="Why this matters"
                  description="A frameshift shortens the BRCA1 protein, so the cell can no longer repair DNA well. That raises the lifetime risk of breast and ovarian cancer." />
          <div v-if="tab === 'pubmed' && features.pubmed" class="text-xs text-muted">163 PubMed articles mention BRCA1.</div>
        </template>
      </UDashboardPanel>

      <UDashboardSearch v-model:search-term="searchTerm" :groups="searchGroups" :color-mode="false" placeholder="Search genes, variants or actions" />
    </UDashboardGroup>

    <UModal v-model:open="showGenes" title="Gene list" description="Pick a panel or type gene names.">
      <template #body>
        <div class="space-y-3">
          <USelect v-model="panel" :items="genePanels" label-key="text" value-key="value" class="w-full" />
          <UInputTags v-model="geneTags" class="w-full" />
        </div>
      </template>
      <template #footer>
        <div class="flex justify-end gap-2 w-full"><UButton label="Cancel" color="neutral" variant="ghost" @click="showGenes = false" /><UButton label="Apply" @click="showGenes = false" /></div>
      </template>
    </UModal>
  </UApp>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import Tracks from '../shared/Tracks.vue'
import Term from './Term.vue'
import { useMode } from './useMode.js'
import { gene, transcripts, interpretations, genePanels, genes, variantGroups, samples, interpByValue } from '../shared/data.js'

defineProps({ theme: { type: Object, required: true } })
const { mode, modes, features, is } = useMode()

const transcript = ref('NM_007294.4'), flank = ref(1000), tab = ref('summary'), filter = ref(null), query = ref('')
const showGenes = ref(false), panel = ref('hboc'), geneTags = ref([...genes]), searchTerm = ref('')
const selected = ref(1)

const explain = { clinvar: 'Already reported as disease-causing by labs worldwide.', denovo: 'New in the child, not seen in either parent.', recessive: 'Two copies changed, one from each parent.', lof: 'Changes that switch the gene off.' }
const groups = variantGroups.map(g => ({ key: g.key, label: g.label, count: g.variants.length, explain: explain[g.key] }))
const allRows = variantGroups.flatMap(g => g.variants.map(v => ({ ...v, group: g.label, key: g.key })))
const rows = computed(() => allRows.filter(r => (!filter.value || r.key === filter.value) &&
  (!query.value || `${r.gene} ${r.hgvs} ${r.protein}`.toLowerCase().includes(query.value.toLowerCase()))))

const v = computed(() => allRows.find(r => r.n === selected.value) ?? allRows[0])
const interp = ref(v.value.interp)
watch(v, x => { interp.value = x.interp })

const allColumns = [
  { accessorKey: 'n', header: '#', core: false },
  { accessorKey: 'gene', header: 'Gene', core: true },
  { accessorKey: 'hgvs', header: 'HGVS', core: true },
  { accessorKey: 'protein', header: 'Protein', core: false },
  { accessorKey: 'impact', header: 'Impact', core: true },
  { accessorKey: 'zygosity', header: 'Zyg.', core: false },
  { accessorKey: 'af', header: 'gnomAD AF', core: false },
  { accessorKey: 'group', header: 'Filter', core: false },
  { accessorKey: 'interp', header: 'Interpretation', core: true }
]
const columns = computed(() => allColumns.filter(c => features.value.columns === 'all' || c.core)
  .map(({ core, ...c }) => is('edu') && c.accessorKey === 'hgvs' ? { ...c, header: 'Change' } : c))

const trio = computed(() => {
  const x = v.value, par = x.key === 'denovo' ? ['Ref', 'Ref'] : x.zygosity === 'Hom' ? ['Het', 'Het'] : ['Het', 'Ref']
  return samples.map((s, i) => ({ ...s, gt: i === 0 ? x.zygosity : par[i - 1] }))
})
const evidence = computed(() => [
  { k: 'ClinVar', term: 'ClinVar', v: v.value.key === 'clinvar' ? 'Pathogenic' : 'Not reported' },
  { k: 'gnomAD AF', term: 'gnomAD', v: v.value.af },
  { k: 'Impact', v: v.value.impact },
  ...(features.value.columns === 'all' ? [{ k: 'Transcript', v: transcript.value }, { k: 'Filter', v: v.value.group }] : [])
])

const impactDot = { HIGH: 'bg-impact-high', MODERATE: 'bg-impact-moderate', LOW: 'bg-impact-low' }
const impactLegend = { High: 'bg-impact-high', Moderate: 'bg-impact-moderate', Low: 'bg-impact-low' }
const plainImpact = { HIGH: 'Likely breaks the protein', MODERATE: 'May change the protein', LOW: 'Probably harmless' }
const interpDot = { sig: 'bg-sig', 'unknown-sig': 'bg-unknown-sig', 'not-sig': 'bg-not-sig', 'not-reviewed': 'bg-not-reviewed' }
const interpClass = { sig: 'text-sig', 'unknown-sig': 'text-unknown-sig', 'not-sig': 'text-not-sig', 'not-reviewed': 'text-not-reviewed' }

const modeTabs = modes.map(m => ({ label: m.label, value: m.value, icon: m.icon }))
const tabItems = computed(() => [{ label: 'Summary', value: 'summary' }, { label: 'Phenotypes', value: 'pheno' }, ...(features.value.pubmed ? [{ label: 'PubMed 163', value: 'pubmed' }] : [])])
const navItems = computed(() => [[
  { label: 'Gene', icon: 'i-lucide-dna', active: true },
  { label: 'Variants', icon: 'i-lucide-list-filter', badge: String(allRows.length) },
  { label: 'Phenotypes', icon: 'i-lucide-stethoscope' },
  ...(is('advanced') ? [{ label: 'Coverage', icon: 'i-lucide-chart-area' }] : [])
], [
  { label: 'Gene list', icon: 'i-lucide-list', badge: String(genes.length), onSelect: () => { showGenes.value = true } },
  { label: 'Settings', icon: 'i-lucide-settings' }
]])
const fileMenu = [[{ label: 'Load data', icon: 'i-lucide-upload' }, { label: 'Save analysis', icon: 'i-lucide-download' }]]
const searchGroups = computed(() => [
  { id: 'genes', label: 'Genes', items: genes.map(g => ({ label: g, icon: 'i-lucide-dna', suffix: g === gene.name ? 'open' : '' })) },
  { id: 'variants', label: 'Variants', items: allRows.map(r => ({ label: `${r.gene} ${r.hgvs}`, suffix: r.protein, icon: 'i-lucide-map-pin', onSelect: () => { selected.value = r.n } })) },
  { id: 'mode', label: 'Mode', items: modes.map(m => ({ label: `Switch to ${m.label} mode`, suffix: m.description, icon: m.icon, onSelect: () => { mode.value = m.value } })) }
])
const fmt = n => n.toLocaleString('en-US')
</script>
