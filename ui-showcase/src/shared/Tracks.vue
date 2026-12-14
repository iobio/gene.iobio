<template>
  <svg class="tracks" viewBox="0 0 1000 150" preserveAspectRatio="none" role="img" aria-label="Gene model, variants and coverage for the selected gene">
    <!-- coverage -->
    <path :d="coverage" fill="var(--track-cov, #9fb8cf)" opacity="0.55" />
    <line x1="0" x2="1000" y1="60" y2="60" stroke="var(--track-line, #c8c8c8)" stroke-dasharray="3 3" />
    <!-- variants -->
    <g v-for="v in marks" :key="v.x">
      <line :x1="v.x" :x2="v.x" y1="74" :y2="v.y + 6" stroke="#9a9a9a" />
      <circle :cx="v.x" :cy="v.y" r="6" :fill="v.color" />
    </g>
    <!-- gene model -->
    <line x1="20" x2="980" y1="128" y2="128" stroke="var(--track-intron, #6b6b6b)" stroke-width="1.5" />
    <rect v-for="e in exons" :key="e.x" :x="e.x" y="119" :width="e.w" height="18" rx="1.5" fill="var(--track-exon, #30638e)" />
  </svg>
</template>
<script setup>
// Deterministic sample geometry, the same on every style page.
const exons = Array.from({ length: 22 }, (_, i) => {
  const x = 20 + i * 43.5 + ((i * 37) % 11)
  return { x, w: i === 10 ? 34 : 6 + ((i * 13) % 9) }
})
const marks = [
  { x: 214, y: 92, color: '#ac1113' }, { x: 371, y: 100, color: '#ec9d2c' }, { x: 447, y: 88, color: '#b5cf6b' },
  { x: 469, y: 98, color: '#ac1113' }, { x: 612, y: 94, color: '#ec9d2c' }, { x: 828, y: 99, color: '#b5cf6b' }
]
let d = 'M0 60'
for (let x = 0; x <= 1000; x += 10) {
  const y = 22 + 14 * Math.sin(x / 47) + 9 * Math.sin(x / 13) + (exons.some(e => x >= e.x - 4 && x <= e.x + e.w + 4) ? -6 : 4)
  d += ` L${x} ${Math.max(6, Math.min(58, y)).toFixed(1)}`
}
const coverage = d + ' L1000 60 Z'
</script>
<style>
.tracks { width: 100%; height: 150px; display: block; }
</style>
