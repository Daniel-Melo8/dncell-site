/* =============================================================
   DN CELL — Script do site

   O que este arquivo faz:
   1) Monta os links de WhatsApp de todos os botões
   2) Monta o link de WhatsApp de cada serviço (mensagem própria)
   3) Liga o botão da loja virtual (quando o endereço estiver configurado)
   4) Carrega e mostra as avaliações reais do Google
   5) Preenche o ano do rodapé automaticamente
   6) Esconde imagens que não carregaram (evita o ícone quebrado)
   7) Faz os blocos aparecerem suavemente ao rolar a página
   ============================================================= */


/* -------------------------------------------------------------
   CONFIGURAÇÃO — EDITE AQUI
   ------------------------------------------------------------- */
const CONFIG = {

  // WhatsApp: código do país (55) + DDD + número, tudo junto,
  // sem espaços, parênteses ou traços.
  // Exemplo: 55 + 82 + 912345678  ->  "5582912345678"
  whatsappNumero: "5582996082952", // <- TROQUE pelo número real da DN Cell

  // Mensagem dos botões gerais de WhatsApp
  mensagem: "Olá! Vim pelo site e gostaria de agendar um orçamento.",

  // Mensagem dos cards de serviço. {servico} vira o texto do atributo
  // data-servico de cada card (ex.: "limpeza interna de celulares").
  mensagemServico:
    "Olá! Gostaria de saber mais sobre o serviço de {servico}. Poderia me passar mais informações?",

  // Endereço da LOJA VIRTUAL (ex.: "https://www.sualoja.com.br").
  // Deixe vazio ("") e o botão "Acessar nossa loja" fica escondido.
  lojaUrl: "",
};


/* -------------------------------------------------------------
   Utilitários
   ------------------------------------------------------------- */

// Monta um link do WhatsApp com a mensagem já codificada
function linkWhatsapp(mensagem) {
  return (
    "https://wa.me/" + CONFIG.whatsappNumero +
    "?text=" + encodeURIComponent(mensagem)
  );
}

// Só aceita endereços http(s) válidos (evita links quebrados ou perigosos)
function urlSegura(texto) {
  if (!texto || !texto.trim()) return null;
  try {
    const url = new URL(texto, window.location.href);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch (erro) {
    return null;
  }
}


/* -------------------------------------------------------------
   1) Links gerais do WhatsApp
   Todo link/botão com o atributo data-whatsapp recebe o endereço.
   ------------------------------------------------------------- */
function montarLinksWhatsapp() {
  const endereco = linkWhatsapp(CONFIG.mensagem);

  document.querySelectorAll("[data-whatsapp]").forEach(function (link) {
    link.href = endereco;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  });
}


/* -------------------------------------------------------------
   2) Links dos serviços
   Cada card com data-servico abre o WhatsApp com uma mensagem
   que cita o serviço escolhido.
   ------------------------------------------------------------- */
function montarLinksServicos() {
  document.querySelectorAll("[data-servico]").forEach(function (card) {
    const mensagem = CONFIG.mensagemServico.replace("{servico}", card.dataset.servico);
    card.href = linkWhatsapp(mensagem);
    card.target = "_blank";
    card.rel = "noopener noreferrer";
  });
}


/* -------------------------------------------------------------
   3) Loja virtual
   O botão só aparece quando CONFIG.lojaUrl tem um endereço válido.
   ------------------------------------------------------------- */
function configurarLoja() {
  const endereco = urlSegura(CONFIG.lojaUrl);

  document.querySelectorAll("[data-loja]").forEach(function (botao) {
    if (!endereco) {
      botao.hidden = true;
      return;
    }
    botao.href = endereco;
    botao.target = "_blank";
    botao.rel = "noopener noreferrer";
    botao.hidden = false;
  });
}


/* -------------------------------------------------------------
   4) Avaliações do Google
   Busca as avaliações na função segura (a chave do Google fica
   no servidor, nunca aqui) e desenha os cartões.
   Se não houver avaliações ou der erro, mostra só a mensagem
   neutra e o botão "Avaliar no Google" — nunca inventa avaliações.
   ------------------------------------------------------------- */
const SVG_NS = "http://www.w3.org/2000/svg";

// Desenha 5 estrelas; as primeiras "nota" ficam preenchidas
/* -------------------------------------------------------------
   5) Ano no rodapé
   ------------------------------------------------------------- */
function preencherAno() {
  const campo = document.getElementById("ano");
  if (campo) {
    campo.textContent = new Date().getFullYear();
  }
}


/* -------------------------------------------------------------
   6) Imagens que não carregaram
   Se o arquivo não existir (ou o caminho estiver errado),
   a imagem fica invisível em vez de mostrar o ícone quebrado.
   ------------------------------------------------------------- */
function tratarImagensQuebradas() {
  document.querySelectorAll("img").forEach(function (img) {
    img.addEventListener("error", function () {
      img.classList.add("sem-imagem");
    });

    // Caso o erro já tenha acontecido antes do script rodar
    const temCaminho = img.getAttribute("src");
    if (temCaminho && img.complete && img.naturalWidth === 0) {
      img.classList.add("sem-imagem");
    }
  });
}


/* -------------------------------------------------------------
   7) Animação ao rolar a página
   Elementos com a classe "revelar" aparecem suavemente.
   ------------------------------------------------------------- */
function animarAoRolar() {
  const elementos = document.querySelectorAll(".revelar");

  // Navegadores antigos: deixa tudo visível, sem animação
  if (!("IntersectionObserver" in window)) {
    return;
  }

  const observador = new IntersectionObserver(
    function (entradas) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          entrada.target.classList.remove("revelar--oculto");
          entrada.target.classList.add("revelar--visivel");
          observador.unobserve(entrada.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  elementos.forEach(function (elemento) {
    elemento.classList.add("revelar--oculto");
    observador.observe(elemento);
  });
}


/* -------------------------------------------------------------
   Inicialização
   ------------------------------------------------------------- */
montarLinksWhatsapp();
montarLinksServicos();
configurarLoja();
preencherAno();
tratarImagensQuebradas();
animarAoRolar();
