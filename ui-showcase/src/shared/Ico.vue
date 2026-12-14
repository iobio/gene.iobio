<template>
  <svg class="ico" :width="size" :height="size" viewBox="0 0 24 24" aria-hidden="true" v-html="icons[name]"></svg>
</template>
<script setup>
import icons from './icons.js'
defineProps({ name: String, size: { type: [Number, String], default: 18 } })
</script>
<style>
.ico { display: inline-block; vertical-align: middle; flex: none; }
</style>
