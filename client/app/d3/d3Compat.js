// d3v7: small replacements for d3 v3 APIs that were removed in d3 v4+.
//
// Note: the chart code uses the global `d3` (set in routes.js). Functions below
// only touch the global at call time; the one module-load-time call imports
// from 'd3' explicitly because this module is evaluated before routes.js runs.
import { formatDefaultLocale } from 'd3';

// d3v7: d3-format v2+ prints negative numbers with the Unicode minus sign (U+2212).
// d3 v3 used the ASCII hyphen-minus; keep that so formatted numbers (axis ticks,
// exported values, text that may be parsed back) are unchanged.
formatDefaultLocale({
  decimal: ".",
  thousands: ",",
  grouping: [3],
  currency: ["$", ""],
  minus: "-"
});

// Replacement for v3's rebind(target, source, ...methods).
// Copies the named methods from source onto target so that getter/setter
// chaining (e.g. chart.on('click', fn)) still returns target instead of source.
export function d3rebind(target, source, ...methods) {
  methods.forEach(function(method) {
    target[method] = function() {
      var value = source[method].apply(source, arguments);
      return value === source ? target : value;
    };
  });
  return target;
}


// d3v7: d3 v3 brushes exposed brush.empty() and brush.extent() (in the x scale's
// domain units). d3v7 brushes only report the pixel selection on the event, so
// listeners of the charts' "d3brush" events receive this v3-like object instead.
export function brushCompat(selection, xScale) {
  return {
    selection: selection,
    empty: function() {
      return selection == null || selection[0] === selection[1];
    },
    extent: function() {
      var s = selection == null ? [xScale.range()[0], xScale.range()[0]] : selection;
      return s.map(function(px) { return xScale.invert(px); });
    }
  };
}

// d3v7: the v3 svg symbol's .type('name') took a string; d3.symbol().type() takes a
// symbol type object. Map the v3 names. v3 fell back to a circle for an unknown
// name, so do the same. ('triangle-down' has no v7 equivalent; the closest,
// d3.symbolTriangle, points up -- not used by this app.)
export function symbolTypeFromV3Name(name) {
  var types = {
    'circle':        d3.symbolCircle,
    'cross':         d3.symbolCross,
    'diamond':       d3.symbolDiamond,
    'square':        d3.symbolSquare,
    'triangle-up':   d3.symbolTriangle,
    'triangle-down': d3.symbolTriangle
  };
  return types[name] || d3.symbolCircle;
}
