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

      if (empresa.telefone) {
        var digitos = String(empresa.telefone).replace(/\D/g, "");
        document.getElementById("empresaContato").classList.remove("hidden");
        document.getElementById("empresaTelefone").innerHTML =
          '<a class="btn btn-s" href="tel:' + digitos + '">📞 ' + CDL.escapeHtml(empresa.telefone) + "</a>";
      }

      var botoes = [];
      if (empresa.link) {
        botoes.push('<a class="btn btn-s" href="' + CDL.escapeHtml(empresa.link) + '" target="_blank" rel="noopener noreferrer">🌐 Site</a>');
      }
      if (empresa.instagram) {
        botoes.push('<a class="btn btn-s" href="' + CDL.escapeHtml(empresa.instagram) + '" target="_blank" rel="noopener noreferrer">📷 Instagram</a>');
      }
      if (botoes.length) {
        document.getElementById("empresaLinks").classList.remove("hidden");
        document.getElementById("empresaLinksBotoes").innerHTML = botoes.join("");
      }

      if (empresa.apresentacao) {
        document.getElementById("empresaApresentacao").classList.remove("hidden");
        document.getElementById("empresaApresentacaoTexto").textContent = empresa.apresentacao;
      }

      if (empresa.servicos) {
        document.getElementById("empresaServicos").classList.remove("hidden");
        document.getElementById("empresaServicosTexto").textContent = empresa.servicos;
      }

      var paraEmpresa = dados.beneficios.filter(function (b) { return b.tipo === "B2B" || b.tipo === "ambos"; });
      var paraEquipe = dados.beneficios.filter(function (b) { return b.tipo === "B2C" || b.tipo === "ambos"; });

      document.getElementById("beneficiosEmpresaLista").innerHTML = paraEmpresa.length
        ? paraEmpresa.map(itemBeneficioHTML).join("")
        : '<p class="sub">Nenhum benefício para a empresa cadastrado ainda.</p>';

      document.getElementById("beneficiosEquipeLista").innerHTML = paraEquipe.length
        ? paraEquipe.map(itemBeneficioHTML).join("")
        : '<p class="sub">Nenhum benefício para a equipe cadastrado ainda.</p>';

      elCarregando.classList.add("hidden");
      elConteudo.classList.remove("hidden");
    })
    .catch(function (erro) {
      console.error("Não foi possível carregar a empresa:", erro);
      mostrarNaoEncontrada();
    });
})();
