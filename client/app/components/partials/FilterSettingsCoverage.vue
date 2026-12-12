
<style lang="sass" >
@import ../../../assets/sass/variables
.filter-coverage-form
  .input-group
    label
      font-size: 13px

  .filter-action-button
    padding: 0px
    height: 30px !important
    background-color: $app-button-color !important
    color: white !important
    min-width: 150px !important
    margin: 0px

</style>

<template>


      <div class="filter-coverage-form layout row wrap">



        <div class="coverage-threshold mb-4 pr-6 flex xs3">
            <v-text-field label="Min"  suffix="X" v-model="minCoverage" hide-details>
            </v-text-field>
        </div>
        <div class="coverage-threshold mb-4 pr-6 flex xs3">
            <v-text-field label="Mean"  suffix="X" v-model="meanCoverage" hide-details>
            </v-text-field>
        </div>
        <div class="coverage-threshold mb-4 flex xs3">
            <v-text-field label="Median"  suffix="X" v-model="medianCoverage" hide-details>
            </v-text-field>
        </div>

        <div v-if="showApplyButton" style="display:flex" class="mt-4 mb-4 flex xs12">
          <v-spacer></v-spacer>
          <v-btn :class="{'disabled': !isDirty, 'filter-action-button': true}" @click="apply">
            Apply
          </v-btn>
        </div>

      </div>


</template>

<script>



export default {
  name: 'filter-settings-coverage',
  components: {
  },
  props: {
    filterModel: null,
    showApplyButton: null
  },
  data () {
    return {
      minCoverage: null,
      meanCoverage: null,
      medianCoverage: null,
      isDirty: false
    }
  },
  watch: {
  },
  methods: {
    init: function() {
      let self = this;
      this.minCoverage               = this.filterModel.geneCoverageMin;
      this.meanCoverage              = this.filterModel.geneCoverageMean;
      this.medianCoverage            = this.filterModel.geneCoverageMedian;

      this.$nextTick(function() {
        self.isDirty = false;
      })
    },
    apply: function() {
      this.filterModel.geneCoverageMin         = +this.minCoverage;
      this.filterModel.geneCoverageMean        = +this.meanCoverage;
      this.filterModel.geneCoverageMedian      = +this.medianCoverage;

      this.isDirty = false;
      this.$emit("apply-filter")
    }
  },
  computed: {
  },
  watch: {
    minCoverage: function(newValue, oldValue) {
      if (oldValue && newValue != oldValue) {
        this.isDirty = true;
        this.$emit("gene-coverage-min-changed", newValue)        
      }
    },
    medianCoverage: function(newValue, oldValue) {
      if (oldValue && newValue != oldValue) {
        this.isDirty = true;
        this.$emit("gene-coverage-median-changed", newValue)        
      }
    },
    meanCoverage: function(newValue, oldValue) {
      if (oldValue && newValue != oldValue) {
        this.isDirty = true;
        this.$emit("gene-coverage-mean-changed", newValue)        
      }
    },
  },
  created: function() {
  },
  mounted: function() {
    this.init();
  }
}
</script>
