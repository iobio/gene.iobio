//import BamFile  from '../third-party/bam.js'
//import bin      from '../third-party/bin.js'
//import inflate  from '../third-party/inflate.js'
//import binary   from '../third-party/binary.js'


// extending Thomas Down's original BAM js work


import * as waygateJs from 'waygate-js';


export default class Bam {
   constructor(globalApp, endpoint, bamUri, baiUri, options) {
      this.globalApp = globalApp;
      this.endpoint = endpoint;
      this.bamUri = bamUri;
      this.baiUri = baiUri;
      this.options = options; // *** add options mapper ***

      this.waygateActive = false;
      this.waygateDirTree = null;
      this.waygateTunnelDomain = null;
      this.waygateHandler = null;
      this.waygateListener = null;

      // test if file or url
      if (typeof(this.bamUri) == "object") {
         this.sourceType = "url";
          this.bamFile = null;
          this.baiFile = null;
         this.accessFilesWithURLs();
      } else  {
         this.sourceType = "url";
         this.bamFile = null;
         this.baiFile = null;
      }
      this.promises = [];


      this.ignoreMessages =  [
        /samtools\sError:\s.*:\sstderr\s-\s\[M::test_and_fetch\]\sdownloading\sfile\s.*\sto\slocal\sdirectory/
      ];


      this.errorMessageMap =  {
        "samtools Could not load .bai": {
            regExp: /samtools\sError:\s.*:\sstderr\s-\sCould not load .bai.*/,
            message:  "Unable to load the index (.bai) file, which has to exist in same directory and be given the same name as the .bam with the file extension of .bam.bai."
        },
         "samtools [E::hts_open]": {
            regExp:  /samtools\sError:\s.*:\sstderr\s-\s\[E::hts_open\]\sfail\sto\sopen\sfile/,
            message: "Unable to access the file.  "
         },
         "samtools [E::hts_open_format]": {
            regExp:  /samtools\sError:\s.*:\sstderr\s-\s\[E::hts_open_format\]\sfail\sto\sopen\sfile/,
            message: "Unable to access the file. "
         }
      }

      this.headerStr = null;




      return this;
   }

   clear() {
    this.bamFile = null;
    this.baiFile = null;
    this.bamUri = null;
    this.baiUri = null;
    this.header = null;
    this.headerStr =  null;
    
    // Clean up waygate resources if they exist
    this.clearWaygate();
   }

   isEmpty() {
    return this.bamFile == null && this.bamUri == null;
   }


  checkBamUrl(url, baiUrl, callback) {
    var me = this;

    var cmd = this.endpoint.getBamHeader(url, baiUrl);

    var success = null;
    cmd.on('data', function(data) {
      if (data && data == "GRU_ERROR_SENTINEL") {
        success = false;
        if (callback) {
          callback(success, "Backend unable to read alignment file");
        }
      } else if (data != undefined) {
        success = true;
      }
    });

    cmd.on('end', function() {
      if (success == null) {
        success = true;
      }
      if (callback) {
        callback(success);
      }
    });

    cmd.on('error', function(error) {
      if (me.ignoreErrorMessage(error)) {
        success = true;
        if (callback) {
          callback(success)
        }
      } else {
      if (success == null) {
        success = false;
        me.bamUri = url;
        if (callback) {
          callback(success, me.translateErrorMessage(error));
        }
      }
    }

    });

    cmd.run();

  }



  ignoreErrorMessage(error) {
    var me = this;
    var ignore = false;
    me.ignoreMessages.forEach( function(regExp) {
      if (error.match(regExp)) {
        ignore = true;
      }
    });
    return ignore;

  }

  translateErrorMessage(error) {
    var me = this;
    var message = null;
    for (var key in me.errorMessageMap) {
      var errMsg = me.errorMessageMap[key];
      if (message == null && error.match(errMsg.regExp)) {
        message = errMsg.message;
      }
    }
    return message ? message : error;
  }

  openBamFile(fileSelection, callback) {
    var me = this;


    if (fileSelection.files.length != 2) {
       callback(false, 'must select 2 files, both a .bam and .bam.bai file (or a .cram and .crai file)');
       return;
    }

    if (me.globalApp.utility.endsWith(fileSelection.files[0].name, ".sam") ||
        me.globalApp.utility.endsWith(fileSelection.files[1].name, ".sam")) {
      callback(false, 'You must select a bam file, not a sam file');
      return;
    }

    var bamTokens0    = /([^.]*)\.(bam|cram)$/.exec(fileSelection.files[0].name);
    var bamTokens1    = /([^.]*)\.(bam|cram)$/.exec(fileSelection.files[1].name);

    var baiTokens0    = /([^.]*)\.(bai|bam.bai|crai|cram.crai)?$/.exec(fileSelection.files[0].name);
    var baiTokens1    = /([^.]*)\.(bai|bam.bai|crai|cram.crai)?$/.exec(fileSelection.files[1].name);


    var bamFile = null;
    var baiFile = null;
    var rootBamFile = null;
    var rootBaiFile = null
    if (bamTokens0 && bamTokens0.length > 1 && bamTokens0[bamTokens0.length-1] == 'bam' ) {
      bamFile     = fileSelection.files[0];
      rootBamFile = bamTokens0[1];
      if (baiTokens1 && baiTokens1.length > 1 && (baiTokens1[baiTokens1.length-1] == 'bai' || baiTokens1[baiTokens1.length-1] == 'bam.bai')) {
        baiFile     = fileSelection.files[1];
        rootBaiFile = baiTokens1[1];
      }

    } else if (bamTokens1 && bamTokens1.length > 1 && bamTokens1[bamTokens1.length-1] == 'bam') {
      bamFile     = fileSelection.files[1];
      rootBamFile = bamTokens1[1];
      if (baiTokens0 && baiTokens0.length > 1 && (baiTokens0[baiTokens0.length-1] == 'bai' || baiTokens0[baiTokens0.length-1] == 'bam.bai')) {
        baiFile     = fileSelection.files[0];
        rootBaiFile = baiTokens0[1];
      }
    } else if (bamTokens0 && bamTokens0.length > 1 && bamTokens0[bamTokens0.length-1] == 'cram' ) {
      bamFile     = fileSelection.files[0];
      rootBamFile = bamTokens0[1];
      if (baiTokens1 && baiTokens1.length > 1 && (baiTokens1[baiTokens1.length-1] == 'crai' || baiTokens1[baiTokens1.length-1] == 'cram.crai')) {
        baiFile     = fileSelection.files[1];
        rootBaiFile = baiTokens1[1];
      }

    } else if (bamTokens1 && bamTokens1.length > 1 && bamTokens1[bamTokens1.length-1] == 'cram') {
      bamFile     = fileSelection.files[1];
      rootBamFile = bamTokens1[1];
      if (baiTokens0 && baiTokens0.length > 1 && (baiTokens0[baiTokens0.length-1] == 'crai' || baiTokens0[baiTokens0.length-1] == 'cram.crai')) {
        baiFile     = fileSelection.files[0];
        rootBaiFile = baiTokens0[1];
      }
    }

    if (bamFile == null || baiFile == null) {
      callback(false, 'You must select BOTH  a compressed bam file and an index (.bai) file (or a cram file and an index .crai file)');
      return;
    }


    if (rootBamFile != rootBaiFile) {
      callback(false, 'The index file must have the same base file name (the name before the extension) as the bam/cram file.');
      return;
    }
    me.bamFile   = bamFile;
    me.baiFile   = baiFile;

    me.sourceType = "file";
    me.accessFilesAsURLs(function(result) {
      if (result && result.success) {
        callback(true);
      } else {
        callback(false, result && result.error ? result.error : 'Unable to access local alignment files');
      }
    });
    return;
  }


  fetch( name, start, end, callback, options ) {
    var me = this;
    // handle bam has been created yet
    if(this.bam == undefined) // **** TEST FOR BAD BAM ***
       this.promise(function() { me.fetch( name, start, end, callback, options ); });
    else
       this.bam.fetch( name, start, end, callback, options );
  }

  promise( callback ) {
    this.promises.push( callback );
  }

  provide(bam) {
    this.bam = bam;
    while( this.promises.length != 0 )
       this.promises.shift()();
  }


  // *** bamtools functionality ***
  convert(format, name, start, end, callback, options) {
    // Converts between BAM and a number of other formats
    if (!format || !name || !start || !end)
       return "Error: must supply format, sequenceid, start nucleotide and end nucleotide"

    if (format.toLowerCase() != "sam")
       return "Error: format + " + options.format + " is not supported"
    var me = this;
    this.fetch(name, start, end, function(data,e) {
       if(options && options.noHeader)
          callback(data, e);
       else {
          me.getHeader(function(h) {
             callback(h.toStr + data, e);
          },
         function(error) {

         })
       }
    }, { 'format': format })
   }


  getHeader(callback, errorCallback) {
    var me = this;

    if (me.header) {
       callback(me.header);
    }
    // else if (me.sourceType == 'file') {
    //   console.log('Error: header not set for local bam file');
    //   callback(null);
    // }
    else {

      var cmd = me.endpoint.getBamHeader(me.bamUri, me.baiUri);
      var success = null;
      var rawHeader = "";
      cmd.on('data', function(data) {
        if (data != undefined) {
          rawHeader += data;
        }
      });

      cmd.on('end', function() {
        me.setHeader(rawHeader);
        callback( me.header);
      });

      cmd.on('error', function(error) {
        console.log(error);
        if (errorCallback) {
          errorCallback(error)
        } else {
          callback();
        }
      });

      cmd.run();
    }
  }

  getHeaderSample() {
    if (this.header) {
      return this.header.sample;
    } else {
      return null;
    }
  }



   setHeader(headerStr) {
      this.headerStr = headerStr;
      var header = { sq:[], toStr : headerStr };
      var lines = headerStr.split("\n");
      for ( var i=0; i<lines.length > 0; i++) {
         var fields = lines[i].split("\t");
         if (fields[0] == "@SQ") {
            var fHash = {};
            fields.forEach(function(field) {
              var values = field.split(':');
              fHash[ values[0] ] = values[1]
            })
            header.sq.push({name:fHash["SN"], end:1+parseInt(fHash["LN"])});
            header.species = fHash["SP"];
            header.assembly = fHash["AS"];
            if (!header.sample && fHash["SM"]) {
              header.sample = fHash["SM"]
            }
         } else {
            var fHash = {};
            fields.forEach(function(field) {
              var values = field.split(':');
              fHash[ values[0] ] = values[1]
            })
            if (!header.sample && fHash["SM"]) {
              header.sample = fHash["SM"]
            }
         }
      }
      this.header = header;
   }


  promiseGetAlignmentHeader() {
    let me = this;
    return new Promise(function(resolve, reject) {

      me.getHeader(function(header) {
        if (header) {
          resolve(header)
        } else {
          reject('Unable to get alignment file header.')
        }
      }, function(error) {
        console.log('Fatal error in promiseGetAlignmentFileHeader.')
        console.log(error);
        reject(error);
      })
    })
  }

  promiseTransformRefName(refName) {
    var me = this;
    return new Promise(function(resolve, reject) {
      var found = false;
      me.promiseGetAlignmentHeader().then(function(header) {
        header.sq.forEach(function(seq) {
          if (seq.name == refName || seq.name.split('chr')[1] == refName || seq.name == refName.split('chr')[1]) {
            found = true;
            resolve(seq.name)
          }
        })
        if (!found) {
          resolve(refName)
        }
      })
      .catch(function(error) {
        console.log('Fatal error in transformRefName. Unable to get alignment file header.')
        console.log(error);
        reject(error);
      })
    })

  }

  _getServerCacheKey(service, refName, start, end, miscObject) {
    var me = this;
    var key =  "backend.gene.iobio"
      //+ "-" + cacheHelper.launchTimestamp
      + "-" + me.bamUri ? me.bamUri : (me.bamFile ? me.bamFile.name : "?")
      + "-" + service
      + "-" + refName
      + "-" + start.toString()
      + "-" + end.toString();
    if (miscObject) {
      for (var miscKey in miscObject) {
        key += "-" + miscKey + "=" + miscObject[miscKey];
      }
    }
    return key;
  }

  /*
  *  This method will return coverage as point data.  It takes the reference name along
  *  with the region start and end.  Optionally, the caller can provide an array of
  *  region objects to get the coverage at exact positions.  Also, this method takes an
  *  optional argument of maxPoints that will specify how many data points should be returned
  *  for the region.  If not specified, all data points are returned.  The callback method
  *  will send back to arrays; one for the coverage points, reduced down to the maxPoints, and
  *  the second for coverage of specific positions.  The latter can then be matched to vcf records
  *  , for example, to obtain the coverage for each variant.
  */
  promiseGetCoverageForRegion(refName, regionStart, regionEnd, regions, maxPoints, useServerCache, callback, callbackError) {
    var me = this;

    return new Promise(function(resolve, reject) {
      me.promiseTransformRefName(refName)
      .then(function(trRefName){
        var bamSource = {};
        bamSource.bamUrl = me.bamUri;
        bamSource.baiUrl = me.baiUri;

        var serverCacheKey = me._getServerCacheKey("coverage", trRefName, regionStart, regionEnd, {maxPoints: maxPoints});

        var cmd = me.endpoint.getBamCoverage(bamSource, trRefName, regionStart, regionEnd, regions, maxPoints, useServerCache, serverCacheKey);

        var samData = "";
        cmd.on('data', function(data) {
          if (data == undefined) {
            return;
          }

          samData += data;
        });

        cmd.on('end', function() {

          if (samData != "") {
            var coverage = null;
            var coverageForPoints = [];
            var coverageForRegion = [];
            var lines = samData.split('\n');
            lines.forEach(function(line) {
              if (line.indexOf("#specific_points") == 0) {
                coverage = coverageForPoints;
              } else if (line.indexOf("#reduced_points") == 0 ) {
                coverage = coverageForRegion;
              } else {
                var fields = line.split('\t');
                var pos = -1;
                var depth = -1;
                if (fields[0] != null && fields[0] != '') {
                  var pos   = +fields[0];
                }
                if (fields[1] != null && fields[1] != '') {
                  var depth = +fields[1];
                }
                if (coverage){
                  if (pos > -1  && depth > -1) {
                    coverage.push([pos, depth]);
                  }
                }
              }
            });
          }
          resolve({'coverageForRegion': coverageForRegion,
                   'coverageForPoints': coverageForPoints})
        });

        cmd.on('error', function(error) {
          let msg = "Could not get get coverage from region: " + trRefName + ':' + regionStart + '-' + regionEnd + "Bam index file may be invalid. Make sure that the bam index file is properly formatted and accessible<pre>" + indexUrl + "<\pre>";
          console.log(msg)
          console.log(error);
          reject(msg)
        });

        cmd.run();
      })
      .catch(function(error) {
        reject(msg)
      })
    })


  }



  promiseFreebayesJointCall(geneObject, transcript, bams, isRefSeq, fbArgs, sampleNames, decompose=false) {
    var me = this;

    return new Promise(function(resolve, reject) {
      var refName     = geneObject.chr;
      var regionStart = geneObject.start;
      var regionEnd   = geneObject.end;

      me.promiseTransformRefName(refName)
      .then(function(trRefName){


        //  Once all bam sources have been established
        var index = 0;
        var bamSources = [];
        me._promiseInitializeBamSource(bams, trRefName, regionStart, regionEnd, bamSources, index)
        .then(function() {


          var cmd = me.endpoint.freebayesJointCall(bamSources, trRefName, regionStart, regionEnd, isRefSeq, fbArgs, sampleNames, decompose);

          var variantData = "";
          cmd.on('data', function(data) {
              if (data == undefined) {
                return;
              }

              variantData += data;
          });

          cmd.on('end', function() {
            resolve( { 'variantData': variantData,
                       'refName': trRefName,
                       'geneObject': geneObject,
                       'transcript': transcript })
          });

          cmd.on('error', function(error) {
            let msg = "Could not perform freebayes joint calling for region: " + refName + ':' + regionStart + '-' + regionEnd + ".";
            console.log(msg)
            console.log(error)
            reject(msg)
          });

          cmd.run();
        })
        .catch( function(error) {
          let msg = "Problem inializing bam source. Error: " + error
          console.log(msg)
          console.log(error)
          reject(msg)
        })


      })
      .catch(function(error) {
        reject(msg)
      })


    })


  }

  _promiseInitializeBamSource(bams, refName, regionStart, regionEnd, bamSources, idx) {
    let me = this;
    return new Promise(function(resolve, reject) {

      me._initializeBamSource(bams, refName, regionStart, regionEnd, bamSources, idx,
      function() {
        resolve();
      },
      function(error) {
        reject(error)
      })

    })
  }

  /*
   * Sequentially examine each bam source, either specifying the bamUrl, or creating
   * a blob (for local files)
   */
  _initializeBamSource(bams, refName, regionStart, regionEnd, bamSources, idx, callback, errorCallback) {
    var me  = this;
    if (idx == bams.length) {
      callback();
    } else {
      var bam = bams[idx];
      if (bam.bamUri) {
        bamSources.push({'bamUrl': bam.bamUri, 'baiUrl': bam.baiUri});
        idx++;
        me._initializeBamSource(bams, refName, regionStart, regionEnd, bamSources, idx, callback);
      } else {
        let error = bam.convert('sam', refName, regionStart, regionEnd,
          function(data,e) {
            var bamBlob = new Blob([bam.header.toStr + "\n" + data]);
            bamSources.push({'bamBlob': bamBlob});
            idx++;
            me._initializeBamSource(bams, refName, regionStart, regionEnd, bamSources, idx, callback);
          },
          {noHeader:true}
        );
        if (error && error.length > 0) {
          if (errorCallback) {
            errorCallback(error)
          }
        }
      }
    }
  }




  promiseGetGeneCoverage(geneObject, transcript, bams) {
    var me = this;

    return new Promise(function(resolve, reject) {
      var refName     = geneObject.chr;
      var regionStart = geneObject.start;
      var regionEnd   = geneObject.end;

      // Capture all of the exon regions from the transcript
      var regions = [];
      transcript.features.forEach(function(feature) {
        if (feature.feature_type.toUpperCase() == 'CDS') {
          regions.push({start: feature.start, end: feature.end});
        }
      });

      me.promiseTransformRefName(refName)
      .then(function(trRefName){

        var index = 0;
        var bamSources = [];
        me._initializeBamSource(bams, trRefName, regionStart, regionEnd, bamSources, index, function() {
          var cmd = me.endpoint.getGeneCoverage(bamSources, trRefName, geneObject.gene_name, regionStart, regionEnd, regions);
          var geneCoverageData = "";
          cmd.on('data', function(data) {
              if (data == undefined) {
                return;
              }
              geneCoverageData += data;
          });

          cmd.on('end', function() {
            resolve( {
              'geneCoverage': geneCoverageData,
              'refName': trRefName,
              'geneObject': geneObject,
              'transcript': transcript
            });
          });
          cmd.on('error', function(error) {
            let msg = "Could not get gene coverage for gene <pre>" + geneObject.gene_name + "</pre> from region: <pre>" + refName + ':' + regionStart + '-' + regionEnd + "</pre> Bam index file may be invalid.  Make sure that the bam index file is properly formatted and accessible.";
            reject(msg)
          });
          cmd.run();
        });

      })
      .catch(function(error) {
        reject(error)
      })
    })

  }


  reducePoints(data, factor, xvalue, yvalue) {
    if (!factor || factor <= 1 ) {
      return data;
    }
    var results = [];
    // Create a sliding window of averages
    for (var i = 0; i < data.length; i+= factor) {
      // Slice from i to factor
      var avgWindow = data.slice(i, i + factor);
      var sum = 0;
      avgWindow.forEach(function(point) {
        var y = yvalue(point);
        if (y) { sum += Math.round(y); }
      });
      var average = Math.round(sum / avgWindow.length);
      results.push([xvalue(data[i]), average])
    }
    return results;
  }



  promiseStartWaygate() {
    let me = this;
    return new Promise(function(resolve, reject) {
      if (!me.waygateActive) {
        waygateJs.setServerUri('https://waygate.iobio.io');
        waygateJs.listen({
          tunnelType: 'websocket',
        }).then(function(listener) {
          me.waygateListener = listener;
          me.waygateTunnelDomain = me.waygateListener.getDomain();
          me.waygateDirTree = waygateJs.openDirectory();
          me.waygateHandler = waygateJs.directoryTreeHandler(me.waygateDirTree, {
              headers: {
                'Access-Control-Allow-Origin': '*',
              },
            });
          me.waygateActive = true;

          // Start serving - this runs indefinitely and doesn't return a promise
          waygateJs.serve(me.waygateListener, me.waygateHandler);
          
          // Resolve immediately since serve() runs in the background
          resolve();
  
        }).catch(function(error) {
          reject(error);
        });
      } else {
        resolve();
      }
      
    });
  }


  clearWaygate() {
    let me = this;
    // Close the waygate listener if it exists
    if (me.waygateListener && typeof me.waygateListener.close === 'function') {
      try {
        me.waygateListener.close();
      } catch (error) {
        console.warn('Error closing waygate listener:', error);
      }
    }
    
    // Reset waygate state
    me.waygateActive = false;
    me.waygateListener = null;
    me.waygateDirTree = null;
    me.waygateTunnelDomain = null;
  };

  /**
   * @name accessFilesAsURLs
   * @description
   * access localfiles as URLs. We use waygate to create a websocket tunnel, 
   * allowing the local files to be accessed via a public URL. 
   * When a local file is selected by the user, the file is
   * added to the waygate directory tree, establishing the websocket tunnel.
   * 
   * @param {Callback} callback - Callback function
   * @callback Callback
   * @param {Object} result - Result object
   * @param {boolean} result.success - Whether the operation was successful
   * @param {string} [result.bam] - bam file URL if successful
   * @param {string} [result.bai] - bai file URL if successful
   * @param {string} [result.error] - Error message if operation failed
   */
   accessFilesAsURLs(callback){
    let me = this;
    me.promiseStartWaygate()
    .then(function() {

      me.waygateDirTree.addFiles([me.bamFile, me.baiFile]);

      me.bamUri = `https://${me.waygateTunnelDomain}/${me.bamFile.name}`;
      me.baiUri = `https://${me.waygateTunnelDomain}/${me.baiFile.name}`;
      me.sourceType = "url";
      me.bamFile = null;
      me.baiFile = null;
       
      callback({success: true, bam: me.bamUri, bai: me.baiUri });
    }).catch(function(error) {
      console.log(error);
      callback({success: false, error: error});
    });
  }
}