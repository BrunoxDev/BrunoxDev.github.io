/* ============================================================
   Portfólio — Bruno Henrique da Silva Magalhães (BrunoxDev)
   JavaScript puro, sem dependências.
   ============================================================ */
"use strict";

/* ---------- Tecnologias (ícones via CDN devicon) ---------- */
const TECNOLOGIAS = [
  { nome: "JavaScript", icone: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg" },
  { nome: "Node.js", icone: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg" },
  { nome: "Flutter", icone: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/flutter/flutter-original.svg" },
  { nome: "Dart", icone: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/dart/dart-original.svg" },
  { nome: "Python", icone: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg" },
  { nome: "C", icone: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/c/c-original.svg" },
  { nome: "C++", icone: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg" },
  { nome: "C#", icone: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/csharp/csharp-original.svg" },
  { nome: "Java", icone: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg" },
  { nome: "Arduino", icone: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/arduino/arduino-original.svg" },
  { nome: "ESP32", icone: null, sigla: "32" },
  { nome: "Raspberry Pi", icone: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/raspberrypi/raspberrypi-original.svg" },
  { nome: "Unity", icone: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/unity/unity-original.svg" },
  { nome: "Git", icone: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg" }
];

function montarTecnologias() {
  const grid = document.getElementById("techGrid");
  if (!grid) return;

  TECNOLOGIAS.forEach(function (tech) {
    const item = document.createElement("div");
    item.className = "tech-item";

    if (tech.icone) {
      const img = document.createElement("img");
      img.src = tech.icone;
      img.alt = "Ícone de " + tech.nome;
      img.loading = "lazy";
      img.width = 34;
      img.height = 34;
      // Se o CDN falhar, troca por uma sigla — o site nunca quebra.
      img.addEventListener("error", function () {
        const fallback = document.createElement("span");
        fallback.className = "tech-fallback";
        fallback.textContent = tech.nome.slice(0, 2).toUpperCase();
        fallback.setAttribute("aria-hidden", "true");
        img.replaceWith(fallback);
      });
      item.appendChild(img);
    } else {
      const fallback = document.createElement("span");
      fallback.className = "tech-fallback";
      fallback.textContent = tech.sigla || tech.nome.slice(0, 2).toUpperCase();
      fallback.setAttribute("aria-hidden", "true");
      item.appendChild(fallback);
    }

    const rotulo = document.createElement("span");
    rotulo.textContent = tech.nome;
    item.appendChild(rotulo);
    grid.appendChild(item);
  });
}

/* ---------- Menu mobile ---------- */
function configurarMenu() {
  const toggle = document.getElementById("menuToggle");
  const menu = document.getElementById("menu");
  if (!toggle || !menu) return;

  function fechar() {
    menu.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menu");
  }

  toggle.addEventListener("click", function () {
    const aberto = menu.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(aberto));
    toggle.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
  });

  // Fecha ao clicar em um link, com Esc ou ao clicar fora.
  menu.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", fechar);
  });
  document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape") fechar();
  });
  document.addEventListener("click", function (evento) {
    if (!menu.contains(evento.target) && !toggle.contains(evento.target)) fechar();
  });
  // Se a tela crescer para desktop, garante o menu fechado/resetado.
  window.addEventListener("resize", function () {
    if (window.innerWidth >= 820) fechar();
  });
}

/* ---------- Filtro de projetos ---------- */
function configurarFiltro() {
  const botoes = Array.from(document.querySelectorAll(".filter-btn"));
  const cards = Array.from(document.querySelectorAll(".project-card"));
  const status = document.getElementById("filterStatus");
  if (!botoes.length || !cards.length) return;

  const nomes = {
    todos: "todos os projetos",
    mobile: "projetos mobile",
    iot: "projetos de IoT e robótica",
    jogos: "projetos de jogos",
    ensino: "projetos de ensino"
  };

  function aplicar(filtro) {
    let visiveis = 0;
    cards.forEach(function (card) {
      const mostrar = filtro === "todos" || card.dataset.category === filtro;
      card.classList.toggle("is-hidden", !mostrar);
      if (mostrar) {
        visiveis += 1;
        card.classList.add("is-visible"); // garante visível mesmo sem rolagem
      }
    });
    botoes.forEach(function (botao) {
      const ativo = botao.dataset.filter === filtro;
      botao.classList.toggle("is-active", ativo);
      botao.setAttribute("aria-pressed", String(ativo));
    });
    if (status) {
      status.textContent =
        "Mostrando " + visiveis + (visiveis === 1 ? " projeto" : " projetos") +
        " — " + (nomes[filtro] || filtro) + ".";
    }
  }

  botoes.forEach(function (botao) {
    botao.addEventListener("click", function () {
      aplicar(botao.dataset.filter);
    });
  });

  aplicar("todos");
}

/* ---------- Animação ao rolar + item atual do menu ---------- */
function configurarRolagem() {
  const revelaveis = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const observador = new IntersectionObserver(
      function (entradas) {
        entradas.forEach(function (entrada) {
          if (entrada.isIntersecting) {
            entrada.target.classList.add("is-visible");
            observador.unobserve(entrada.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revelaveis.forEach(function (el) { observador.observe(el); });
  } else {
    revelaveis.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // Destaca no menu a seção que está na tela.
  const links = Array.from(document.querySelectorAll('.menu a[href^="#"]'));
  const secoes = links
    .map(function (link) { return document.querySelector(link.getAttribute("href")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && secoes.length) {
    const observadorSecoes = new IntersectionObserver(
      function (entradas) {
        entradas.forEach(function (entrada) {
          if (!entrada.isIntersecting) return;
          links.forEach(function (link) {
            link.classList.toggle(
              "is-current",
              link.getAttribute("href") === "#" + entrada.target.id
            );
          });
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    secoes.forEach(function (secao) { observadorSecoes.observe(secao); });
  }
}

/* ---------- Voltar ao topo + ano automático ---------- */
function configurarExtras() {
  const botaoTopo = document.getElementById("backToTop");
  if (botaoTopo) {
    window.addEventListener("scroll", function () {
      botaoTopo.classList.toggle("is-visible", window.scrollY > 600);
    }, { passive: true });
    botaoTopo.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  const ano = document.getElementById("anoAtual");
  if (ano) ano.textContent = String(new Date().getFullYear());
}

document.addEventListener("DOMContentLoaded", function () {
  montarTecnologias();
  configurarMenu();
  configurarFiltro();
  configurarRolagem();
  configurarExtras();
});
