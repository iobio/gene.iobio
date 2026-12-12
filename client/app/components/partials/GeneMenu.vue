<style lang="sass">

@import ../../../assets/sass/variables

#show-gene-menu-button
  margin: 0px 0px 0px 0px
  padding: 0px
  font-size: 15px
  margin-top: -5px

  .btn__content, .v-btn__content
    color:  $app-color
    padding-left: 0px
    font-size: 15px


    i.material-icons
      color: $app-color
      font-size: 17px
      padding-right: 3px


</style>

<template>
    <v-menu
    :close-on-content-click="false"
    v-model="showGeneMenu" location="end" :min-width="300">

      <template #activator="{ props }">
        <v-btn id="show-gene-menu-button" variant="text" v-bind="props">
          <span>
            Gene {{ selectedGene.gene_name }}
          </span>
          <v-icon>more_vert</v-icon>
        </v-btn>
      </template>

      <v-list style="margin-left:5px">

          <v-list-item
           v-for="link in links"
           :key="link.name">

            <v-list-item-title @click="onClickLink">
              <v-icon style="font-size:14px;margin-right:3px">open_in_new</v-icon>
              <a
                :href="link.url"
                :target="`_` + link.name"
                class="gene-link"
                >
                  {{ link.display }}
              </a>
            </v-list-item-title>

          </v-list-item>

      </v-list>


    </v-menu>
</template>

<script>

export default {
  name: 'gene-menu',
  components: {
  },
  props: {
    geneModel: null,
    selectedGene: null,
    selectedTranscript: null
  },
  data () {
    return {
      showGeneMenu: null,
      links: null
    }
  },
  watch: {
  },
  computed: {
  },
  methods: {
    onClickLink: function(link) {
    },
    initLinks: function() {
      let self = this;
      if (this.selectedGene && this.geneModel) {
        this.geneModel.promiseGetLinks(this.selectedGene.gene_name)
        .then(function(data) {
          self.links = data;
        })
        .catch(function(error) {

        })
      }
    },
  },
  created: function() {
  },
  mounted: function() {
  },
  updated: function() {
  },
  filters: {
  },
  watch: {
    showGeneMenu: function() {
      this.initLinks();
    },
    selectedGene: function() {
      this.initLinks();
    },
    geneModel: function() {
    },
  }
}
</script>
