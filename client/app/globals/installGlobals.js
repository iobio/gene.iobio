// Libraries that the app (and the classic scripts in index.html) use as
// globals. This module is imported first in routes.js: ES imports are
// hoisted, so assignments written in routes.js itself would run after every
// other module had already been evaluated.
import jQuery     from 'jquery'
import * as d3    from 'd3'
import _          from 'lodash'

window.jQuery = jQuery
window.$ = jQuery

// jQuery 4 removed $.isNumeric, which the models still call in many places.
// Restore it with the jQuery 3 semantics until those calls are replaced.
if (typeof jQuery.isNumeric !== 'function') {
  jQuery.isNumeric = function(obj) {
    const type = typeof obj
    return (type === 'number' || type === 'string') && !isNaN(obj - parseFloat(obj))
  }
}

// d3 v3 used to put itself on window when bundled; the chart modules in
// client/app/d3 and several models still reference the global `d3`.
window.d3 = d3

// lodash used to set window._ itself (its AMD branch ran under webpack);
// several components and models rely on the global `_`.
window._ = _
