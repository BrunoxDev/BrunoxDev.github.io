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
  const status = document.getElementById("filterStatus");
  if (!botoes.length) return;

  const nomes = {
    todos: "todos os projetos",
    "flutter-dart": "projetos Flutter / Dart",
    "php-node": "projetos PHP / Node.js",
    "arduino-esp32": "projetos Arduino / ESP32",
    "python-cpp-csharp": "projetos Python / C++ / C#",
    mecatronica: "projetos de mecatrônica"
  };

  function aplicar(filtro) {
    let visiveis = 0;
    document.querySelectorAll(".project-card").forEach(function (card) {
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

/* ---------- Área do Bruno: login, posts e projetos (Supabase) ---------- */
const SB_URL = "https://ncvwpaepngjsgupztzfs.supabase.co";
const SB_KEY = "sb_publishable_KqrsHmWrCzuBflKMK9tCKA_uJgZ_7gN";
let sbSite = null, souAdmin = false;

function escSite(t){const d=document.createElement("div");d.textContent=t==null?"":String(t);return d.innerHTML;}
function dataBR(iso){try{return new Date(iso).toLocaleString("pt-BR",{day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});}catch{return "";}}

async function carregarPosts(){
  const box=document.getElementById("postsTimeline"); if(!box||!sbSite) return;
  const {data,error}=await sbSite.from("site_posts").select("*").order("created_at",{ascending:false}).limit(50);
  if(error){box.innerHTML='<p class="posts-vazio">Posts em breve por aqui. 🚀</p>';return;}
  if(!data.length){box.innerHTML='<p class="posts-vazio">Ainda não há posts. Em breve, novidades! 🚀</p>';return;}
  box.innerHTML=data.map(p=>`
    <article class="post-card">
      <header><img src="https://github.com/BrunoxDev.png" alt="" width="44" height="44">
        <div><strong>Bruno Henrique</strong><span>@BrunoxDev · ${escSite(dataBR(p.created_at))}</span></div>
        ${souAdmin?`<button class="post-apagar" data-post="${p.id}" type="button" aria-label="Apagar post">🗑️</button>`:""}
      </header>
      <p>${escSite(p.texto).replace(/\n/g,"<br>")}</p>
      ${p.link?`<a class="project-link" href="${escSite(p.link)}" target="_blank" rel="noopener">Ver link →</a>`:""}
    </article>`).join("");
  box.querySelectorAll(".post-apagar").forEach(b=>b.onclick=async()=>{
    if(!confirm("Apagar este post?"))return;
    await sbSite.from("site_posts").delete().eq("id",b.dataset.post); carregarPosts();
  });
}

const CAT_NOME={"flutter-dart":"Flutter / Dart","php-node":"PHP / Node.js","arduino-esp32":"Arduino / ESP32","python-cpp-csharp":"Python / C++ / C#",mecatronica:"Mecatrônica",mobile:"Mobile",iot:"IoT & Robótica",jogos:"Jogos",ensino:"Ensino",web:"Web / Back-end",outros:"Outros"};
async function carregarProjetosBanco(){
  const grid=document.getElementById("projectsGrid"); if(!grid||!sbSite) return;
  const {data,error}=await sbSite.from("site_projects").select("*").order("created_at",{ascending:false});
  if(error||!data) return;
  grid.querySelectorAll(".project-card[data-banco]").forEach(c=>c.remove());
  data.forEach(p=>{
    const card=document.createElement("article");
    card.className="project-card is-visible"; card.dataset.category=p.categoria||"outros"; card.dataset.banco="1";
    card.innerHTML=`<div class="project-top"><span class="project-icon" aria-hidden="true">🚀</span><span class="project-tag">${escSite(CAT_NOME[p.categoria]||"Projeto")}</span></div>
      <h3>${escSite(p.nome)}</h3><p>${escSite(p.descricao||"")}</p>
      ${p.tecnologias?`<p class="project-tech">${escSite(p.tecnologias)}</p>`:""}
      <a class="project-link" href="${escSite(p.link)}" target="_blank" rel="noopener">Ver no GitHub →</a>
      ${souAdmin?`<button class="post-apagar proj-apagar" type="button">🗑️ Remover</button>`:""}`;
    if(souAdmin){const b=card.querySelector(".proj-apagar"); if(b) b.onclick=async()=>{if(!confirm("Remover este projeto do site?"))return; await sbSite.from("site_projects").delete().eq("id",p.id); carregarProjetosBanco();};}
    grid.prepend(card);
  });
  const ativo=document.querySelector(".filter-btn.is-active");
  if(ativo) ativo.click();
}

async function atualizarAdmin(){
  souAdmin=false;
  if(sbSite){
    const {data:{user}}=await sbSite.auth.getUser();
    if(user){
      const {data:prof}=await sbSite.from("profiles").select("role").eq("id",user.id).single();
      souAdmin = !!prof && prof.role==="admin";
    }
  }
  const fp=document.getElementById("formPost"), fj=document.getElementById("formProjeto"), bl=document.getElementById("btnLogin");
  if(fp) fp.hidden=!souAdmin;
  if(fj) fj.hidden=!souAdmin;
  if(bl) bl.textContent = souAdmin ? "👋 Sair (Bruno)" : "🔐 Entrar";
  carregarPosts(); carregarProjetosBanco();
}

function configurarAreaBruno(){
  if(!window.supabase) return;
  sbSite=window.supabase.createClient(SB_URL,SB_KEY);
  const overlay=document.getElementById("loginOverlay");
  const btn=document.getElementById("btnLogin");
  if(btn) btn.onclick=async()=>{
    if(souAdmin){await sbSite.auth.signOut(); atualizarAdmin(); return;}
    overlay.hidden=false; document.getElementById("loginUsuario").focus();
  };
  document.getElementById("loginFechar").onclick=()=>overlay.hidden=true;
  overlay.addEventListener("click",e=>{if(e.target===overlay)overlay.hidden=true;});
  document.getElementById("loginOlho").onclick=()=>{
    const i=document.getElementById("loginSenha");
    i.type=i.type==="password"?"text":"password";
  };
  document.getElementById("formLogin").onsubmit=async e=>{
    e.preventDefault();
    const msg=document.getElementById("loginMsg"); msg.textContent="Entrando…";
    const usuario=document.getElementById("loginUsuario").value.trim().toLowerCase();
    const email=usuario.includes("@")?usuario:usuario+"@brunoxdev.github.io";
    const {error}=await sbSite.auth.signInWithPassword({email,password:document.getElementById("loginSenha").value});
    if(error){msg.textContent="Usuário ou senha incorretos.";return;}
    overlay.hidden=true; msg.textContent="";
    await atualizarAdmin();
    if(!souAdmin) alert("Login feito, mas esta conta não é admin.");
    else document.getElementById("posts").scrollIntoView({behavior:"smooth"});
  };
  document.getElementById("formPost").onsubmit=async e=>{
    e.preventDefault();
    const msg=document.getElementById("postMsg");
    const texto=document.getElementById("postTexto").value.trim();
    const link=document.getElementById("postLink").value.trim()||null;
    const {error}=await sbSite.from("site_posts").insert({texto,link});
    if(error){msg.textContent="Erro ao publicar: "+error.message;return;}
    e.target.reset(); msg.textContent="✅ Post publicado!"; carregarPosts();
  };
  document.getElementById("formProjeto").onsubmit=async e=>{
    e.preventDefault();
    const msg=document.getElementById("projMsg");
    const {error}=await sbSite.from("site_projects").insert({
      nome:document.getElementById("projNome").value.trim(),
      link:document.getElementById("projLink").value.trim(),
      categoria:document.getElementById("projCategoria").value,
      tecnologias:document.getElementById("projTech").value.trim()||null,
      descricao:document.getElementById("projDesc").value.trim()||null
    });
    if(error){msg.textContent="Erro ao publicar: "+error.message;return;}
    e.target.reset(); msg.textContent="✅ Projeto publicado na grade!"; carregarProjetosBanco();
  };
  atualizarAdmin();
}
document.addEventListener("DOMContentLoaded", configurarAreaBruno);
