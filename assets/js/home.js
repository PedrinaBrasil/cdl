(function () {
  "use strict";

  function renderContadores(empresas, beneficios) {
    var valores = {
      parceiros: empresas.length,
      categorias: new Set(empresas.map(function (e) { return e.categoria; })).size,
      beneficios: beneficios.length
    };

    document.querySelectorAll("[data-contador]").forEach(function (el) {
      var chave = el.getAttribute("data-contador");
      CDL.animarContador(el, valores[chave] || 0);
    });
  }

  function renderCategorias(empresas) {
    var container = document.getElementById("homeCats");
    if (!container) return;

    var categorias = Array.from(new Set(empresas.map(function (e) { return e.categoria; })));

    if (categorias.length === 0) {
      container.innerHTML = '<p class="sub">Nenhuma categoria cadastrada ainda.</p>';
      return;
    }

    container.innerHTML = categorias.map(function (categoria) {
      var href = "parceiros.html?cat=" + encodeURIComponent(categoria);
      return '<a class="chip" href="' + href + '">' + CDL.iconeCategoria(categoria) + " " + CDL.escapeHtml(categoria) + "</a>";
    }).join("");
  }

  function renderDestaques(empresas, beneficios) {
    var grid = document.getElementById("homeFeatured");
    if (!grid) return;

    var TOTAL_DESTAQUES = 3;
    var destaques = empresas.filter(function (e) { return e.destaque; });

    // Sempre mostra 3: completa com outras empresas se houver menos de 3 marcadas,
    // e corta no 3º se houver mais.
    if (destaques.length < TOTAL_DESTAQUES) {
      var restantes = empresas.filter(function (e) { return !e.destaque; });
      destaques = destaques.concat(restantes).slice(0, TOTAL_DESTAQUES);
    } else {
      destaques = destaques.slice(0, TOTAL_DESTAQUES);
    }

    if (destaques.length === 0) {
      grid.innerHTML = '<p class="sub">Nenhum parceiro cadastrado ainda.</p>';
      return;
    }

    grid.innerHTML = destaques.map(function (empresa) {
      return CDL.cartaoHTML(empresa, CDL.beneficioDestaque(CDL.beneficiosDe(beneficios, empresa.id)));
    }).join("");
  }

  CDL.carregarDados()
    .then(function (dados) {
      renderContadores(dados.empresas, dados.beneficios);
      renderCategorias(dados.empresas);
      renderDestaques(dados.empresas, dados.beneficios);
    })
    .catch(function (erro) {
      console.error("Não foi possível carregar os dados de empresas/benefícios:", erro);
      var grid = document.getElementById("homeFeatured");
      if (grid) grid.innerHTML = '<p class="sub">Não foi possível carregar os parceiros agora.</p>';
    });
})();
