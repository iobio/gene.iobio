<style lang="sass">
@import ../../../assets/sass/variables


#notes-input
  font-size: 12px

#enter-notes-input
  .input-group--text-field.input-group--prepend-icon
    .input-group__prepend-icon
      padding-right: 0px
      justify-content: flex-start
      display: inline-block
      align-self: start
      font-size: 18px

.variant-notes

  button
    padding: 0px
    height: 20px !important
    min-width: 77px

    &.action-button

      height: 30px !important
      min-width: 77px



#show-notes-button
  min-width: 20px
  margin: 0px
  padding: 0px
  height: auto
  font-size: 12px
  margin-top: 0px
  margin-left: -10px

  .btn__content
    padding: 0px
    margin: 0px
    color: white !important

    span
      padding-left: 3px
      padding-right: 3px
      display: inline-block
      word-break: break-word
      width: 90px
      white-space: normal !important
      word-wrap: break-word !important
      height: auto
      padding-top: 0px
      padding-bottom: 0px

    .material-icons
      font-size: 22px
      color: $text-color
      vertical-align: top
      color: $not-reviewed-color

      &.has-notes
        color: $app-color

    .interpretation-label
      color: $text-color
      font-size: 14px
      padding-top: 3px

#show-notes-button
  &.no-wrap

    .btn__content
      padding: 0px
      margin: 0px
      color: white !important

      span
        width: initial

#show-notes-button.show-notes-icon
  background-color: transparent !important

  .material-icons
    background-color: transparent !important

    &.has-notes
      color: $app-color

</style>

<template>
    <v-menu
    :close-on-content-click="false"
    v-model="showNotesMenu" location="top" content-class="variant-notes-menu-content">

      <template #activator="{ props }">
        <v-btn id="show-notes-button"
         :class="[{'no-wrap' : !wrap, 'show-notes-icon': showNotesIcon}, showNotesIcon ? '' : interpretation]"
         @mouseover="onMouseOver()"
         @mouseleave="onMouseLeave()"
         v-tooltip.top="{content: tooltipContent, shown: showTooltipFlag, triggers: []}" :variant="(showNotesIcon) ? 'text' : 'elevated'" size="small" v-bind="props">
  
          <span v-if="!showNotesIcon">
            <v-icon class="interpretation sig" v-if="interpretation == 'sig'">verified_user</v-icon>
            <v-icon class="interpretation uncertain-sig" v-if="interpretation == 'uncertain-sig'">help</v-icon>
            <v-icon class="interpretation not-sig" v-if="interpretation == 'not-sig'">thumb_down</v-icon>
            <v-icon class="interpretation poor-qual" v-if="interpretation == 'poor-qual'">trending_down</v-icon>
            <v-icon class="interpretation not-reviewed"  v-if="interpretation == 'not-reviewed'">visibility_off</v-icon>
            <span class="interpretation-label">{{ interpretationDisplay }} </span>
          </span>
          <v-icon class="has-notes" v-if="showNotesIcon && notes != null && notes.length > 0">
            comment
          </v-icon>
          <v-icon class="no-notes" v-if="showNotesIcon && (notes == null || notes.length == 0)">
            add_comment
          </v-icon>
        </v-btn>
      </template>


      <v-card class="variant-notes full-width">


          <variant-interpretation
             wrap="true"
             :variant="variant"
             :variantInterpretation="interpretation"
             :showInterpretationLabel="true"
             @apply-variant-interpretation="onApplyVariantInterpretation">
          </variant-interpretation>


          <div id="enter-notes-input">
            <v-textarea
              id="notes-input"
              rows="5"
              label="Notes"
              v-model="notes">
            </v-textarea>
          </div>
          <div>
              <v-btn class="action-button" style="float:right" @click="onCancel">
               Cancel
             </v-btn>
              <v-btn class="action-button" style="float:right" @click="onApply">
               Apply
             </v-btn>
          </div>


      </v-card>
    </v-menu>
</template>

<script>

import VariantInterpretation from '../partials/VariantInterpretation.vue'

export default {
  name: 'variant-notes-menu',
  components: {
    VariantInterpretation
  },
  props: {
    interpretationMap: null,
    variant: null,
    variantNotes: null,
    variantInterpretation: null,
    wrap: null,
    showNotesIcon: false
  },
  data () {
    return {
      showNotesMenu: null,

      notes: null,
      interpretation: null,

      showTooltipFlag: false,
      tooltipContent: null,

      variantInterpretationOrig: null


    }
  },
  watch: {
  },
  computed: {
    interpretationDisplay: function() {
      if (this.interpretation) {
        return this.interpretationMap[this.interpretation];
      } else {
        return this.interpretationMap['not-reviewed'];
      }
    }
  },
  methods: {
    onApply: function() {
      this.variant.notes = this.notes;
      this.variant.interpretation = this.interpretation;
      this.$emit("apply-variant-notes", this.variant);
      this.showNotesMenu = false;
    },
    onApplyVariantInterpretation: function() {
      this.interpretation = this.variant.interpretation;
      // We don't want to propogate this event because
      // the update of interpretation doesn't take effect
      // until user presses 'Apply' button
    },
    onCancel: function() {
      this.variant.interpretation = this.variantInterpretationOrig;
      this.showNotesMenu = false;
    },
    onMouseOver: function() {
      this.showTooltipFlag = true;
      this.tooltipContent = this.variant.notes && this.variant.notes.length > 0 ? this.variant.notes : "Click this button to enter notes for the variant."
    },
    onMouseLeave: function() {
      this.showTooltipFlag = false;
    },
    showTooltip: function(tooltip) {
      let self = this;
      self.showTooltipFlag = true;
      self.tooltipContent = tooltip;
    },
    hideTooltip: function() {
      let self = this;
      this.showTooltipFlag = false;
    },
    init: function() {
      let self = this;
      if (self.variant) {
        self.notes = self.variant.notes;
        self.interpretation = self.variant.interpretation  && self.variant.interpretation.length > 0 ? self.variant.interpretation : "not-reviewed";
      } else {
        self.notes = "";
        self.interpretation = 'not-reviewed';
      }
    }
  },
  created: function() {
  },
  mounted: function() {
    this.init();
  },
  updated: function() {
  },
  watch: {
    showNotesMenu: function() {
      let self = this;
      if (self.showNotesMenu) {
        self.variantInterpretationOrig = self.variant.interpretation;
        self.init();
      }
    },
    variantNotes: function() {
      this.init();
    },
    variantInterpretation: function() {
      this.init();
    }
  }
}
</script>
