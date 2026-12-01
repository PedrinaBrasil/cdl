(function () {
  "use strict";

  var params = new URLSearchParams(window.location.search);
  var categoriaInicial = params.get("cat");

  CDL.iniciarCatalogo({
    elementos: {
      busca: "qPartners",
      chips: "chipsPartners",
      segmentado: "audSeg",
      grid: "gridPartners",
      info: "infoPartners"
    },
    tiposPermitidos: null,
    categoriaInicial: categoriaInicial
  });
})();
