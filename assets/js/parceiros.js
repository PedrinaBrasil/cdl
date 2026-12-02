(function () {
  "use strict";

  var params = new URLSearchParams(window.location.search);
  var categoriaInicial = params.get("cat");
  var segmentoParam = params.get("seg");
  var segmentoInicial = ["all", "empresa", "equipe"].indexOf(segmentoParam) !== -1 ? segmentoParam : "all";

  CDL.iniciarCatalogo({
    elementos: {
      busca: "qPartners",
      chips: "chipsPartners",
      segmentado: "audSeg",
      grid: "gridPartners",
      info: "infoPartners"
    },
    tiposPermitidos: null,
    categoriaInicial: categoriaInicial,
    segmentoInicial: segmentoInicial
  });
})();
