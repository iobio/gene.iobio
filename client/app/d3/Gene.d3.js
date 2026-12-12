// TODO ADD PROJECT INFO
// consumes data in following format
// var data = [ {name: 'somename',
//              features : [{start:someInt, end:someInt, feature_type:utr, strand:'+'},
//                          {start:someInt, end:someInt, feature_type:cds}, ...]
//            }, ... ]
//

import { d3rebind, brushCompat, symbolTypeFromV3Name } from './d3Compat.js';

export default function geneD3() {
  // defaults

  // dispatch events
  var dispatch = d3.dispatch("d3brush", "d3selected", "d3featuretooltip", "d3featureglyphtooltip");

  var container = null;

  var selectedTranscript = null;

  var geneD3_showBrush = false;
  var geneD3_showLabel = false;
  var geneD3_showXAxis = true;
  var geneD3_modelName = null;
  var geneD3_relationship = null;




  // dimensions
  var margin = {top: 30, right: 0, bottom: 20, left: 110};
  var geneD3_width = 800,
      geneD3_height = 400;

  // scales
  var x = d3.scaleLinear(),
      y = d3.scaleLinear();
  // axis
  var xAxis = d3.axisTop(x)
    .tickFormat(tickFormatter);
  // variables
  var geneD3_trackHeight = 20,
      borderRadius = 1,
      minFtWidth = 0.5;
  var transcriptClass = function(d,i) {
    return 'transcript';
  }
  var geneD3_utrHeight = undefined,
      geneD3_cdsHeight = undefined,
      geneD3_arrowHeight = undefined,
      geneD3_regionStart = undefined,
      geneD3_regionEnd = undefined,
      geneD3_widthPercent = undefined,
      geneD3_heightPercent = undefined;

  //  options
  var defaults = {};

  var featureClass = function(d,i) {
    return d.feature_type.toLowerCase();
  }

  var featureGlyph = function(d,i) {
  };

  var featureGlyphHeight = +0;


  function chart(selection, options) {
    // merge options and defaults
    options = $.extend(defaults,options);
    // set variables if not user set
    geneD3_cdsHeight = geneD3_cdsHeight || geneD3_trackHeight;
    geneD3_utrHeight = geneD3_utrHeight || geneD3_cdsHeight / 2;
    geneD3_arrowHeight = geneD3_arrowHeight || geneD3_trackHeight / 2;

    selection.each(function(data) {

      let dataNew = [];
      let uniqueIds = [];
      for (let i = 0; i < data.length; i++) {
        if (!uniqueIds.includes(data[i].transcript_id)) {
          uniqueIds.push(data[i].transcript_id);
          dataNew.push(data[i]);
        }
      }
      data = dataNew;

      // calculate height
       var padding = data.length > 1 ? geneD3_trackHeight/2 : 0;
       geneD3_height = data.length * (geneD3_trackHeight + padding);

       // determine inner height (w/o margins)
       var innerHeight = geneD3_height - margin.top - margin.bottom;

       // set svg element
       container = d3.select(this).classed('ibo-gene', true);

      // Update the x-scale.
      if (geneD3_regionStart && geneD3_regionEnd) {
        x.domain([geneD3_regionStart, geneD3_regionEnd]);
      } else {
        x.domain([ d3.min(data, function(d) {
                     return d3.min(d.features, function(f) { return parseInt(f.start); })
                   }),
                   d3.max(data, function(d) {
                     return d3.max(d.features, function(f) { return parseInt(f.end); })
                   })
                ]);

      }
      x  .range([0, geneD3_width - margin.left - margin.right]);

      // Update the y-scale.
      y  .domain([0, data.length]);
      y  .range([innerHeight , 0]);


      data.forEach(function(transcript) {
        transcript.features.forEach(function(feature) {
          feature.transcript_type = transcript.transcript_type;
        })
      })


      // Select the svg element, if it exists.
      var svg = container.selectAll("svg").data([0]);

      // d3v7: enter() no longer merges into the update selection, so merge explicitly
      svg = svg.enter()
        .append("svg")
        .attr("width", geneD3_widthPercent ? geneD3_widthPercent : geneD3_width)
        .attr("height", geneD3_heightPercent ? geneD3_heightPercent : geneD3_height+margin.top+margin.bottom)
        .merge(svg);

      // The chart dimensions could change after instantiation, so update viewbox dimensions
      // every time we draw the chart.
      if (geneD3_widthPercent && geneD3_heightPercent) {
        d3.select(this).selectAll("svg")
           .filter(function() {
              return this.parentNode === container.node();
           })
          .attr('viewBox', "0 0 " + parseInt(geneD3_width+margin.left+margin.right) + " " + parseInt(geneD3_height+margin.top+margin.bottom+featureGlyphHeight))
          .attr("preserveAspectRatio", "none");
      }

      container.selectAll("svg")
        .attr("width", geneD3_widthPercent ? geneD3_widthPercent : geneD3_width)
        .attr("height", geneD3_heightPercent ? geneD3_heightPercent : geneD3_height+margin.top+margin.bottom);


      // Otherwise, create the skeletal chart.
      var gEnter = svg.selectAll("g").data([0]).enter().append('g');

      var g = svg.select('g');
      // Update the inner dimensions.
      g.attr("transform", "translate(" + margin.left + "," + parseInt(margin.top+featureGlyphHeight) + ")");


      // Brush
      // d3v7: the v3 brush (svg.brush().x(x)) -> d3.brushX(). The v3 brush drew its own
      // ".resize" groups (which this chart decorates with a line and a triangle);
      // v7 draws rect.handle elements instead, so the ".resize e/w" groups are
      // created and positioned here (see positionResizeHandles).
      var positionResizeHandles = function(sel) {
        container.selectAll("svg").selectAll(".x.brush .resize")
          .style("display", sel == null ? "none" : null)
          .attr("transform", function(d) {
            return sel == null ? null : "translate(" + (d.type == 'e' ? sel[1] : sel[0]) + ",0)";
          });
      }
      var brush = d3.brushX()
        .on("end", function(event) {
            // d3v7: v3's rect.extent is rect.selection in v7 (the "extent" class is also added below)
            var extentRect = d3.select("g.x.brush rect.selection");
            var xExtent = +extentRect.attr("x");

            extentRect.attr("x", xExtent - 1);

            positionResizeHandles(event.selection);
            var brushState = brushCompat(event.selection, x);
            if (brushState.empty()) {
              container.selectAll("svg").selectAll(".x.brush .resize line")
                       .style("visibility", "hidden");
              container.selectAll("svg").selectAll(".x.brush .resize path")
                        .style("visibility", "hidden");
            }

            dispatch.call('d3brush', this, brushState);


        })
        .on("brush", function(event) {
          positionResizeHandles(event.selection);
          container.selectAll("svg").selectAll(".x.brush .resize line")
             .style("visibility", "visible");
          container.selectAll("svg").selectAll(".x.brush .resize path")
             .style("visibility", "visible");
        })

      var axisEnter = svg.selectAll("g.x.axis").data([0]).enter().append('g');
      if (geneD3_showXAxis) {
        axisEnter.attr("class", "x axis")
                 .attr("transform",   "translate(" + margin.left + "," + "0" + ")");
        svg.selectAll("g.x.axis").attr("transform",   "translate(" + margin.left + "," + parseInt(geneD3_height+margin.top+margin.bottom+featureGlyphHeight) + ")");
        // svg.selectAll("g.x.axis").attr("transform",   "translate(" + margin.left + "," + parseInt(geneD3_height+margin.top+margin.bottom+featureGlyphHeight + 10) + ")");

      }

      // Start gene model
      // add elements
      var transcript = g.selectAll('.transcript')
                        .data(data, function(d) { return d.transcript_id; });


      transcript.exit().remove();
      // d3v7: merge entered transcripts into the update selection (v3 did this implicitly)
      transcript = transcript.enter().append('g')
          .attr('class', transcriptClass)
          .attr("id", function(d,i) { return 'transcript_' +  d.transcript_id.split(".").join("_"); })
          .attr('transform', function(d,i) { return "translate(0," + y(i+1) + ")"})
          .merge(transcript);

      transcript.selectAll(".selection-box").remove();
      if (geneD3_showLabel) {
        transcript.selectAll(".selection-box")
          .data(function(d) {
            if (geneD3_regionStart && geneD3_regionEnd) {
              return [[geneD3_regionStart,geneD3_regionEnd]];
            } else {
              return [[d.start, d.end]]

            }
          })
          .enter().append('rect')
            .attr('class', 'selection-box')
            .attr('x', (margin.left * -1) + 2)
            .attr('y', 0)
            .attr('width', margin.left + geneD3_width)
            .attr('height', geneD3_trackHeight)
            .on("mouseover", function(event, d) {
              svg.selectAll('.transcript.selected').classed("selected", false);
              d3.select(this.parentNode).classed("selected", true);
            })
            .on("mouseout", function(event, d) {
              d3.select(this.parentNode).classed("selected", false);
            })
            .on("click", function(event, d) {
              selectedTranscript = d3.select(this.parentNode).datum();
              svg.selectAll('.transcript.current').classed("current", false);
              d3.select(this.parentNode).classed("current", true);
              dispatch.call('d3selected', this, selectedTranscript);
            })

      }

      transcript.selectAll(".reference").remove();
      transcript.selectAll('.reference')
        .data(function(d) {
          if (geneD3_regionStart && geneD3_regionEnd) {
            return [[geneD3_regionStart,geneD3_regionEnd]];
          } else {
            return [[d.start, d.end]]

          }
        })
        .enter().append('line')
          .attr('class', 'reference')
          .attr('x1', function(d) { return Math.round(x(d[0]))})
          .attr('x2', function(d) { return Math.round(x(d[1]))})
          .attr('y1', geneD3_trackHeight/2)
          .attr('y2', geneD3_trackHeight/2)
          .style("pointer-events", "none");

      transcript.selectAll(".name,.type").remove();
      if (geneD3_showLabel) {
        transcript.selectAll('.name').data(function(d) { return [[d.start, d.transcript_id]] })
                  .enter().append('text')
                    .attr('class', 'name')
                    .attr('x', function(d) { return margin.left > 5 ?  5 - margin.left : 0 })
                    .attr('y', 0 )
                    .attr('text-anchor', 'top')
                    .attr('alignment-baseline', 'left')
                    .text(function(d) {
                      return d[1];
                    })
                    .style('fill-opacity', 0)
                    .style("pointer-events", "none");


        transcript.selectAll('.type').data(function(d){ return [[d.start, (d.transcript_type && d.transcript_type != 'null' ? d.transcript_type : ''), (d.is_mane_select == 'true' ? ' MANE SELECT' : ''), (d.xref != null  ? "(" + d.xref + ")": ''),  d.sort]] })
                  .enter().append('text')
                    .attr('class', 'type')
                    .attr('x', function(d) { return (geneD3_width - margin.left - margin.right - 5) + 10 })
                    .attr('y', 12 )
                    .attr('text-anchor', 'top')
                    .attr('alignment-baseline', 'left')
                    .style("pointer-events", "none")
                    .text(function(d) {
                      var type =  (d[1] == 'protein_coding' || d[1] == 'mRNA' ? '' : d[1]);
                      return type + ' ' + d[2] + ' ' + d[3];
                    })

      }

      transcript.selectAll(".arrow").remove();
      transcript.selectAll('.arrow').data(centerSpan)
        .enter().append('path')
          .attr('class', 'arrow')
          .attr('d', centerArrow);


      var filterFeature = function(feature) {
          if ( feature.transcript_type == 'protein_coding'
              || feature.transcript_type == 'mRNA'
              || feature.transcript_type == 'transcript'
              || feature.transcript_type == 'primary_transcript') {
            return feature.feature_type.toLowerCase() == 'utr' || feature.feature_type.toLowerCase() == 'cds';
          } else {
            return feature.feature_type.toLowerCase() == 'exon';
          }
      }


      transcript.selectAll('.transcript rect.utr, .transcript rect.cds, .transcript rect.exon').data(function(d) {
        return d['features'].filter( function(d) {
          return filterFeature(d);
        }, function(d) {
          return d.feature_type + "-" + d.seq_id + "-" + d.start + "-" + d.end;
        });
      }).enter().append('rect')
          .attr('class', function(d,i) {
            return featureClass(d,i, geneD3_relationship);
          })
          .attr("modelName", geneD3_modelName)
          .attr('rx', borderRadius)
          .attr('ry', borderRadius)
          .attr('x', function(d) { return Math.round(x(d.start))})
          .attr('width', function(d) { return Math.max(minFtWidth, Math.round(x(d.end) - x(d.start)))})
          .attr('y', function(d) {
            if(d.feature_type.toLowerCase() =='utr') return (geneD3_trackHeight - geneD3_utrHeight)/2;
            else return (geneD3_trackHeight - geneD3_cdsHeight)/2; })
          .attr('height', function(d) {
            if(d.feature_type.toLowerCase() =='utr') return geneD3_utrHeight;
            else return geneD3_cdsHeight; })

          .attr("pointer-events", "all")
          .style("cursor", "pointer")
          .on("mouseover", function(event, d) {
              // show the tooltip
              var featureObject = d3.select(this);
              dispatch.call('d3featuretooltip', this, featureObject, d, false);

              // select the transcript
              svg.selectAll('.transcript.selected').classed("selected", false);
              d3.select(this.parentNode).classed("selected", true);
           })
           .on("mouseout", function(event, d) {
              dispatch.call('d3featuretooltip', this);
              // de-select the transcript
              d3.select(this.parentNode).classed("selected", false);

           })
           .on("click", function(event, d) {
              // select the transcript
              svg.selectAll('.transcript.current').classed("current", false);
              d3.select(this.parentNode).classed("current", true);
              selectedTranscript = d3.select(this.parentNode).datum();
              dispatch.call('d3selected', this, selectedTranscript);


              // show the tooltip
              var featureObject = d3.select(this);
              dispatch.call('d3featuretooltip', this, featureObject, d, true);
           })


      // Add any feature glyphs
      transcript.selectAll(".feature_glyph").remove();
      transcript.selectAll('.transcript rect.utr, .transcript rect.cds, .transcript rect.exon').data(function(d) {
        return d['features'].filter( function(d) {
          return filterFeature(d);
        }, function(d) {
          return d.feature_type + "-" + d.seq_id + "-" + d.start + "-" + d.end;
        });
      })
      .each(function(d,i) {
        var me = this;
        var featureX = Math.round(x(d.start));
        featureGlyph.call(me, d, i, featureX);
      });

      transcript.selectAll(".feature_glyph")
                .on("mouseover", function(event, d) {
                  // show the tooltip
                  var featureObject = d3.select(this);
                  dispatch.call('d3featureglyphtooltip', this, featureObject, d, false);
                })
                .on("mouseout", function(event, d) {
                  if (container.select('.tooltip.locked').empty()) {
                    dispatch.call('d3featureglyphtooltip', this);
                  }
                })
                .on("click", function(event, d) {
                  // show the tooltip
                  var featureObject = d3.select(this);
                  dispatch.call('d3featureglyphtooltip', this, featureObject, d, true);
               })


      // Update class
      transcript.selectAll('.transcript rect.utr, .transcript rect.cds, .transcript rect.exon').data(function(d) {
        return d['features'].filter( function(d) {
          return filterFeature(d);
        }, function(d) {
          return d.feature_type + "-" + d.seq_id + "-" + d.start + "-" + d.end;
        });
      })
      .attr('class', function(d,i) {
            return featureClass(d,i, geneD3_relationship);
      });

      // update
      transcript.transition()
          .duration(700)
          .attr('transform', function(d,i) { return "translate(0," + y(i+1) + ")"});

      transcript.selectAll('.reference').transition()
        .duration(700)
        .attr('x1', function(d) { return x(d[0])})
        .attr('x2', function(d) { return x(d[1])});

      transcript.selectAll('.arrow').transition()
        .duration(700)
        .attr('d', centerArrow);

      transcript.selectAll('.name').transition()
        .duration(700)
        .attr('x', function(d) { return margin.left > 5 ?  5 - margin.left : 0; })
        .attr('y', function(d) { return margin.left > 5 ? geneD3_trackHeight - (geneD3_trackHeight/2) + 2 : -10; })
        .text(function(d) { return d[1]; })
        .style('fill-opacity', 1);

      transcript.selectAll('.utr,.cds,.exon').sort(function(a,b){ return parseInt(a.start) - parseInt(b.start)})
        .transition()
          .duration(700)
          .attr('x', function(d) {
            if(d.feature_type.toLowerCase() =='utr') return Math.round(x(d.start));
            else return Math.round(x(d.start)) + 0.4; //To avoid any overlapping 
          })
          .attr('width', function(d) { return Math.max(minFtWidth, Math.round(x(d.end) - x(d.start)))})
          .attr('y', function(d) {
            if(d.feature_type.toLowerCase() =='utr') return (geneD3_trackHeight - geneD3_utrHeight)/2;
            else return (geneD3_trackHeight - geneD3_cdsHeight)/2; })
          .attr('height', function(d) {
            if(d.feature_type.toLowerCase() =='utr') return geneD3_utrHeight;
            else return geneD3_cdsHeight; });

      // Update the x-axis.
      svg.select(".x.axis").transition()
          .duration(200)
          .call(xAxis);

      if (geneD3_showBrush) {
        var brushHeight = geneD3_height + margin.top + margin.bottom;
        var brushY = (margin.top-1) * -1;
        container.select('svg').selectAll("g.x.brush").remove();
        var theBrush = container.select('svg').selectAll("g.x.brush").data([0]);
        // d3v7: v3 set y/height on the brush rects by hand; v7 takes the brush extent instead
        brush.extent([[x.range()[0], 0], [x.range()[1], brushHeight]]);
        // d3v7: merge so theBrush holds the newly appended brush group (v3 merged implicitly)
        theBrush = theBrush.enter().append("g")
            .attr("class", "x brush")
            .merge(theBrush);
        theBrush.call(brush);
        // d3v7: keep v3's class name on the selection rect so existing CSS (.brush .extent) applies
        theBrush.selectAll("rect.selection").classed("extent", true);
        // d3v7: v7 sets the overlay's cursor as an SVG attribute, which any CSS cursor
        // rule (e.g. an ancestor's) can override; v3 set it as an inline style.
        theBrush.selectAll("rect.overlay").style("cursor", "crosshair");

        // d3v7: v3 created ".resize e" and ".resize w" groups; recreate them for the decorations
        theBrush.selectAll(".resize")
          .data([{type: 'e'}, {type: 'w'}])
          .enter().append("g")
          .attr("class", function(d) { return "resize " + d.type; })
          .style("pointer-events", "none")
          .style("display", "none");

        theBrush.selectAll(".resize")
          .append("line")
          .style("visibility",  "hidden" )
          .attr("y2", brushHeight);
        // d3v7: v3 hid the (already invisible) ".resize.e rect" here; v7 handles are unfilled, so nothing to do
        theBrush.selectAll(".resize")
          .append("path")
          .style("visibility",  "hidden")
          .attr("d", d3.symbol().type(symbolTypeFromV3Name("triangle-up")).size(20))
          .attr("transform", function(d,i) {
            return i ?  "translate(-4," + (brushHeight/2) + ") rotate(-90)" : "translate(4," + (brushHeight/2) + ") rotate(90)";
          });
      }
    });
  }

  // updates the hash with the center of the biggest span between features
  function centerSpan(d) {
    var span = 0;
    var center = 0;
    var sorted = d.features
      .filter(function(f) { var ft = f.feature_type.toLowerCase(); return ft == 'utr' || ft == 'cds'})
      .sort(function(a,b) { return parseInt(a.start) - parseInt(b.start)});

    sorted = sorted.filter(function(f){
      return parseInt(f.start) >= geneD3_regionStart && parseInt(f.end) <= geneD3_regionEnd;
    })
    let positions = [];

    for(let i = 0; i < sorted.length; i++){
      positions.push(parseInt(sorted[i].start));
      positions.push(parseInt(sorted[i].end));
    }
    positions = positions.sort();

    let lm = null;
    let rm = null;

    if(positions.length > 0) {
      lm = positions[0];
      rm = positions.slice(-1)[0];
    }

    let edgeSpan = Math.max(lm - geneD3_regionStart, geneD3_regionEnd -rm);
    let edgeCenter = null;

    if(lm - geneD3_regionStart > geneD3_regionEnd -rm){
      edgeCenter = (lm + geneD3_regionStart)/2
    }
    else{
      edgeCenter = (rm + geneD3_regionEnd)/2;
    }

    if(sorted.length > 1) {
      for (var i = 0; i < sorted.length - 1; i++) {
        let currSpan = parseInt(sorted[i + 1].start) - parseInt(sorted[i].end);
        if (span < currSpan) {
          span = currSpan;
          center = parseInt(sorted[i].end) + span / 2;
        }
      }
      if(edgeSpan > span){
        center = edgeCenter;
      }
    }

    else if(sorted.length === 1){
      let s = parseInt(sorted[0].start);
      let e = parseInt(sorted[0].end);

      if(s - geneD3_regionStart > geneD3_regionEnd - e){
        center = (s + geneD3_regionStart)/2;
      }
      else{
        center = (geneD3_regionEnd + e)/2;
      }
    }
    else if(sorted.length === 0){
      center =  geneD3_regionEnd - ((geneD3_regionEnd - geneD3_regionStart)/2);
    }
    d.center = center;
    return [d];
  }

  // generates the arrow path
  function centerArrow(d) {
    var arrowHead = parseInt(d.strand + '5');
    var pathStr = "M ";
    pathStr += x(d.center) + ' ' + (geneD3_trackHeight - geneD3_arrowHeight)/2;
    pathStr += ' L ' + parseInt(x(d.center)+arrowHead) + ' ' + geneD3_trackHeight/2;
    pathStr += ' L ' + x(d.center) + ' ' + parseInt(geneD3_trackHeight + geneD3_arrowHeight)/2;
    return pathStr;
  }

  function tickFormatter (d,i) {
    if ((d / 1000000) >= 1)
      d = d / 1000000 + "M";
    else if ((d / 1000) >= 1)
      d = d / 1000 + "K";
    return d;
  }

  chart.transcriptClass = function(_) {
    if (!arguments.length) return transcriptClass;
    transcriptClass = _;
    return chart;
  };

  chart.featureClass = function(_) {
    if (!arguments.length) return featureClass;
    featureClass = _;
    return chart;
  };

  chart.featureGlyphHeight = function(_) {
    if (!arguments.length) return featureGlyphHeight;
    featureGlyphHeight = _;
    return chart;
  };

  chart.featureGlyph = function(_) {
    if (!arguments.length) return featureGlyph;
    featureGlyph = _;
    return chart;
  };

  chart.margin = function(_) {
    if (!arguments.length) return margin;
    margin = _;
    return chart;
  };

  chart.width = function(_) {
    if (!arguments.length) return geneD3_width;
    geneD3_width = _;
    return chart;
  };

  chart.height = function(_) {
    if (!arguments.length) return geneD3_height;
    geneD3_height = _;
    return chart;
  };

  chart.widthPercent = function(_) {
    if (!arguments.length) return geneD3_widthPercent;
    geneD3_widthPercent = _;
    return chart;
  };

  chart.heightPercent = function(_) {
    if (!arguments.length) return geneD3_heightPercent;
    geneD3_heightPercent = _;
    return chart;
  };

  chart.x = function(_) {
    if (!arguments.length) return x;
    x = _;
    return chart;
  };

  chart.y = function(_) {
    if (!arguments.length) return y;
    y = _;
    return chart;
  };

  chart.xAxis = function(_) {
    if (!arguments.length) return xAxis;
    xAxis = _;
    return chart;
  };

  chart.trackHeight = function(_) {
    if (!arguments.length) return geneD3_trackHeight;
    geneD3_trackHeight = _;
    return chart;
  };

  chart.utrHeight = function(_) {
    if (!arguments.length) return geneD3_utrHeight;
    geneD3_utrHeight = _;
    return chart;
  };

  chart.cdsHeight = function(_) {
    if (!arguments.length) return geneD3_cdsHeight;
    geneD3_cdsHeight = _;
    return chart;
  };

  chart.arrowHeight = function(_) {
    if (!arguments.length) return geneD3_arrowHeight;
    geneD3_arrowHeight = _;
    return chart;
  };

  chart.showXAxis = function(_) {
    if (!arguments.length) return geneD3_showXAxis;
    geneD3_showXAxis = _;
    return chart;
  };

  chart.regionStart = function(_) {
    if (!arguments.length) return geneD3_regionStart;
    geneD3_regionStart = _;
    return chart;
  };
  chart.regionEnd = function(_) {
    if (!arguments.length) return geneD3_regionEnd;
    geneD3_regionEnd = _;
    return chart;
  };

  chart.showBrush = function(_) {
    if (!arguments.length) return showBrush;
    geneD3_showBrush = _;
    return chart;
  }

  chart.modelName = function(_) {
    if (!arguments.length) return modelName;
    geneD3_modelName = _;
    return chart;
  }
  chart.relationship= function(_) {
    if (!arguments.length) return relationship;
    geneD3_relationship = _;
    return chart;
  }
  chart.selectedTranscript = function(_) {
    if (!arguments.length) return selectedTranscript;
    selectedTranscript = _;
    return chart;
  }

  chart.showLabel = function(_) {
    if (!arguments.length) return geneD3_showLabel;
    geneD3_showLabel = _;
    return chart;
  }


  // This adds the "on" methods to our custom exports
  d3rebind(chart, dispatch, "on");

  return chart;
}
