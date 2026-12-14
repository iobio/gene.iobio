<template>
  <v-app>
    <v-app-bar color="secondary" flat height="56">
      <div class="brand"><span class="title">gene.iobio</span><span class="ver">{{ gene.version }}</span></div>
      <div class="search">
        <Ico name="search" />
        <v-text-field v-model="geneName" placeholder="Gene name" class="field" />
        <v-badge :content="genes.length" color="#4184bf" floating>
          <v-btn variant="text" @click="showGenes = true"><Ico name="list" class="mr-1" />Gene list</v-btn>
        </v-badge>
        <span class="or">or</span>
        <v-text-field v-model="phenotype" placeholder="Phenotype" class="field wide" />
      </div>
      <v-spacer />
      <v-btn variant="outlined" class="mr-2"><Ico name="upload" class="mr-1" />Load</v-btn>
      <v-btn variant="outlined" class="mr-2"><Ico name="download" class="mr-1" />Save</v-btn>
      <v-btn icon variant="text" aria-label="Settings"><Ico name="settings" /></v-btn>
      <v-chip size="small" color="#4184bf" variant="flat" class="mr-3">{{ gene.build }}</v-chip>
    </v-app-bar>

    <v-navigation-drawer permanent width="300" class="side">
      <v-tabs v-model="sideTab" density="compact" grow color="primary">
        <v-tab value="genes">Genes</v-tab><v-tab value="variants">Variants</v-tab>
      </v-tabs>
      <v-expansion-panels v-model="open" multiple variant="accordion" flat>
        <v-expansion-panel v-for="g in variantGroups" :key="g.key" :value="g.key">
          <v-expansion-panel-title>
            <span class="grp">{{ g.label }}</span>
            <v-chip size="x-small" class="ml-2" :color="g.variants.length ? 'primary' : undefined" variant="flat">{{ g.variants.length }}</v-chip>
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <v-list density="compact" class="py-0">
              <v-list-item v-for="v in g.variants" :key="v.n" class="vrow">
                <template #prepend><span class="num">{{ v.n }}</span></template>
                <v-list-item-title><b>{{ v.gene }}</b> <span class="hgvs">{{ v.hgvs }}</span></v-list-item-title>
                <v-list-item-subtitle>{{ v.protein }} · {{ v.zygosity }} · gnomAD {{ v.af }}</v-list-item-subtitle>
                <template #append><span class="dot" :style="{ background: impactColor[v.impact] }" :title="v.impact" /></template>
              </v-list-item>
              <div v-if="!g.variants.length" class="empty">No variants pass this filter</div>
            </v-list>
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
    </v-navigation-drawer>

    <v-main class="main">
      <v-card class="card" rounded="0" flat>
        <div class="gene-head">
          <span class="gname">{{ gene.name }}</span>
          <span class="gdesc">{{ gene.description }}</span>
        </div>
        <div class="gene-line">
          <span>{{ gene.chr }} {{ fmt(gene.start) }} - {{ fmt(gene.end) }}</span>
          <span class="muted">{{ gene.strand }}</span>
          <span class="pm">+ -</span>
          <v-text-field v-model="offset" class="offset" />
          <v-select v-model="transcript" :items="transcripts" item-value="value" class="tx" />
          <v-tooltip text="Clinical genomics resources" location="bottom">
            <template #activator="{ props }"><v-btn v-bind="props" size="small" variant="tonal" color="primary"><Ico name="external-link" size="15" class="mr-1" />Links</v-btn></template>
          </v-tooltip>
        </div>
        <v-tabs v-model="tab" density="compact" color="primary" class="mt-2">
          <v-tab value="summary">Summary</v-tab><v-tab value="pheno">Phenotypes</v-tab><v-tab value="pubmed">PubMed <v-chip size="x-small" class="ml-1">163</v-chip></v-tab>
        </v-tabs>
        <Tracks />
      </v-card>

      <v-card class="card" rounded="0" flat>
        <div class="vhead">
          <span class="num big">1</span>
          <div><b>BRCA1 c.5266dupC</b><div class="muted">p.Gln1756fs · frameshift · Het in proband</div></div>
          <v-spacer />
          <v-select v-model="interp" :items="interpretations" item-value="value" class="interp" :style="{ '--pill': interpByValue[interp].color }" />
        </div>
        <div class="chips">
          <v-chip v-for="s in samples" :key="s.name" size="small" :color="s.affected ? 'error' : undefined" variant="tonal"><Ico name="user" size="14" class="mr-1" />{{ s.rel }} {{ s.name }}</v-chip>
          <v-chip size="small" color="#ac1113" variant="flat">ClinVar pathogenic</v-chip>
          <v-chip size="small" variant="outlined">gnomAD 0.012%</v-chip>
        </div>
      </v-card>
    </v-main>

    <v-dialog v-model="showGenes" width="560">
      <v-card title="Gene list">
        <v-card-text>
          <v-select v-model="panel" :items="genePanels" item-value="value" label="Gene panel" />
          <v-textarea v-model="geneText" label="Genes" rows="4" variant="outlined" class="mt-4" hide-details />
        </v-card-text>
        <v-card-actions><v-spacer /><v-btn @click="showGenes = false">Cancel</v-btn><v-btn color="primary" variant="flat" @click="showGenes = false">Apply</v-btn></v-card-actions>
      </v-card>
    </v-dialog>
  </v-app>
</template>

<script setup>
import { ref } from 'vue'
import Ico from '../shared/Ico.vue'
import Tracks from '../shared/Tracks.vue'
import { gene, transcripts, interpretations, genePanels, genes, variantGroups, samples, impactColor, interpByValue } from '../shared/data.js'
const geneName = ref('BRCA1'), phenotype = ref(''), showGenes = ref(false), sideTab = ref('variants'), tab = ref('summary')
const open = ref(['clinvar', 'denovo']), offset = ref('1000'), transcript = ref('NM_007294.4'), interp = ref('sig')
const panel = ref('hboc'), geneText = ref(genes.join(', '))
const fmt = n => n.toLocaleString('en-US')
</script>

<style>
body { font-family: Poppins, sans-serif; }
.v-application { font-family: Poppins, sans-serif; background: #e5e4e4 !important; color: #434343; }
.brand { display: flex; align-items: baseline; gap: 6px; margin: 0 24px 0 16px; }
.brand .title { font-size: 20px; font-weight: 300; color: #fff; }
.brand .ver { font-size: 11px; color: #8ec9ff; }
.search { display: flex; align-items: center; gap: 8px; color: #fff; }
.search .field { width: 130px; flex: none; }
.search .field.wide { width: 170px; }
.search .or { font-size: 12px; color: #8ec9ff; }
.side .grp { font-size: 13px; font-weight: 500; }
.num { display: inline-flex; align-items: center; justify-content: center; min-width: 22px; height: 18px; padding: 0 5px; border-radius: 50%; border: 1px solid #888; font-size: 11px; margin-right: 8px; }
.num.big { min-width: 30px; height: 24px; font-size: 13px; }
.hgvs { font-size: 12px; color: #717171; }
.dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
.empty { font-size: 12px; color: #888; padding: 6px 12px; }
.main { padding: 12px !important; }
.card { padding: 14px 16px 6px; margin-bottom: 10px; }
.gene-head { display: flex; align-items: baseline; gap: 12px; }
.gname { font-size: 22px; font-weight: 600; color: #30638e; }
.gdesc, .muted { color: #717171; font-size: 13px; }
.gene-line { display: flex; align-items: center; gap: 12px; margin-top: 6px; font-size: 14px; flex-wrap: wrap; }
.gene-line .offset { width: 60px; flex: none; }
.gene-line .tx { width: 230px; flex: none; }
.vhead { display: flex; align-items: center; gap: 10px; }
.interp { width: 210px; flex: none; }
.interp .v-field { background: var(--pill); color: #fff; border-radius: 4px; padding-inline: 8px 4px; }
.interp .v-field__outline { display: none; }
.chips { display: flex; gap: 6px; flex-wrap: wrap; margin: 10px 0 8px; }
.mr-1 { margin-right: 4px; }
@media (max-width: 860px) { .side { display: none !important; } .v-main { --v-layout-left: 0px !important; } .search .field.wide, .search .or { display: none; } }
</style>
