export default function stackedAreaChartD3() {

  var defaults = {};

  var container = null;

  var categories = null;

  var margin = {top: 30, right: 20, bottom: 20, left: 50},
      width = 200,
      height = 100;

  var formatXTick = null;

  var xAxisLabel = null;
  var yAxisLabel = null;

  var xValue      = null;

  var showXAxis = true;
  var showYAxis = true;

  var xTickCount = null;
  var yTickCount = null;

  var widthPercent = null;
  var heightPercent = null;

  function chart(selection, options) {

    options = $.extend(defaults,options);
    var innerHeight = height - margin.top - margin.bottom;
    var innerWidth = width - margin.left - margin.right;


    selection.each(function(data) {

      container = d3.select(this);

      // Select the svg element, if it exists.
      var svg = container.selectAll("svg").data([0]);

      // d3v7: enter() no longer merges into the update selection, so merge explicitly
      var svgEnter = svg.enter()
        .append("svg")
        .attr("width", widthPercent)
        .attr("height", heightPercent)
        .attr('viewBox', "0 0 " + parseInt(width+margin.left+margin.right) + " " + parseInt(height+margin.top+margin.bottom))
        .attr("preserveAspectRatio", "none");
      svgEnter.append("g")
        .attr("class", "group")
        .attr("transform", "translate(" + margin.left + "," + margin.top + ")");
      svg = svgEnter.merge(svg);

      var g = svg.select("g.group");

      // The chart dimensions could change after instantiation, so update viewbox dimensions
      // every time we draw the chart.
      d3.select(this).selectAll("svg")
        .filter(function() {
            return this.parentNode === container.node();
        })
        .attr('viewBox', "0 0 " + parseInt(width+margin.left+margin.right) + " " + parseInt(height+margin.top+margin.bottom));


      var tooltip = container.selectAll(".tooltip").data([0])
          .enter().append('div')
          .attr("class", "tooltip")
          .style("pointer-events", "none")
          .style("opacity", 0);


      var x = d3.scaleBand()
          .range([0, innerWidth])
          .padding(0);


      var y = d3.scaleLinear()
          .rangeRound([innerHeight, 0]);


      var xAxis = d3.axisTop(x);
      if (xTickCount == 0 ) {
        xAxis.tickValues([]);
      } else if (xTickCount > 1 ) {
        xAxis.ticks(xTickCount);
      }

      var yAxis = d3.axisRight(y);
      if (yTickCount) {
          yAxis.ticks(yTickCount)
      }


      var area = d3.area()
          .curve(d3.curveMonotoneX)
          .x(function(d)  { return x(d.x); })
          .y0(function(d) { return y(d.y0); })
          .y1(function(d) { return y(d.y0 + d.y); });


      // d3v7: the v3 layout stack is gone. d3.stack() returns one series of [y0, y1]
      // pairs per key, so convert back to the v3 shape used below:
      // [{name, values: [{x, y, y0}, ...]}, ...]
      var stack = d3.stack()
          .keys(categories)
          .value(function(d, category) { return +d[category]; });

      var stacks = stack(data).map(function(series, idx) {
        return {
          name: categories[idx],
          values: series.map(function(p) {
            return {x: xValue(p.data), y: p[1] - p[0], y0: p[0]};
          })
        };
      });

      // Determine the max value across all categories
      var categoryMap = {};
      categories.forEach(function(cat) {
        categoryMap[cat] = true;
      })
      var maxY = d3.max(data, function(d) {
        var vals = Object.keys(d).map(function(key){
          return categoryMap.hasOwnProperty(key) ? d[key] : 0
        });
        return d3.sum(vals);
      });



      x.domain(data.map(function(d) { return xValue(d) }));
      y.domain([0, maxY]);



      g.selectAll(".layer").remove();
      var layer = g.selectAll(".layer").data(stacks);
      // d3v7: merge entered layers into the update selection (v3 did this implicitly)
      layer = layer.enter().append("g")
                   .attr("class", function(d, i) { return "layer " + categories[i] })
                   .attr("transform", function(d,i) {
                      if (options.transition && options.transition.pushUp) {
                        return "translate(0," + innerHeight + ")";
                      } else if(options.transition && options.transition.pushRight) {
                        return "translate(" + (innerWidth * -1) + ",0)";
                      }else {
                        return "translate(0,0)";
                      }
                    })
                   .merge(layer);

      layer.append("path")
           .attr("class", function(d, i) { return "stacked-area stacked-element " + categories[i] })
           .attr("d", function(d) {
             return area(d.values);
           });



      if (options.transition) {
        layer.transition()
          .duration(700)
          .attr('transform', 'translate(0,0)');
      }



      svg.selectAll(".axis").remove();
      if (showXAxis) {
        svg.append("g")
            .attr("class", "axis axis--x")
            .attr("transform", "translate(" + margin.left + "," + (innerHeight + margin.top) + ")")
            .call(xAxis);

      }

      if (showYAxis) {
        svg.append("g")
            .attr("class", "axis axis--y")
            .attr("transform", "translate(0," + margin.top + ")")
            .call(yAxis);

        d3.selectAll('g.axis--y .tick')
           .filter(function(d, i) {
              return i == 0;
           })
           .remove();
      }




    });
  };

  chart.categories = function(_) {
    if (!arguments.length) return categories;
    categories = _;
    return chart;
  };
  chart.margin = function(_) {
    if (!arguments.length) return margin;
    margin = _;
    return chart;
  };

  chart.width = function(_) {
    if (!arguments.length) return width;
    width = _;
    return chart;
  };

  chart.height = function(_) {
    if (!arguments.length) return height;
    height = _;
    return chart;
  };

  chart.xValue = function(_) {
    if (!arguments.length) return xValue;
    xValue = _;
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

  chart.yAxis = function(_) {
    if (!arguments.length) return yAxis;
    yAxis = _;
    return chart;
  };

  chart.xTickCount = function(_) {
    if (!arguments.length) return xTickCount;
    xTickCount = _;
    return chart;
  }

  chart.yTickCount = function(_) {
    if (!arguments.length) return yTickCount;
    yTickCount = _;
    return chart;
  }

  chart.formatXTick = function(_) {
    if (!arguments.length) return formatXTick;
    formatXTick = _;
    return chart;
  }

  chart.xAxisLabel = function(_) {
    if (!arguments.length) return xAxisLabel;
    xAxisLabel = _;
    return chart;
  }

  chart.yAxisLabel = function(_) {
    if (!arguments.length) return yAxisLabel;
    yAxisLabel = _;
    return chart;
  }

  chart.showXAxis = function(_) {
    if (!arguments.length) return showXAxis;
    showXAxis = _;
    return chart;
  };

  chart.showYAxis = function(_) {
    if (!arguments.length) return showYAxis;
    showYAxis = _;
    return chart;
  };


  chart.widthPercent = function(_) {
    if (!arguments.length) return widthPercent;
    widthPercent = _;
    return chart;
  };

  chart.heightPercent = function(_) {
    if (!arguments.length) return heightPercent;
    heightPercent = _;
    return chart;
  };

  chart.tooltipText = function(_) {
    if (!arguments.length) return tooltipText;
    tooltipText = _;
    return chart;
  };


  return chart;
}