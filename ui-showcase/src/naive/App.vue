<template>
  <n-config-provider :theme-overrides="overrides">
    <n-message-provider>
      <n-layout class="shell">
        <n-layout-header class="bar">
          <div class="brand"><span class="title">gene.iobio</span><span class="ver">{{ gene.version }}</span></div>
          <n-input v-model:value="geneName" placeholder="Gene name" size="small" class="nav-input" style="width: 140px" :theme-overrides="navInput"><template #prefix><Ico name="search" size="15" /></template></n-input>
          <n-badge :value="genes.length" color="#4184bf">
            <n-button quaternary size="small" class="nav-btn" @click="showGenes = true"><template #icon><Ico name="list" size="16" /></template>Gene list</n-button>
          </n-badge>
          <span class="or wide">or</span>
          <n-input v-model:value="phenotype" placeholder="Phenotype" size="small" class="nav-input wide" style="width: 170px" :theme-overrides="navInput" />
          <div class="grow" />
          <n-button ghost size="small" color="#ffffff"><template #icon><Ico name="upload" size="16" /></template>Load</n-button>
          <n-button ghost size="small" color="#ffffff"><template #icon><Ico name="download" size="16" /></template>Save</n-button>
          <n-tooltip placement="bottom"><template #trigger><n-button quaternary circle class="nav-btn" aria-label="Settings"><template #icon><Ico name="settings" /></template></n-button></template>Settings</n-tooltip>
          <n-tag size="small" :bordered="false" color="#4184bf" :style="{ '--n-text-color': '#fff', color: '#fff' }">{{ gene.build }}</n-tag>
        </n-layout-header>

        <n-layout has-sider class="body">
          <n-layout-sider :width="300" bordered class="side">
            <n-tabs v-model:value="sideTab" type="line" justify-content="space-evenly" size="small">
              <n-tab name="genes">Genes</n-tab><n-tab name="variants">Variants</n-tab>
            </n-tabs>
            <n-collapse v-model:expanded-names="open" class="groups" arrow-placement="right">
              <n-collapse-item v-for="g in variantGroups" :key="g.key" :name="g.key">
                <template #header><span class="grp">{{ g.label }}</span></template>
                <template #header-extra><n-tag size="small" round :type="g.variants.length ? 'info' : 'default'" :bordered="false">{{ g.variants.length }}</n-tag></template>
                <div v-for="v in g.variants" :key="v.n" class="vrow">
                  <span class="num">{{ v.n }}</span>
                  <div class="vtext"><div><b>{{ v.gene }}</b> <span class="hgvs">{{ v.hgvs }}</span></div><div class="sub">{{ v.protein }} · {{ v.zygosity }} · gnomAD {{ v.af }}</div></div>
                  <span class="dot" :style="{ background: impactColor[v.impact] }" :title="v.impact" />
                </div>
                <div v-if="!g.variants.length" class="empty">No variants pass this filter</div>
              </n-collapse-item>
            </n-collapse>
          </n-layout-sider>

          <n-layout-content class="main" content-style="padding: 12px;">
            <n-card size="small" class="card" :bordered="false">
              <div class="gene-head"><span class="gname">{{ gene.name }}</span><span class="muted">{{ gene.description }}</span></div>
              <div class="gene-line">
                <span>{{ gene.chr }} {{ fmt(gene.start) }} - {{ fmt(gene.end) }}</span>
                <span class="muted small">{{ gene.strand }}</span>
                <span class="muted">+ -</span>
                <n-input-number v-model:value="offset" :step="500" :min="0" size="small" style="width: 120px" />
                <n-select v-model:value="transcript" :options="txOptions" size="small" style="width: 230px" />
                <n-button size="small" secondary type="primary"><template #icon><Ico name="external-link" size="14" /></template>Links</n-button>
              </div>
              <n-tabs v-model:value="tab" type="line" size="small" class="gene-tabs">
                <n-tab name="summary">Summary</n-tab><n-tab name="pheno">Phenotypes</n-tab><n-tab name="pubmed">PubMed (163)</n-tab>
              </n-tabs>
              <Tracks />
            </n-card>

            <n-card size="small" class="card" :bordered="false">
              <div class="vhead">
                <span class="num big">1</span>
                <div class="grow"><b>BRCA1 c.5266dupC</b><div class="muted small">p.Gln1756fs · frameshift · Het in proband</div></div>
                <n-select v-model:value="interp" :options="interpOptions" :render-label="renderInterp" size="small" style="width: 210px" class="interp" :style="{ '--pill': interpByValue[interp].color }" />
              </div>
              <n-space size="small" class="chips">
                <n-tag v-for="s in samples" :key="s.name" :type="s.affected ? 'error' : 'default'" size="small"><template #icon><Ico name="user" size="13" /></template>{{ s.rel }} {{ s.name }}</n-tag>
                <n-tag type="error" size="small" :bordered="false" color="#ac1113" :style="{ color: '#fff' }">ClinVar pathogenic</n-tag>
                <n-tag size="small">gnomAD 0.012%</n-tag>
              </n-space>
            </n-card>
          </n-layout-content>
        </n-layout>
      </n-layout>

      <n-modal v-model:show="showGenes" preset="card" title="Gene list" style="width: 560px">
        <n-select v-model:value="panel" :options="panelOptions" />
        <n-input v-model:value="geneText" type="textarea" :rows="4" style="margin-top: 16px" />
        <template #footer><n-space justify="end"><n-button @click="showGenes = false">Cancel</n-button><n-button type="primary" @click="showGenes = false">Apply</n-button></n-space></template>
      </n-modal>
    </n-message-provider>
  </n-config-provider>
</template>

<script setup>
import { ref, h } from 'vue'
import { NConfigProvider, NMessageProvider, NLayout, NLayoutHeader, NLayoutSider, NLayoutContent, NInput, NInputNumber, NBadge, NButton, NTooltip, NTag, NTabs, NTab, NCollapse, NCollapseItem, NCard, NSelect, NSpace, NModal } from 'naive-ui'
import Ico from '../shared/Ico.vue'
import Tracks from '../shared/Tracks.vue'
import { gene, transcripts, interpretations, genePanels, genes, variantGroups, samples, impactColor, interpByValue } from '../shared/data.js'
const geneName = ref('BRCA1'), phenotype = ref(''), showGenes = ref(false), sideTab = ref('variants'), tab = ref('summary')
const open = ref(['clinvar', 'denovo']), offset = ref(1000), transcript = ref('NM_007294.4'), interp = ref('sig')
const panel = ref('hboc'), geneText = ref(genes.join(', '))
const txOptions = transcripts.map(t => ({ label: t.text, value: t.value }))
const interpOptions = interpretations.map(i => ({ label: i.text, value: i.value, color: i.color }))
const panelOptions = genePanels.map(p => ({ label: p.text, value: p.value }))
const renderInterp = o => [h('span', { class: 'dot', style: { background: o.color, marginRight: '6px' } }), o.label]
const fmt = n => n.toLocaleString('en-US')
// Naive UI is themed in JavaScript: these overrides set the iobio blue and Poppins everywhere.
const overrides = {
  common: { primaryColor: '#30638e', primaryColorHover: '#3d74a3', primaryColorPressed: '#264f72', primaryColorSuppl: '#3d74a3', fontFamily: 'Poppins, sans-serif', borderRadius: '4px' },
  Layout: { headerColor: '#003d5b', color: '#eef0f3', siderColor: '#ffffff' }
}
const navInput = { color: 'rgba(255,255,255,.1)', textColor: '#fff', placeholderColor: 'rgba(255,255,255,.6)', border: '1px solid rgba(255,255,255,.25)', iconColor: 'rgba(255,255,255,.7)' }
</script>

<style>
body { margin: 0; font-family: Poppins, sans-serif; color: #434343; }
.shell { min-height: 100vh; }
.bar { height: 56px; display: flex; align-items: center; gap: 10px; padding: 0 16px; color: #fff; }
.brand { display: flex; align-items: baseline; gap: 6px; margin-right: 14px; }
.brand .title { font-size: 20px; font-weight: 300; }
.brand .ver { font-size: 11px; color: #8ec9ff; }
.nav-btn.n-button { --n-text-color: #fff !important; --n-text-color-hover: #fff !important; --n-color-hover: rgba(255,255,255,.1) !important; }
.or { font-size: 12px; color: #8ec9ff; }
.grow { flex: 1; }
.body { min-height: calc(100vh - 56px); }
.side { padding: 0 12px; }
.groups { margin-top: 6px; }
.grp { font-size: 13px; font-weight: 500; }
.vrow { display: flex; align-items: center; gap: 10px; padding: 6px 4px; border-radius: 4px; cursor: pointer; }
.vrow:hover { background: #f5f6f8; }
.vtext { flex: 1; min-width: 0; font-size: 13px; line-height: 1.4; }
.hgvs, .sub { font-size: 12px; color: #8a8f99; }
.num { display: inline-flex; align-items: center; justify-content: center; min-width: 22px; height: 18px; padding: 0 5px; border-radius: 50%; border: 1px solid #c2c6cc; font-size: 11px; }
.num.big { min-width: 30px; height: 24px; font-size: 13px; }
.dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; flex: none; }
.empty { font-size: 12px; color: #a3a7ae; padding: 4px; }
.card { margin-bottom: 12px; }
.gene-head { display: flex; align-items: baseline; gap: 12px; }
.gname { font-size: 22px; font-weight: 600; color: #30638e; }
.muted { color: #8a8f99; font-size: 13px; }
.small { font-size: 12px; }
.gene-line { display: flex; align-items: center; gap: 12px; margin-top: 8px; font-size: 14px; flex-wrap: wrap; }
.gene-tabs { margin-top: 6px; }
.vhead { display: flex; align-items: center; gap: 10px; }
.interp .n-base-selection { --n-color: var(--pill) !important; --n-color-active: var(--pill) !important; --n-text-color: #fff !important; --n-arrow-color: #fff !important; --n-border: none !important; }
.chips { margin: 12px 0 8px; }
@media (max-width: 860px) { .side, .wide { display: none !important; } }
</style>
