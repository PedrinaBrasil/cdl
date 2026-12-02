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

      if (empresa.apresentacao) {
        var elApresentacao = document.getElementById("empresaApresentacaoTexto");
        elApresentacao.textContent = empresa.apresentacao;
        elApresentacao.classList.remove("hidden");
      }

      if (empresa.telefone) {
        var digitos = String(empresa.telefone).replace(/\D/g, "");
        var elTelefone = document.getElementById("empresaTelefoneItem");
        elTelefone.classList.remove("hidden");
        elTelefone.innerHTML = '<a class="btn btn-s" href="tel:' + digitos + '">📞 ' + CDL.escapeHtml(empresa.telefone) + "</a>";
        document.getElementById("empresaContato").classList.remove("hidden");
      }

      var temLink = false;

      if (empresa.link) {
        var elSite = document.getElementById("empresaSiteItem");
        elSite.classList.remove("hidden");
        elSite.innerHTML = '<a class="btn btn-s" href="' + CDL.escapeHtml(empresa.link) + '" target="_blank" rel="noopener noreferrer">🌐 Site</a>';
        temLink = true;
      }

      if (empresa.instagram) {
        var elInstagram = document.getElementById("empresaInstagramItem");
        elInstagram.classList.remove("hidden");
        elInstagram.innerHTML = '<a class="btn btn-s" href="' + CDL.escapeHtml(empresa.instagram) + '" target="_blank" rel="noopener noreferrer">📷 Instagram</a>';
        temLink = true;
      }

      if (temLink) {
        document.getElementById("empresaLinks").classList.remove("hidden");
      }

      if (empresa.servicos) {
        document.getElementById("empresaServicos").classList.remove("hidden");
        document.getElementById("empresaServicosTexto").textContent = empresa.servicos;
      }

      document.getElementById("beneficiosLista").innerHTML = dados.beneficios.length
        ? dados.beneficios.map(itemBeneficioHTML).join("")
        : '<p class="sub">Nenhum benefício cadastrado ainda.</p>';

      elCarregando.classList.add("hidden");
      elConteudo.classList.remove("hidden");
    })
    .catch(function (erro) {
      console.error("Não foi possível carregar a empresa:", erro);
      mostrarNaoEncontrada();
    });
})();
