import jQuery               from 'jquery'
global.jQuery = jQuery
global.$ = jQuery

// jQuery 4 removed $.isNumeric, which the models still call in many places.
// Restore it with the jQuery 3 semantics until those calls are replaced.
if (typeof jQuery.isNumeric !== 'function') {
  jQuery.isNumeric = function(obj) {
    const type = typeof obj;
    return (type === 'number' || type === 'string') && !isNaN(obj - parseFloat(obj));
  };
}

// d3 v3 used to leak itself onto window when bundled; the chart modules in
// client/app/d3 and several models still reference the global `d3`.
import * as d3              from 'd3'
window.d3 = d3

import globalEduTour        from './partials/GlobalEduTour.js'

import _                    from 'lodash'

import { createApp }        from 'vue'
import { createRouter, createWebHistory } from 'vue-router'

import App                  from './App.vue'
import GeneHome             from './components/pages/GeneHome.vue'
import Tutorial             from './components/pages/Tutorial.vue'
import UseCases             from './components/pages/UseCases.vue'
import Exhibit              from './components/pages/Exhibit.vue'
import ExhibitCases         from './components/pages/ExhibitCases.vue'
import ExhibitCaseComplete  from './components/pages/ExhibitCaseComplete.vue'
import ExhibitCasesComplete from './components/pages/ExhibitCaseComplete.vue'

// Legacy Bootstrap 3 styles are put in a low-priority cascade layer so that
// Vuetify (which uses @layer in v4) is not overridden by them.
import                           '../assets/css/legacy-layers.css'

import 'vuetify/styles'
import { createVuetify }    from 'vuetify'
import { aliases, md }      from 'vuetify/iconsets/md'
import                           '../assets/css/vuetify1-grid.css'
import                           '../assets/css/siteVuetify.css'

import FloatingVue          from 'floating-vue'
import                           'floating-vue/dist/style.css'
import                           '../assets/css/v-tooltip.css'

import { applyAppConfigDefaults, loadAppConfig } from '../js/appConfig'

import Util                 from './globals/Util.js'
import GlobalApp            from './globals/GlobalApp.js'

const routes = [
  {
    name: 'home',
    path: '/',
    component:  GeneHome,
    // Guards return their result (vue-router 4+); the next() callback is deprecated.
    beforeEnter: (to, from) => {
      console.log(to);
      var idx = to.hash.indexOf("#access_token");
      if (idx == 0) {
        let queryParams = Qs.parse(to.hash.substring(1));
        let { access_token, expires_in, token_type, ...otherQueryParams } = queryParams;
        localStorage.setItem('hub-iobio-tkn', token_type + ' ' + access_token);
        return ('/' + Qs.stringify(otherQueryParams, { addQueryPrefix: true, arrayFormat: 'brackets' }));
      } else {
        var start = 0;
        if (idx == 0) {
          start = 3;
        } else {
          var idx = to.hash.indexOf("#\/");
          var start = 0;
          if (idx == 0) {
            start = 3;
          } else {
            idx = to.hash.indexOf("#");
            if (idx == 0) {
              start = 2;
            }
          }
        }
        if (idx == 0) {
          let queryParams = Qs.parse(to.hash.substring(start));
          return ('/' + Qs.stringify(queryParams, { addQueryPrefix: true, arrayFormat: 'brackets' }));
        } else {
          return true;
        }

      }

    },
    props: (route) => ({
        paramGene:             route.query.gene,
        paramGenes:            route.query.genes,
        paramSpecies:          route.query.species,
        paramBuild:            route.query.build,
        paramBatchSize:        route.query.batchSize,
        paramGeneSource:       route.query.geneSource,
        paramMyGene2:          route.query.mygene2,
        paramLaunchedFromClin: route.query.launchedFromClin,
        paramMode:             route.query.mode,
        paramTour:             route.query.tour,
        paramFileId:           route.query.fileId,
        paramAffectedSibs:     route.query.affectedSibs,
        paramUnaffectedSibs:   route.query.unaffectedSibs,
        paramRelationships:    [route.query.rel0, route.query.rel1, route.query.rel2],
        paramSexes:            [route.query.sex0, route.query.sex1, route.query.sex2],
        paramSamples:          [route.query.sample0, route.query.sample1, route.query.sample2],
        paramNames:            [route.query.name0, route.query.name1, route.query.name2],
        paramBams:             [route.query.bam0, route.query.bam1, route.query.bam2],
        paramBais:             [route.query.bai0, route.query.bai1, route.query.bai2],
        paramVcfs:             [route.query.vcf0, route.query.vcf1, route.query.vcf2],
        paramTbis:             [route.query.tbi0, route.query.tbi1, route.query.tbi2],
        paramAffectedStatuses: [route.query.affectedStatus0, route.query.affectedStatus1, route.query.affectedStatus2],
        paramGeneName:         route.query.geneName,
        paramGeneNames:        route.query.geneNames,
        paramProjectId:        route.query.project_id,
        paramSampleId:         route.query.sample_id,
        paramSampleUuid:       route.query.sample_uuid,
        paramIsPedigree:       route.query.is_pedigree,
        paramSource:           route.query.source,
        paramBackend:          route.query.backend,
        paramAnalysisId:       route.query.analysis_id,
        paramFrameSource:      route.query.frame_source,
        paramGeneSetId:        route.query.gene_set_id,
        paramClientApplicationId : route.query.client_application_id,
        paramVariantSetId:     route.query.variant_set_id,
        paramExperimentId:     route.query.experiment_id



    })
  },
  {
    name: 'home-hub',
    path: '/access_token:rest(.*)*',
    redirect: '/'
  },
  {
    name: 'tutorial',
    path: '/tutorial',
    component: Tutorial
  },
  {
    name: 'use-cases',
    path: '/use-cases',
    component: UseCases,
    props: (route) => ({
        paramTopic:             route.query.topic
    })
  },
  {
    name: 'exhibit',
    path: '/exhibit',
    component: Exhibit
  },
  {
    name: 'exhibit-cases',
    path: '/exhibit-cases',
    component: ExhibitCases
  },
  {
    name: 'exhibit-case-complete',
    path: '/exhibit-case-complete',
    component: ExhibitCaseComplete
  },
  {
    name: 'exhibit-cases-complete',
    path: '/exhibit-cases-complete',
    component: ExhibitCasesComplete
  }
]


const vuetify = createVuetify({
  icons: {
    // index.html loads the Material Icons font; templates use ligatures such as <v-icon>close</v-icon>
    defaultSet: 'md',
    aliases,
    sets: { md },
  },
  theme: {
    defaultTheme: 'light',
  },
})

// Vue 3 removed template filters; this replaces Vue.filter('to-firstCharacterUppercase').
function toFirstCharacterUppercase(value) {
  if (!value) return '';
  value = value.toString();
  return value.charAt(0).toUpperCase() + value.slice(1);
}

loadAppConfig()
.then(appConfig => {
  applyAppConfigDefaults(appConfig);
  appConfig.gene.path_prefix = appConfig.gene.path_prefix.replace(/\/?$/, '/');

  const router = createRouter({
    history: createWebHistory(appConfig.gene.path_prefix),
    routes: routes
  })

  const app = createApp(App)

  // define a globals mixin object
  //
  // WARNING: this mixin creates a NEW GlobalApp (and Util) per Vue component.
  // Mutations on this.globalApp in one component are NOT visible to other components.
  // For app-wide state (iobio backend, gnomADExomesIncluded, etc.), use the shared
  // instance on cohortModel.globalApp (created in GeneHome and passed into CohortModel).
  app.mixin({
    data: function() {
      return {
        utility: new Util(),
        globalApp: new GlobalApp()
      };
    },
    created: function(){
      this.utility.globalApp = this.globalApp;
      this.globalApp.utility = this.utility;
    }
  })

  app.config.globalProperties.$appConfig = appConfig;
  app.config.globalProperties.$filters = { toFirstCharacterUppercase };

  // vue-analytics (Universal Analytics, UA-47481907-5) was removed: Google stopped
  // processing Universal Analytics data in July 2023. Keep a no-op $ga so existing
  // event calls are harmless until a GA4 replacement is chosen.
  app.config.globalProperties.$ga = { event: function() {}, page: function() {} };

  app.use(router)
  app.use(vuetify)
  app.use(FloatingVue, {
    themes: {
      tooltip: { delay: { show: 200, hide: 0 } }
    }
  })

  window.vm = app.mount('#app')
})
.catch(error => {
  console.error(error);
  const appEl = document.getElementById('app');
  if (appEl) {
    appEl.innerHTML = '<div style="margin: 40px; font-family: sans-serif; color: #900;">Unable to load gene.iobio configuration.</div>';
  }
});
