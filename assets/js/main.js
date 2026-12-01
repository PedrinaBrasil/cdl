(function () {
  "use strict";

  var yearEl = document.getElementById("ano-atual");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  function animarContador(el, valorFinal) {
    var duracao = 800;
    var inicio = null;

    function passo(timestamp) {
      if (inicio === null) inicio = timestamp;
      var progresso = Math.min((timestamp - inicio) / duracao, 1);
      el.textContent = Math.round(progresso * valorFinal);
      if (progresso < 1) requestAnimationFrame(passo);
    }

    requestAnimationFrame(passo);
  }

  function renderCategorias(empresas) {
    var lista = document.getElementById("lista-categorias");
    if (!lista) return;

    var categorias = Array.from(new Set(empresas.map(function (e) { return e.categoria; })));
    lista.innerHTML = "";

    if (categorias.length === 0) {
      lista.innerHTML = '<li class="placeholder">Nenhuma categoria cadastrada ainda.</li>';
      return;
    }

    categorias.forEach(function (categoria) {
      var item = document.createElement("li");
      item.textContent = categoria;
      lista.appendChild(item);
    });
  }

  function renderDestaques(empresas, beneficios) {
    var grid = document.getElementById("grid-destaques");
    if (!grid) return;

    var destaques = empresas.filter(function (e) { return e.destaque; });
    grid.innerHTML = "";

    if (destaques.length === 0) {
      grid.innerHTML = '<p class="placeholder">Nenhum parceiro em destaque cadastrado ainda.</p>';
      return;
    }

    destaques.forEach(function (empresa) {
      var beneficio = beneficios.find(function (b) { return b.empresaId === empresa.id; });

      var card = document.createElement("article");
      card.className = "card";

      var categoriaEl = document.createElement("span");
      categoriaEl.className = "card-categoria";
      categoriaEl.textContent = empresa.categoria;
      card.appendChild(categoriaEl);

      var nomeEl = document.createElement("h3");
      nomeEl.textContent = empresa.nome;
      card.appendChild(nomeEl);

      var descricaoEl = document.createElement("p");
      descricaoEl.textContent = beneficio ? beneficio.titulo : "Benefício a definir.";
      card.appendChild(descricaoEl);

      grid.appendChild(card);
    });
  }

  function renderContadores(empresas, beneficios) {
    var totalParceiros = empresas.length;
    var totalCategorias = new Set(empresas.map(function (e) { return e.categoria; })).size;
    var totalBeneficios = beneficios.length;

    var valores = {
      parceiros: totalParceiros,
      categorias: totalCategorias,
      beneficios: totalBeneficios
    };

    document.querySelectorAll("[data-contador]").forEach(function (el) {
      var chave = el.getAttribute("data-contador");
      animarContador(el, valores[chave] || 0);
    });
  }

  function carregarDados() {
    Promise.all([
      fetch("data/empresas.json").then(function (r) { return r.json(); }),
      fetch("data/beneficios.json").then(function (r) { return r.json(); })
    ])
      .then(function (resultados) {
        var empresas = resultados[0];
        var beneficios = resultados[1];

        renderContadores(empresas, beneficios);
        renderCategorias(empresas);
        renderDestaques(empresas, beneficios);
      })
      .catch(function (erro) {
        console.error("Não foi possível carregar os dados de empresas/benefícios:", erro);

        var grid = document.getElementById("grid-destaques");
        if (grid) grid.innerHTML = '<p class="placeholder">Não foi possível carregar os parceiros agora.</p>';

        var lista = document.getElementById("lista-categorias");
        if (lista) lista.innerHTML = '<li class="placeholder">Não foi possível carregar as categorias agora.</li>';
      });
  }

  carregarDados();
})();
