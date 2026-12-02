(function () {
  "use strict";

  var params = new URLSearchParams(window.location.search);
  var id = params.get("id");

  var elCarregando = document.getElementById("empresaCarregando");
  var elConteudo = document.getElementById("empresaConteudo");
  var elNaoEncontrada = document.getElementById("empresaNaoEncontrada");

  function mostrarNaoEncontrada() {
    elCarregando.classList.add("hidden");
    elNaoEncontrada.classList.remove("hidden");
  }

  if (!id) {
    mostrarNaoEncontrada();
    return;
  }

  function itemBeneficioHTML(beneficio) {
    var aud = CDL.audiencia(beneficio.tipo);
    return (
      '<div class="beneficio-item">' +
        '<div class="beneficio-item-texto">' +
          "<strong>" + CDL.escapeHtml(beneficio.titulo) + "</strong>" +
          (beneficio.descricao ? "<span>" + CDL.escapeHtml(beneficio.descricao) + "</span>" : "") +
        "</div>" +
        '<span class="tag-aud ' + aud.classe + '">' + aud.texto + "</span>" +
      "</div>"
    );
  }

  CDL.carregarEmpresa(id)
    .then(function (dados) {
      var empresa = dados.empresa;
      if (!empresa) {
        mostrarNaoEncontrada();
        return;
      }

      document.title = empresa.nome + " — Clube de Benefícios CDL Natal";

      document.getElementById("empresaLogo").innerHTML = CDL.logoHTML(empresa);
      document.getElementById("empresaCategoria").textContent = CDL.iconeCategoria(empresa.categoria) + " " + empresa.categoria;
      document.getElementById("empresaNome").textContent = empresa.nome;

      // Apresentação continua oculta quando não houver dado; os demais campos
      // mostram "Em breve" em vez de sumir, para não deixar buracos no grid.
      var EM_BREVE = '<span class="em-breve">Em breve</span>';

      if (empresa.apresentacao) {
        var elApresentacao = document.getElementById("empresaApresentacaoTexto");
        elApresentacao.textContent = empresa.apresentacao;
        elApresentacao.classList.remove("hidden");
      }

      document.getElementById("empresaContato").classList.remove("hidden");
      document.getElementById("empresaTelefoneItem").classList.remove("hidden");
      document.getElementById("empresaTelefoneItem").innerHTML = empresa.telefone
        ? '<a class="btn btn-s" href="tel:' + String(empresa.telefone).replace(/\D/g, "") + '">📞 ' + CDL.escapeHtml(empresa.telefone) + "</a>"
        : EM_BREVE;

      document.getElementById("empresaLinks").classList.remove("hidden");

      document.getElementById("empresaSiteItem").classList.remove("hidden");
      document.getElementById("empresaSiteItem").innerHTML = empresa.link
        ? '<a class="btn btn-s" href="' + CDL.escapeHtml(empresa.link) + '" target="_blank" rel="noopener noreferrer">🌐 Site</a>'
        : "🌐 " + EM_BREVE;

      document.getElementById("empresaInstagramItem").classList.remove("hidden");
      document.getElementById("empresaInstagramItem").innerHTML = empresa.instagram
        ? '<a class="btn btn-s" href="' + CDL.escapeHtml(empresa.instagram) + '" target="_blank" rel="noopener noreferrer">📷 Instagram</a>'
        : "📷 " + EM_BREVE;

      document.getElementById("empresaServicos").classList.remove("hidden");
      document.getElementById("empresaServicosTexto").innerHTML = empresa.servicos
        ? CDL.escapeHtml(empresa.servicos)
        : EM_BREVE;

      document.getElementById("beneficiosLista").innerHTML = dados.beneficios.length
        ? dados.beneficios.map(itemBeneficioHTML).join("")
        : '<p class="sub">' + EM_BREVE + "</p>";

      elCarregando.classList.add("hidden");
      elConteudo.classList.remove("hidden");
    })
    .catch(function (erro) {
      console.error("Não foi possível carregar a empresa:", erro);
      mostrarNaoEncontrada();
    });
})();
