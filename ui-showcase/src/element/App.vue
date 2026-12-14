<template>
  <el-container class="shell">
    <el-header class="bar" height="56px">
      <div class="brand"><span class="title">gene.iobio</span><span class="ver">{{ gene.version }}</span></div>
      <el-input v-model="geneName" placeholder="Gene name" class="nav-input" style="width: 140px"><template #prefix><Ico name="search" size="15" /></template></el-input>
      <el-badge :value="genes.length" type="primary" class="badge">
        <el-button text class="nav-btn" @click="showGenes = true"><Ico name="list" size="16" class="mr" />Gene list</el-button>
      </el-badge>
      <span class="or wide">or</span>
      <el-input v-model="phenotype" placeholder="Phenotype" class="nav-input wide" style="width: 170px" />
      <div class="grow" />
      <el-button plain class="nav-outline"><Ico name="upload" size="16" class="mr" />Load</el-button>
      <el-button plain class="nav-outline"><Ico name="download" size="16" class="mr" />Save</el-button>
      <el-tooltip content="Settings" placement="bottom"><el-button circle text class="nav-btn" aria-label="Settings"><Ico name="settings" /></el-button></el-tooltip>
      <el-tag effect="dark" size="small" class="build">{{ gene.build }}</el-tag>
    </el-header>

    <el-container>
      <el-aside width="300px" class="side">
        <el-tabs v-model="sideTab" stretch class="side-tabs">
          <el-tab-pane label="Genes" name="genes" /><el-tab-pane label="Variants" name="variants" />
        </el-tabs>
        <el-collapse v-model="open" class="groups">
          <el-collapse-item v-for="g in variantGroups" :key="g.key" :name="g.key">
            <template #title>
              <span class="grp">{{ g.label }}</span>
              <el-tag size="small" :type="g.variants.length ? 'primary' : 'info'" :effect="g.variants.length ? 'dark' : 'light'" round class="count">{{ g.variants.length }}</el-tag>
            </template>
            <div v-for="v in g.variants" :key="v.n" class="vrow">
              <span class="num">{{ v.n }}</span>
              <div class="vtext"><div><b>{{ v.gene }}</b> <span class="hgvs">{{ v.hgvs }}</span></div><div class="sub">{{ v.protein }} · {{ v.zygosity }} · gnomAD {{ v.af }}</div></div>
              <span class="dot" :style="{ background: impactColor[v.impact] }" :title="v.impact" />
            </div>
            <div v-if="!g.variants.length" class="empty">No variants pass this filter</div>
          </el-collapse-item>
        </el-collapse>
      </el-aside>

      <el-main class="main">
        <el-card shadow="never" class="card">
          <div class="gene-head"><span class="gname">{{ gene.name }}</span><span class="muted">{{ gene.description }}</span></div>
          <div class="gene-line">
            <span>{{ gene.chr }} {{ fmt(gene.start) }} - {{ fmt(gene.end) }}</span>
            <span class="muted small">{{ gene.strand }}</span>
            <span class="muted">+ -</span>
            <el-input-number v-model="offset" :step="500" :min="0" size="small" style="width: 120px" />
            <el-select v-model="transcript" size="small" style="width: 230px"><el-option v-for="t in transcripts" :key="t.value" :label="t.text" :value="t.value" /></el-select>
            <el-button size="small" type="primary" plain><Ico name="external-link" size="14" class="mr" />Links</el-button>
          </div>
          <el-tabs v-model="tab" class="gene-tabs">
            <el-tab-pane label="Summary" name="summary" /><el-tab-pane label="Phenotypes" name="pheno" /><el-tab-pane label="PubMed (163)" name="pubmed" />
          </el-tabs>
          <Tracks />
        </el-card>

        <el-card shadow="never" class="card">
          <div class="vhead">
            <span class="num big">1</span>
            <div class="grow"><b>BRCA1 c.5266dupC</b><div class="muted small">p.Gln1756fs · frameshift · Het in proband</div></div>
            <el-select v-model="interp" style="width: 210px" class="interp" :style="{ '--pill': interpByValue[interp].color }">
              <el-option v-for="i in interpretations" :key="i.value" :label="i.text" :value="i.value"><span class="dot mr" :style="{ background: i.color }" />{{ i.text }}</el-option>
            </el-select>
          </div>
          <div class="chips">
            <el-tag v-for="s in samples" :key="s.name" :type="s.affected ? 'danger' : 'info'"><Ico name="user" size="13" class="mr" />{{ s.rel }} {{ s.name }}</el-tag>
            <el-tag type="danger" effect="dark">ClinVar pathogenic</el-tag>
            <el-tag type="info" effect="plain">gnomAD 0.012%</el-tag>
          </div>
        </el-card>
      </el-main>
    </el-container>

    <el-dialog v-model="showGenes" title="Gene list" width="560px">
      <el-select v-model="panel" style="width: 100%"><el-option v-for="p in genePanels" :key="p.value" :label="p.text" :value="p.value" /></el-select>
      <el-input v-model="geneText" type="textarea" :rows="4" style="margin-top: 16px" />
      <template #footer><el-button @click="showGenes = false">Cancel</el-button><el-button type="primary" @click="showGenes = false">Apply</el-button></template>
    </el-dialog>
  </el-container>
</template>

<script setup>
import { ref } from 'vue'
import Ico from '../shared/Ico.vue'
import Tracks from '../shared/Tracks.vue'
import { gene, transcripts, interpretations, genePanels, genes, variantGroups, samples, impactColor, interpByValue } from '../shared/data.js'
const geneName = ref('BRCA1'), phenotype = ref(''), showGenes = ref(false), sideTab = ref('variants'), tab = ref('summary')
const open = ref(['clinvar', 'denovo']), offset = ref(1000), transcript = ref('NM_007294.4'), interp = ref('sig')
const panel = ref('hboc'), geneText = ref(genes.join(', '))
const fmt = n => n.toLocaleString('en-US')
</script>

<style>
.shell { min-height: 100vh; }
.bar { display: flex; align-items: center; gap: 10px; background: #003d5b; color: #fff; }
.brand { display: flex; align-items: baseline; gap: 6px; margin-right: 14px; }
.brand .title { font-size: 20px; font-weight: 300; }
.brand .ver { font-size: 11px; color: #8ec9ff; }
.nav-input .el-input__wrapper { background: rgba(255,255,255,.1); box-shadow: 0 0 0 1px rgba(255,255,255,.25) inset; }
.nav-input .el-input__inner { color: #fff; }
.nav-input .el-input__inner::placeholder { color: rgba(255,255,255,.6); }
.nav-input .el-input__prefix { color: rgba(255,255,255,.7); }
.nav-btn.el-button { color: #fff; }
.nav-btn.el-button:hover { background: rgba(255,255,255,.1) !important; color: #fff; }
.nav-outline.el-button { background: transparent; color: #fff; border-color: rgba(255,255,255,.6); margin-left: 0; }
.nav-outline.el-button:hover { background: rgba(255,255,255,.1); color: #fff; border-color: #fff; }
.badge .el-badge__content { background: #4184bf; border-color: #003d5b; }
.or { font-size: 12px; color: #8ec9ff; }
.build.el-tag { background: #4184bf; border-color: #4184bf; }
.grow { flex: 1; }
.mr { margin-right: 5px; }
.side { background: #fff; border-right: 1px solid #e4e7ed; padding: 0 12px; }
.side-tabs .el-tabs__header { margin-bottom: 4px; }
.groups { border-top: none; }
.grp { font-size: 13px; font-weight: 500; }
.count { margin-left: 8px; }
.vrow { display: flex; align-items: center; gap: 10px; padding: 6px 4px; border-radius: 4px; cursor: pointer; }
.vrow:hover { background: #f5f7fa; }
.vtext { flex: 1; min-width: 0; font-size: 13px; line-height: 1.4; }
.hgvs, .sub { font-size: 12px; color: #909399; }
.num { display: inline-flex; align-items: center; justify-content: center; min-width: 22px; height: 18px; padding: 0 5px; border-radius: 50%; border: 1px solid #c0c4cc; font-size: 11px; }
.num.big { min-width: 30px; height: 24px; font-size: 13px; }
.dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; flex: none; }
.empty { font-size: 12px; color: #a8abb2; padding: 4px; }
.main { padding: 12px; }
.card { margin-bottom: 12px; border-radius: 6px; }
.card .el-card__body { padding: 14px 16px 6px; }
.gene-head { display: flex; align-items: baseline; gap: 12px; }
.gname { font-size: 22px; font-weight: 600; color: #30638e; }
.muted { color: #909399; font-size: 13px; }
.small { font-size: 12px; }
.gene-line { display: flex; align-items: center; gap: 12px; margin-top: 8px; font-size: 14px; flex-wrap: wrap; }
.gene-tabs { margin-top: 8px; }
.gene-tabs .el-tabs__header { margin-bottom: 0; }
.vhead { display: flex; align-items: center; gap: 10px; }
.interp .el-select__wrapper { background: var(--pill); box-shadow: none; }
.interp .el-select__selected-item, .interp .el-select__caret { color: #fff; }
.chips { display: flex; gap: 6px; flex-wrap: wrap; margin: 12px 0 8px; }
@media (max-width: 860px) { .side, .wide { display: none !important; } }
</style>
