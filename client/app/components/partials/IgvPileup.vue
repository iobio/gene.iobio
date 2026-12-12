<template>
  <div class="igv-pileup">
    <div class="igv-pileup-header">
      <div class="igv-pileup-heading">{{ heading }}</div>
      <div class="igv-pileup-zoom">
        <v-btn icon size="small" @click="zoomOut">
          <v-icon>zoom_out</v-icon>
        </v-btn>
        <v-btn icon size="small" @click="zoomIn">
          <v-icon>zoom_in</v-icon>
        </v-btn>
      </div>
      <div>
        <v-btn variant="text" @click="launchFullIGV">Open IGV in a Tab</v-btn>
      </div>
    </div>
    <div ref="igvContent" class="igv-content"></div>
  </div>
</template>

<script>
// Replaces the vue-pileup package (Vue 2 + Vuetify 1 only). Same props and behavior,
// rendered with igv.js 3 directly.
import igv from 'igv'

export default {
  name: 'igv-pileup',
  props: {
    heading: String,
    referenceURL: String,
    locus: String,
    visible: {
      type: Boolean,
      default: true,
    },
    tracks: Array,
    showLabels: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      browser: null,
    }
  },
  mounted() {
    if (this.visible) {
      this.init();
    }
  },
  beforeUnmount() {
    this.removeBrowser();
  },
  methods: {
    init() {
      const options = {
        showControls: false,
        showIdeogram: true,
        showTrackLabels: this.showLabels,
        minimumBases: 20,
        // igv 3 no longer guesses the .fai index from the fasta URL. Without
        // indexURL it downloads the whole fasta file, so pass it explicitly.
        reference: fastaReference(this.referenceURL),
        locus: this.locus,
        tracks: (this.tracks || []).map(track => ({
          height: 120,
          coverageTrackHeight: 30,
          alignmentRowHeight: 1,
          name: track.name,
          type: 'alignment',
          url: track.alignmentURL,
          indexURL: track.alignmentIndexURL,
        })),
      }
      igv.createBrowser(this.$refs.igvContent, options).then(browser => {
        this.browser = browser;
      })
    },
    removeBrowser() {
      if (this.browser) {
        igv.removeBrowser(this.browser);
        this.browser = null;
      }
    },
    zoomOut() {
      if (this.browser) this.browser.zoomOut();
    },
    zoomIn() {
      if (this.browser) this.browser.zoomIn();
    },
    launchFullIGV() {
      launchIGV(this.referenceURL, this.locus, this.tracks);
    },
  },
  watch: {
    visible() {
      if (this.visible && !this.browser) {
        this.init();
      } else if (!this.visible) {
        this.removeBrowser();
      }
    },
  },
}

function fastaReference(fastaURL) {
  return { fastaURL, indexURL: fastaURL + '.fai' }
}

function launchIGV(referenceURL, locus, tracks) {
  const igvConfig = {
    showIdeogram: true,
    reference: fastaReference(referenceURL),
    locus,
    tracks: tracks.map(track => ({
      type: 'alignment',
      url: track.alignmentURL,
      indexURL: track.alignmentIndexURL,
      name: track.name,
    })),
  }
  if (tracks[0] && tracks[0].variantURL) {
    igvConfig.tracks.unshift({
      name: 'Variants',
      type: 'variant',
      format: 'vcf',
      url: tracks[0].variantURL,
      indexURL: tracks[0].variantIndexURL,
    })
  }
  const url = 'https://igv.iobio.io?config=' + encodeURIComponent(JSON.stringify(igvConfig))
  window.open(url, '_blank')
}
</script>

<style>
.igv-pileup {
  padding: 12px;
}
.igv-pileup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.igv-pileup-zoom {
  display: flex;
  gap: 8px;
}
.igv-right-hand-gutter {
  right: initial;
  left: -10px;
}
</style>
