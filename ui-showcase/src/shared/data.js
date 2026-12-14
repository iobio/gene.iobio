// Sample data shared by every style page, so the pages differ only in their UI library.
export const gene = {
  name: 'BRCA1',
  description: 'BRCA1 DNA repair associated',
  chr: 'chr17',
  start: 43044295,
  end: 43125483,
  strand: 'reverse strand',
  build: 'GRCh38',
  version: '4.8.0'
}

export const transcripts = [
  { value: 'NM_007294.4', text: 'NM_007294.4  MANE Select' },
  { value: 'NM_007297.4', text: 'NM_007297.4' },
  { value: 'NM_007298.3', text: 'NM_007298.3' },
  { value: 'NM_007299.4', text: 'NM_007299.4' }
]

export const interpretations = [
  { value: 'sig', text: 'Significant', color: '#ac1113' },
  { value: 'unknown-sig', text: 'Unknown significance', color: '#edae49' },
  { value: 'not-sig', text: 'Not significant', color: '#adabab' },
  { value: 'not-reviewed', text: 'Not reviewed', color: '#919192' }
]

export const genePanels = [
  { value: 'acmg', text: 'ACMG secondary findings v3.2 (81 genes)' },
  { value: 'hboc', text: 'Hereditary breast and ovarian cancer (25 genes)' },
  { value: 'cardio', text: 'Cardiomyopathy (52 genes)' }
]

export const genes = ['BRCA1', 'BRCA2', 'PALB2', 'TP53', 'CHEK2', 'ATM']

export const variantGroups = [
  { key: 'clinvar', label: 'Pathogenic in ClinVar', variants: [
    { n: 1, gene: 'BRCA1', hgvs: 'c.5266dupC', protein: 'p.Gln1756fs', type: 'ins', impact: 'HIGH', zygosity: 'Het', af: '0.012%', interp: 'sig' },
    { n: 2, gene: 'BRCA2', hgvs: 'c.5946delT', protein: 'p.Ser1982fs', type: 'del', impact: 'HIGH', zygosity: 'Het', af: '0.004%', interp: 'not-reviewed' }
  ] },
  { key: 'denovo', label: 'De novo', variants: [
    { n: 3, gene: 'TP53', hgvs: 'c.817C>T', protein: 'p.Arg273Cys', type: 'snp', impact: 'MODERATE', zygosity: 'Het', af: 'absent', interp: 'unknown-sig' }
  ] },
  { key: 'recessive', label: 'Recessive', variants: [
    { n: 4, gene: 'ATM', hgvs: 'c.7271T>G', protein: 'p.Val2424Gly', type: 'snp', impact: 'MODERATE', zygosity: 'Hom', af: '0.03%', interp: 'not-reviewed' },
    { n: 5, gene: 'CHEK2', hgvs: 'c.1100delC', protein: 'p.Thr367fs', type: 'del', impact: 'HIGH', zygosity: 'Hom', af: '0.2%', interp: 'not-sig' }
  ] },
  { key: 'lof', label: 'Loss of function', variants: [] }
]

export const samples = [
  { rel: 'Proband', name: 'NA12878', affected: true },
  { rel: 'Mother', name: 'NA12892', affected: false },
  { rel: 'Father', name: 'NA12891', affected: false }
]

export const impactColor = { HIGH: '#ac1113', MODERATE: '#ec9d2c', LOW: '#b5cf6b' }
export const interpByValue = Object.fromEntries(interpretations.map(i => [i.value, i]))
