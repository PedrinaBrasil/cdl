(function (window) {
  "use strict";

  // Dados vêm da API REST do Supabase (tabelas públicas de leitura: empresas, beneficios).
  // A chave abaixo é a "publishable key" (equivalente à anon public) — feita para ficar
  // visível no código do navegador. A segurança vem do Row Level Security + GRANTs
  // configurados no banco (somente SELECT liberado para o papel anon).
  var SUPABASE_URL = "https://luoxtysbesptmkptytfw.supabase.co";
  var SUPABASE_KEY = "sb_publishable_YVDKVO3LS9JPLYXiu83gCA_Tr3utrX-";

  var ICONES_CATEGORIA = {
    "Alimentação": "🛒",
    "Restaurantes": "🍽️",
    "Academias": "🏋️",
    "Saúde e Bem-estar": "🩺",
    "Advocacia": "⚖️",
    "Contabilidade": "📊",
    "Educação": "🎓",
    "Tecnologia": "💻",
    "Vestuário": "👕",
    "Pet Shop": "🐾",
    "Móveis e Decoração": "🛋️",
    "Marketing": "📣"
  };

  var AUDIENCIA = {
    B2B: { texto: "Empresa", classe: "emp" },
    B2C: { texto: "Equipe", classe: "eq" },
    ambos: { texto: "Empresa + equipe", classe: "amb" }
  };

  function iconeCategoria(categoria) {
    return ICONES_CATEGORIA[categoria] || "🏷️";
  }

  function audiencia(tipo) {
    return AUDIENCIA[tipo] || AUDIENCIA.ambos;
  }

  function iniciais(nome) {
    var partes = nome.trim().split(/\s+/).filter(Boolean);
    if (partes.length === 0) return "?";
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
  }

  function pedirSupabase(tabela, filtroExtra) {
    var url = SUPABASE_URL + "/rest/v1/" + tabela + "?select=*&order=id" + (filtroExtra || "");
    return fetch(url, {
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: "Bearer " + SUPABASE_KEY
      }
    }).then(function (r) {
      if (!r.ok) throw new Error("Falha ao carregar " + tabela + " (HTTP " + r.status + ")");
      return r.json();
    });
  }

  function carregarEmpresa(id) {
    return Promise.all([
      pedirSupabase("empresas", "&id=eq." + encodeURIComponent(id)),
      pedirSupabase("beneficios", "&empresa_id=eq." + encodeURIComponent(id))
    ]).then(function (resultados) {
      var beneficios = resultados[1].map(function (b) {
        return Object.assign({}, b, { empresaId: b.empresa_id });
      });
      return { empresa: resultados[0][0] || null, beneficios: beneficios };
    });
  }

  function carregarDados() {
    return Promise.all([
      pedirSupabase("empresas"),
      pedirSupabase("beneficios")
    ]).then(function (resultados) {
      var beneficios = resultados[1].map(function (b) {
        return Object.assign({}, b, { empresaId: b.empresa_id });
      });
      return { empresas: resultados[0], beneficios: beneficios };
    });
  }

  function beneficiosDe(beneficios, empresaId) {
    return beneficios.filter(function (b) { return b.empresaId === empresaId; });
  }

  function beneficioDestaque(listaBeneficios) {
    if (!listaBeneficios || listaBeneficios.length === 0) return null;
    return listaBeneficios.find(function (b) { return b.destaque; }) || listaBeneficios[0];
  }

  function logoHTML(empresa) {
    if (empresa.foto) {
      return '<img src="' + escapeHtml(empresa.foto) + '" alt="' + escapeHtml(empresa.nome) +
        '" loading="lazy" onerror="this.outerHTML=\'<div class=&quot;logo-mono&quot; style=&quot;background:' +
        escapeHtml(empresa.cor || "#0A4DA2") + '&quot;>' + escapeHtml(iniciais(empresa.nome)) + "</div>'\">";
    }
    return '<div class="logo-mono" style="background:' + escapeHtml(empresa.cor || "#0A4DA2") + '">' +
      escapeHtml(iniciais(empresa.nome)) + "</div>";
  }

  function cartaoHTML(empresa, beneficio) {
    var aud = audiencia(beneficio ? beneficio.tipo : "ambos");
    var titulo = beneficio ? beneficio.titulo : "Benefício a definir";
    var href = "empresa.html?id=" + encodeURIComponent(empresa.id);

    return (
      '<a class="card" href="' + href + '" data-cat="' + escapeHtml(empresa.categoria) + '" data-tipo="' + (beneficio ? beneficio.tipo : "") + '">' +
        '<div class="card-logo">' +
          logoHTML(empresa) +
          '<span class="tag-aud ' + aud.classe + '">' + aud.texto + "</span>" +
        "</div>" +
        '<div class="card-body">' +
          '<span class="card-cat">' + iconeCategoria(empresa.categoria) + " " + escapeHtml(empresa.categoria) + "</span>" +
          '<span class="card-name">' + escapeHtml(empresa.nome) + "</span>" +
          '<span class="card-benefit">' + escapeHtml(titulo) + "</span>" +
        "</div>" +
      "</a>"
    );
  }

  function escapeHtml(valor) {
    var div = document.createElement("div");
    div.textContent = valor == null ? "" : String(valor);
    return div.innerHTML;
  }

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

  function normalizar(texto) {
    return String(texto || "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase();
  }

  function tipoCombinaComSegmento(tipo, segmento) {
    if (segmento === "all") return true;
    if (segmento === "empresa") return tipo === "B2B" || tipo === "ambos";
    if (segmento === "equipe") return tipo === "B2C" || tipo === "ambos";
    return true;
  }

  // Monta um catálogo filtrável (busca + categoria + segmento de público).
  // Uma empresa pode ter vários benefícios; o card mostra o benefício marcado
  // como destaque (ou o primeiro, se nenhum estiver marcado).
  // config: {
  //   elementos: { busca, chips, segmentado, grid, info },
  //   categoriaInicial: categoria pré-selecionada (ex.: vinda da URL) ou null,
  //   segmentoInicial: "all" | "empresa" | "equipe" (ex.: vindo da URL)
  // }
  function iniciarCatalogo(config) {
    var els = config.elementos;
    var buscaEl = els.busca ? document.getElementById(els.busca) : null;
    var chipsEl = els.chips ? document.getElementById(els.chips) : null;
    var segEl = els.segmentado ? document.getElementById(els.segmentado) : null;
    var gridEl = document.getElementById(els.grid);
    var infoEl = els.info ? document.getElementById(els.info) : null;

    var estado = {
      q: "",
      categoria: config.categoriaInicial || "all",
      segmento: config.segmentoInicial || "all"
    };

    if (segEl && estado.segmento !== "all") {
      segEl.querySelectorAll("[data-seg]").forEach(function (b) {
        b.classList.toggle("on", b.dataset.seg === estado.segmento);
      });
    }

    carregarDados()
      .then(function (dados) {
        function itensBase() {
          return dados.empresas
            .map(function (empresa) {
              var todos = beneficiosDe(dados.beneficios, empresa.id);
              var combinaveis = todos.filter(function (b) { return tipoCombinaComSegmento(b.tipo, estado.segmento); });
              return { empresa: empresa, beneficios: combinaveis };
            })
            .filter(function (item) { return item.beneficios.length > 0; });
        }

        function itensFiltrados() {
          var base = itensBase();
          var termo = normalizar(estado.q).trim();

          return base.filter(function (item) {
            if (estado.categoria !== "all" && item.empresa.categoria !== estado.categoria) return false;
            if (!termo) return true;
            var textoBeneficios = item.beneficios.map(function (b) { return b.titulo + " " + b.descricao; }).join(" ");
            var alvo = normalizar(item.empresa.nome + " " + item.empresa.categoria + " " + textoBeneficios);
            return termo.split(/\s+/).every(function (palavra) { return alvo.indexOf(palavra) !== -1; });
          }).sort(function (a, b) { return a.empresa.nome.localeCompare(b.empresa.nome, "pt-BR"); });
        }

        function desenharChips() {
          if (!chipsEl) return;
          var disponiveis = Array.from(new Set(itensBase().map(function (item) { return item.empresa.categoria; })));

          var html = '<button class="chip' + (estado.categoria === "all" ? " on" : "") + '" data-cat="all">Todas</button>';
          html += disponiveis.map(function (categoria) {
            var ativo = estado.categoria === categoria ? " on" : "";
            return '<button class="chip' + ativo + '" data-cat="' + escapeHtml(categoria) + '">' +
              iconeCategoria(categoria) + " " + escapeHtml(categoria) + "</button>";
          }).join("");

          chipsEl.innerHTML = html;
        }

        function desenhar() {
          desenharChips();

          var lista = itensFiltrados();

          if (gridEl) {
            gridEl.innerHTML = lista.length
              ? lista.map(function (item) { return cartaoHTML(item.empresa, beneficioDestaque(item.beneficios)); }).join("")
              : '<div class="empty">Nenhum parceiro encontrado.<br>Tente outra palavra ou categoria.</div>';
          }

          if (infoEl) {
            var rotuloCategoria = estado.categoria !== "all" ? " em " + estado.categoria : "";
            var rotuloBusca = estado.q ? ' para "' + estado.q + '"' : "";
            infoEl.textContent = lista.length + (lista.length === 1 ? " parceiro" : " parceiros") + rotuloCategoria + rotuloBusca;
          }
        }

        if (buscaEl) {
          buscaEl.addEventListener("input", function () {
            estado.q = buscaEl.value;
            desenhar();
          });
        }

        if (chipsEl) {
          chipsEl.addEventListener("click", function (evento) {
            var botao = evento.target.closest("[data-cat]");
            if (!botao) return;
            estado.categoria = botao.dataset.cat;
            desenhar();
          });
        }

        if (segEl) {
          segEl.addEventListener("click", function (evento) {
            var botao = evento.target.closest("[data-seg]");
            if (!botao) return;
            estado.segmento = botao.dataset.seg;
            segEl.querySelectorAll("[data-seg]").forEach(function (b) {
              b.classList.toggle("on", b === botao);
            });
            desenhar();
          });
        }

        desenhar();
      })
      .catch(function (erro) {
        console.error("Não foi possível carregar os dados de empresas/benefícios:", erro);
        if (gridEl) gridEl.innerHTML = '<div class="empty">Não foi possível carregar os parceiros agora.</div>';
      });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var anoEl = document.getElementById("ano-atual");
    if (anoEl) anoEl.textContent = new Date().getFullYear();
  });

  window.CDL = {
    iconeCategoria: iconeCategoria,
    audiencia: audiencia,
    iniciais: iniciais,
    carregarDados: carregarDados,
    carregarEmpresa: carregarEmpresa,
    beneficiosDe: beneficiosDe,
    beneficioDestaque: beneficioDestaque,
    cartaoHTML: cartaoHTML,
    logoHTML: logoHTML,
    escapeHtml: escapeHtml,
    animarContador: animarContador,
    iniciarCatalogo: iniciarCatalogo
  };
})(window);
