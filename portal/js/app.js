"use strict";
/* Portal do Aluno — Bruno Henrique
   Modo demonstração (sem chaves Supabase): dados em localStorage.
   Modo real: Supabase Auth (usuario@brunoxdev.github.io) + tabelas com RLS. */
const CFG = window.PORTAL_CONFIG || {};
const DEMO = !(CFG.supabaseUrl && CFG.supabaseAnonKey);
const sb = DEMO ? null : window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey);
const $ = (s, el=document) => el.querySelector(s);
const app = $("#app");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
const hoje = () => new Date().toISOString().slice(0, 10);
const logoEscola = s => s && s.logo ? `<img class="logo-escola" src="${s.logo}" alt="Logo ${esc(s.name)}">` : `<div class="emoji">${(s&&s.emoji)||"🏫"}</div>`;
const fmtData = d => d ? new Date(d + (d.length === 10 ? "T12:00:00" : "")).toLocaleDateString("pt-BR") : "—";

/* ---------- dados demo ---------- */
function seed() {
  return {
    schools: [
      {id:"clip", logo:"https://www.google.com/s2/favicons?domain=colegioclip.com.br&sz=128", name:"Colégio CLIP", emoji:"🏫", desc:"Informática e Tecnologia"},
      {id:"continental", logo:"https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=375,h=375,fit=crop/YZ9lx204w6T8G313/design-sem-nome-24-Yan3kKlGwbi38pyx.png", name:"Colégio Continental / Montanha Encantada", emoji:"🌈", desc:"Robótica Educacional e Informática"},
      {id:"pei", logo:"https://images.seeklogo.com/logo-png/43/1/brasao-do-estado-de-sao-paulo-logo-png_seeklogo-437507.png", name:"Escola Estadual PEI", emoji:"💻", desc:"Ensino técnico — Informação e Comunicação"},
      {id:"estadual2", logo:"https://images.seeklogo.com/logo-png/43/1/brasao-do-estado-de-sao-paulo-logo-png_seeklogo-437507.png", name:"Escola Estadual 2", emoji:"🖥️", desc:"Ensino técnico — Informação e Comunicação"}
    ],
    classes: [
      {id:"c1", school_id:"clip", logo:"https://www.google.com/s2/favicons?domain=colegioclip.com.br&sz=128", name:"7º ano A"},
      {id:"c2", school_id:"continental", logo:"https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=375,h=375,fit=crop/YZ9lx204w6T8G313/design-sem-nome-24-Yan3kKlGwbi38pyx.png", name:"5º ano B"},
      {id:"c3", school_id:"pei", logo:"https://images.seeklogo.com/logo-png/43/1/brasao-do-estado-de-sao-paulo-logo-png_seeklogo-437507.png", name:"2ª série — Técnico"}
    ],
    users: [
      {id:"admin", username:"bruno", password:"admin123", role:"admin", name:"Bruno Henrique"},
      {id:"aluno1", username:"maria.silva", password:"aluno123", role:"student", name:"Maria Silva (exemplo)", school_id:"clip", class_id:"c1"},
      {id:"aluno2", username:"joao.souza", password:"aluno123", role:"student", name:"João Souza (exemplo)", school_id:"clip", class_id:"c1"}
    ],
    announcements: [
      {id:"aviso1", school_id:"clip", class_id:null, title:"Bem-vindos ao Portal! 🎉", body:"Aqui vocês veem os avisos, os prazos e enviam os projetos. Qualquer dúvida, falem comigo na aula.", attachment_name:null, created_at:hoje()},
      {id:"aviso2", school_id:"clip", class_id:"c1", title:"Dica da semana 💡", body:"Antes de entregar o projeto, testem ele do começo ao fim pelo menos uma vez.", attachment_name:null, created_at:hoje()}
    ],
    assignments: [
      {id:"a1", school_id:"clip", class_id:"c1", title:"Projeto: meu primeiro site", description:"Crie uma página sobre um tema que você gosta e envie o arquivo ou o link.", due_date:"2027-03-15"}
    ],
    post_likes: [
      {id:uid(), announcement_id:"aviso1", user_id:"aluno1", created_at:hoje()}
    ],
    post_comments: [
      {id:uid(), announcement_id:"aviso1", author_id:"aluno1", author_name:"Maria Silva (exemplo)", body:"Que legal, professor! 🎉", created_at:hoje()}
    ],
    submissions: [
      {id:uid(), assignment_id:"a1", student_id:"aluno1", description:"Fiz um site sobre dinossauros!", link:"", file_name:"site-maria.zip", status:"pendente", grade:null, feedback:null, created_at:hoje()}
    ],
    class_sessions: [],
    bonus_rounds: [],
    bonus_claims: [],
    quizzes: [], quiz_answers: [], polls: [], poll_votes: [],
    live_snippets: [], class_doubts: [],
    bimester_plans: [], plan_items: [], journal_entries: [],
    missions: [], mission_submissions: [], class_features: [],
    student_profiles: [
      {student_id:"aluno2", school_id:"clip", class_id:"c1", student_name:"João Souza (exemplo)",
       avatar_hero:"flash", bio:"Gosto de correr e de jogos. Escolhi o Flash porque ele nunca desiste!"}
    ],
    profile_likes: []
  };
}
let db = null;
function loadDb() {
  try { db = JSON.parse(localStorage.getItem("portal-demo-db")); } catch(e) { db = null; }
  if (!db) { db = seed(); }
  const logosPadrao = {clip:"https://www.google.com/s2/favicons?domain=colegioclip.com.br&sz=128",continental:"https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=375,h=375,fit=crop/YZ9lx204w6T8G313/design-sem-nome-24-Yan3kKlGwbi38pyx.png",pei:"https://images.seeklogo.com/logo-png/43/1/brasao-do-estado-de-sao-paulo-logo-png_seeklogo-437507.png",estadual2:"https://images.seeklogo.com/logo-png/43/1/brasao-do-estado-de-sao-paulo-logo-png_seeklogo-437507.png"};
  if (!Array.isArray(db.post_likes)) db.post_likes = [];
  if (!Array.isArray(db.post_comments)) db.post_comments = [];
  if (!Array.isArray(db.class_sessions)) db.class_sessions = [];
  if (!Array.isArray(db.bonus_rounds)) db.bonus_rounds = [];
  if (!Array.isArray(db.bonus_claims)) db.bonus_claims = [];
  ["quizzes","quiz_answers","polls","poll_votes","live_snippets","class_doubts",
   "bimester_plans","plan_items","journal_entries","missions","mission_submissions","class_features",
   "student_profiles","profile_likes"]
    .forEach(k => { if (!Array.isArray(db[k])) db[k] = []; });
  (db.schools||[]).forEach(s=>{ if(!s.logo && logosPadrao[s.id]) s.logo=logosPadrao[s.id]; });
  saveDb();
}
function saveDb() { localStorage.setItem("portal-demo-db", JSON.stringify(db)); }
let session = JSON.parse(sessionStorage.getItem("portal-session") || "null");
function setSession(s) { session = s; sessionStorage.setItem("portal-session", JSON.stringify(s)); renderNav(); }

/* ---------- navegação ---------- */
function renderNav() {
  $("#bannerDemo").hidden = !DEMO;
  $("#navTopo").innerHTML = session
    ? `<span class="meta">Olá, ${esc(session.name)}</span>
       <button class="btn sec pequeno" onclick="go('${session.role === "admin" ? "admin" : "aluno"}')">Minha área</button>
       <button class="btn sec pequeno" onclick="logout()">Sair</button>`
    : `<button class="btn sec pequeno" onclick="go('login')">Entrar</button>`;
}
window.go = view => { location.hash = "#/" + view; };
window.logout = async () => { if (sb) await sb.auth.signOut(); setSession(null); go("home"); };

function viewHome() {
  const schools = DEMO ? db.schools : [
    {id:"clip",logo:"https://www.google.com/s2/favicons?domain=colegioclip.com.br&sz=128",name:"Colégio CLIP",emoji:"🏫",desc:"Informática e Tecnologia"},
    {id:"continental",logo:"https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=375,h=375,fit=crop/YZ9lx204w6T8G313/design-sem-nome-24-Yan3kKlGwbi38pyx.png",name:"Colégio Continental / Montanha Encantada",emoji:"🌈",desc:"Robótica Educacional e Informática"},
    {id:"pei",logo:"https://images.seeklogo.com/logo-png/43/1/brasao-do-estado-de-sao-paulo-logo-png_seeklogo-437507.png",name:"Escola Estadual PEI",emoji:"💻",desc:"Ensino técnico"},
    {id:"estadual2",logo:"https://images.seeklogo.com/logo-png/43/1/brasao-do-estado-de-sao-paulo-logo-png_seeklogo-437507.png",name:"Escola Estadual 2",emoji:"🖥️",desc:"Ensino técnico"}];
  app.innerHTML = `
    <section class="hero">
      <h1>Portal do Aluno 🎓</h1>
      <p>Mural de avisos, prazos de entrega, envio de projetos e seu feedback com nota — tudo num lugar só, separado por colégio.</p>
      <p style="margin-top:14px"><b>Escolha seu colégio para entrar:</b></p>
    </section>
    <div class="grid">
      ${schools.map(s => `<button class="card escola" onclick="go('login/${s.id}')">
        ${logoEscola(s)}<h3>${esc(s.name)}</h3><p>${esc(s.desc || "")}</p>
        <p style="margin-top:10px;color:var(--acc);font-weight:700">Entrar →</p></button>`).join("")}
    </div>`;
}

function viewLogin(schoolId) {
  const padrao = {clip:{name:"Colégio CLIP",logo:"https://www.google.com/s2/favicons?domain=colegioclip.com.br&sz=128"},continental:{name:"Colégio Continental / Montanha Encantada",logo:"https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=375,h=375,fit=crop/YZ9lx204w6T8G313/design-sem-nome-24-Yan3kKlGwbi38pyx.png"},pei:{name:"Escola Estadual PEI",logo:"https://images.seeklogo.com/logo-png/43/1/brasao-do-estado-de-sao-paulo-logo-png_seeklogo-437507.png"},estadual2:{name:"Escola Estadual 2",logo:"https://images.seeklogo.com/logo-png/43/1/brasao-do-estado-de-sao-paulo-logo-png_seeklogo-437507.png"}};
  const school = (DEMO ? db.schools.find(s => s.id === schoolId) : null) || padrao[schoolId] || null;
  app.innerHTML = `
    <form class="card form" id="formLogin">
      ${school ? `<div class="login-logo">${logoEscola(school)}</div>` : ""}<h2>🔐 Entrar ${school ? "— " + esc(school.name) : ""}</h2>
      <p class="meta">Use o usuário e a senha que o professor Bruno te entregou. São só seus, não compartilhe.</p>
      <div id="loginErro"></div>
      <label>Usuário</label><input id="usuario" autocomplete="username" required placeholder="ex.: maria.silva">
      <label>Senha</label><div class="campo-senha"><input id="senha" type="password" autocomplete="current-password" required><button type="button" id="olho" class="olho" aria-label="Mostrar ou esconder a senha">👁️</button></div>
      <button class="btn" style="width:100%">Entrar</button>
      ${DEMO ? `<p class="meta" style="margin-top:14px">Demonstração — aluno: <b>maria.silva / aluno123</b> · professor: <b>bruno / admin123</b></p>` : ""}
    </form>`;
    $("#olho").onclick=()=>{const i=$("#senha");i.type=i.type==="password"?"text":"password";$("#olho").textContent=i.type==="password"?"👁️":"🙈";};
  $("#formLogin").onsubmit = async e => {
    e.preventDefault();
    const usuario = $("#usuario").value.trim().toLowerCase(), senha = $("#senha").value;
    try {
      if (DEMO) {
        const u = db.users.find(x => x.username === usuario && x.password === senha);
        if (!u) throw new Error("Usuário ou senha incorretos.");
        setSession({id:u.id, username:u.username, name:u.name, role:u.role, school_id:u.school_id, class_id:u.class_id});
      } else {
        const {data, error} = await sb.auth.signInWithPassword({email: usuario.includes("@") ? usuario : usuario + "@brunoxdev.github.io", password: senha});
        if (error) throw new Error("Usuário ou senha incorretos.");
        const {data: prof, error: e2} = await sb.from("profiles").select("*").eq("id", data.user.id).single();
        if (e2 || !prof) throw new Error("Perfil não encontrado. Fale com o professor.");
        setSession({id:prof.id, username:prof.username, name:prof.full_name, role:prof.role, school_id:prof.school_id, class_id:prof.class_id});
      }
      go(session.role === "admin" ? "admin" : "aluno");
    } catch(err) { $("#loginErro").innerHTML = `<div class="erro">${esc(err.message)}</div>`; }
  };
}


/* ---------- rede social do mural (curtidas e comentários) ----------
   Só o professor posta avisos. Aluno curte/comenta apenas nos avisos
   da própria escola/turma: no modo real quem garante isso é o RLS
   (supabase/rede-social.sql); no demo, o filtro por escola abaixo. */
let interacoes = {likes: [], comments: [], indisponivel: false};
async function carregarInteracoes(announcements) {
  const ids = announcements.map(a => a.id);
  interacoes = {likes: [], comments: [], indisponivel: false};
  if (!ids.length) return;
  if (DEMO) {
    interacoes.likes = (db.post_likes || []).filter(l => ids.includes(l.announcement_id));
    interacoes.comments = (db.post_comments || []).filter(c => ids.includes(c.announcement_id))
      .slice().sort((x, y) => String(x.created_at).localeCompare(String(y.created_at)));
  } else {
    const likes = await sb.from("post_likes").select("announcement_id,user_id").in("announcement_id", ids);
    const comments = await sb.from("post_comments").select("*").in("announcement_id", ids)
      .order("created_at", {ascending: true});
    if (likes.error || comments.error) { interacoes.indisponivel = true; return; }
    interacoes.likes = likes.data || [];
    interacoes.comments = comments.data || [];
  }
}
function nomeAutorComentario(c) {
  if (c.author_name) return c.author_name;
  const u = DEMO ? (db.users || []).find(x => x.id === c.author_id) : null;
  return u ? u.name : "Aluno";
}
function renderSocial(a) {
  if (session.role === "student" && !temRecurso("mural_social")) return "";
  const likes = interacoes.likes.filter(l => l.announcement_id === a.id);
  const euCurti = likes.some(l => l.user_id === session.id);
  const comments = interacoes.comments.filter(c => c.announcement_id === a.id);
  return `<div class="post-social">
    <button type="button" class="btn-curtir ${euCurti ? "curtido" : ""}" aria-pressed="${euCurti}"
      onclick="curtir('${a.id}')">${euCurti ? "❤️" : "🤍"} Curtir · ${likes.length}</button>
    <span class="meta">💬 ${comments.length} comentário${comments.length === 1 ? "" : "s"}</span>
    ${interacoes.indisponivel ? `<p class="meta">Curtidas e comentários em breve por aqui. 🙂</p>` : `
    <div class="comentarios">
      ${comments.map(c => `<div class="comentario"><b>${esc(nomeAutorComentario(c))}</b>
        <span class="meta">${fmtData(c.created_at)}</span><p>${esc(c.body)}</p>
        ${(c.author_id === session.id || session.role === "admin")
          ? `<button type="button" class="btn-excluir-comentario" onclick="excluirComentario('${c.id}')">Excluir</button>` : ""}
        </div>`).join("") || `<p class="meta">Nenhum comentário ainda. Seja o primeiro! 💬</p>`}
    </div>
    <form class="form-comentario" onsubmit="return comentar(event,'${a.id}')">
      <input name="texto" maxlength="500" required placeholder="Escreva um comentário..." aria-label="Escreva um comentário">
      <button class="btn pequeno">Comentar</button>
    </form>`}
  </div>`;
}
function recarregarMural() { if (session.role === "admin") viewAdmin(); else viewAluno(); }
window.curtir = async announcementId => {
  if (DEMO) {
    const i = db.post_likes.findIndex(l => l.announcement_id === announcementId && l.user_id === session.id);
    if (i >= 0) db.post_likes.splice(i, 1);
    else db.post_likes.push({id: uid(), announcement_id: announcementId, user_id: session.id, created_at: hoje()});
    saveDb();
  } else {
    const euCurti = interacoes.likes.some(l => l.announcement_id === announcementId && l.user_id === session.id);
    const {error} = euCurti
      ? await sb.from("post_likes").delete().eq("announcement_id", announcementId).eq("user_id", session.id)
      : await sb.from("post_likes").insert({announcement_id: announcementId, user_id: session.id});
    if (error) return alert("Não deu pra curtir agora. Tente de novo.");
  }
  recarregarMural();
};
window.comentar = (e, announcementId) => {
  e.preventDefault();
  const texto = e.target.texto.value.trim();
  if (!texto) return false;
  (async () => {
    if (DEMO) {
      db.post_comments.push({id: uid(), announcement_id: announcementId, author_id: session.id,
        author_name: session.name, body: texto, created_at: hoje()});
      saveDb();
    } else {
      const {error} = await sb.from("post_comments")
        .insert({announcement_id: announcementId, author_id: session.id, body: texto});
      if (error) return alert("Não deu pra comentar agora. Tente de novo.");
    }
    recarregarMural();
  })();
  return false;
};
window.excluirComentario = async id => {
  if (!confirm("Excluir este comentário?")) return;
  if (DEMO) { db.post_comments = db.post_comments.filter(c => c.id !== id); saveDb(); }
  else {
    const {error} = await sb.from("post_comments").delete().eq("id", id);
    if (error) return alert("Não deu pra excluir agora.");
  }
  recarregarMural();
};


/* ---------- aula ao vivo + ponto surpresa + pontos ----------
   Inspirado em Kahoot/ClassDojo/Google Classroom: o professor inicia
   a aula (cronômetro), libera um "ponto surpresa" de +0,25 por tempo
   limitado e o aluno daquela turma clica uma única vez para pegar.
   No modo real quem garante a separação por escola/turma, a janela de
   tempo e o clique único é o banco (supabase/aula-ao-vivo.sql);
   no demo, as mesmas regras são conferidas aqui com dados locais.
   A tela se atualiza sozinha a cada 5s (polling) durante a aula. */
const PONTO_SURPRESA = 0.25;
const JANELA_PONTO_SEG = 180; // 3 minutos para pegar o ponto
let aulaLive = {sessao:null, rodada:null, claims:[], meuClaim:null,
  historico:[], todasSessoes:[], todasRodadas:[], todosClaims:[], minhasSessoes:[], indisponivel:false};
let aulaSig = "", aulaPoll = null;
/* Interações da aula: quiz, enquete, código ao vivo e dúvidas.
   No modo real quem separa por escola/turma é o RLS
   (supabase/interacoes-aula.sql); no demo, os filtros daqui. */
let inter = {quizzes:[], quizAnswers:[], polls:[], pollVotes:[],
  snippets:[], doubts:[], indisponivel:false};
const rotuloAula = s => s && s.lesson_number ? `Aula ${s.lesson_number}` : "Aula";
const opcoesDe = x => Array.isArray(x.options) ? x.options : [];
async function carregarInteracoesAula() {
  inter = {quizzes:[], quizAnswers:[], polls:[], pollVotes:[],
    snippets:[], doubts:[], indisponivel:false};
  if (!session) return;
  if (DEMO) {
    const daMinhaTurma = sessId => {
      if (session.role === "admin") return true;
      const sess = (db.class_sessions || []).find(x => x.id === sessId);
      return !!sess && sess.school_id === session.school_id
        && (!sess.class_id || sess.class_id === session.class_id);
    };
    inter.quizzes = (db.quizzes || []).filter(q => daMinhaTurma(q.session_id));
    inter.polls = (db.polls || []).filter(q => daMinhaTurma(q.session_id));
    inter.snippets = (db.live_snippets || []).filter(q => daMinhaTurma(q.session_id));
    const qIds = inter.quizzes.map(q => q.id), pIds = inter.polls.map(q => q.id);
    inter.quizAnswers = (db.quiz_answers || []).filter(a =>
      qIds.includes(a.quiz_id) && (session.role === "admin" || a.student_id === session.id));
    inter.pollVotes = (db.poll_votes || []).filter(a =>
      pIds.includes(a.poll_id) && (session.role === "admin" || a.student_id === session.id));
    inter.doubts = (db.class_doubts || []).filter(d =>
      daMinhaTurma(d.session_id) && (session.role === "admin" || d.student_id === session.id));
  } else {
    const [q, qa, po, pv, sn, du] = await Promise.all([
      sb.from("quizzes").select("*").order("created_at", {ascending:false}),
      sb.from("quiz_answers").select("*").order("answered_at"),
      sb.from("polls").select("*").order("created_at", {ascending:false}),
      sb.from("poll_votes").select("*").order("created_at"),
      sb.from("live_snippets").select("*").order("created_at", {ascending:false}),
      sb.from("class_doubts").select("*").order("created_at")
    ]);
    if (q.error || qa.error || po.error || pv.error || sn.error || du.error) {
      inter.indisponivel = true; return;
    }
    inter.quizzes = q.data || []; inter.quizAnswers = qa.data || [];
    inter.polls = po.data || []; inter.pollVotes = pv.data || [];
    inter.snippets = sn.data || []; inter.doubts = du.data || [];
  }
  const desc = (a,b) => String(b.created_at).localeCompare(String(a.created_at));
  inter.quizzes.sort(desc); inter.polls.sort(desc); inter.snippets.sort(desc);
}
const fmtPontos = n => Number(n || 0).toFixed(2).replace(".", ",");
const fmtHora = d => d ? new Date(d).toLocaleTimeString("pt-BR", {hour:"2-digit", minute:"2-digit", second:"2-digit"}) : "—";
function fmtDuracao(seg) {
  seg = Math.max(0, Math.floor(seg));
  const h = Math.floor(seg / 3600), m = Math.floor((seg % 3600) / 60), s = seg % 60;
  const mm = String(m).padStart(2, "0"), ss = String(s).padStart(2, "0");
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
const rodadaAberta = r => !!r && r.status === "aberta" && (!r.closes_at || new Date(r.closes_at) > new Date());

async function carregarAulaAoVivo() {
  aulaLive = {sessao:null, rodada:null, claims:[], meuClaim:null,
    historico:[], todasSessoes:[], todasRodadas:[], todosClaims:[], minhasSessoes:[], indisponivel:false};
  if (!session) return;
  let sessoes = [], rodadas = [], claims = [];
  if (DEMO) {
    sessoes = (db.class_sessions || []).slice();
    rodadas = (db.bonus_rounds || []).slice();
    claims = (db.bonus_claims || []).slice();
  } else {
    const r1 = await sb.from("class_sessions").select("*").order("started_at", {ascending:false});
    const r2 = await sb.from("bonus_rounds").select("*").order("opened_at", {ascending:false});
    const r3 = await sb.from("bonus_claims").select("*").order("claimed_at", {ascending:false});
    if (r1.error || r2.error || r3.error) { aulaLive.indisponivel = true; aulaSig = "indisponivel"; return; }
    sessoes = r1.data || []; rodadas = r2.data || []; claims = r3.data || [];
  }
  const desc = (a, b) => String(b.started_at || b.opened_at || b.claimed_at)
    .localeCompare(String(a.started_at || a.opened_at || a.claimed_at));
  sessoes.sort(desc); rodadas.sort(desc); claims.sort(desc);
  if (session.role === "admin") {
    aulaLive.todasSessoes = sessoes; aulaLive.todasRodadas = rodadas; aulaLive.todosClaims = claims;
    aulaLive.historico = claims;
    aulaLive.sessao = sessoes.find(s => s.status === "ativa") || null;
  } else {
    // Aluno: só a aula da própria escola/turma (no real, o RLS já filtra)
    aulaLive.sessao = sessoes.find(s => s.status === "ativa"
      && s.school_id === session.school_id
      && (!s.class_id || s.class_id === session.class_id)) || null;
    aulaLive.historico = claims.filter(c => c.student_id === session.id);
    aulaLive.minhasSessoes = sessoes.filter(x => x.school_id === session.school_id
      && (!x.class_id || x.class_id === session.class_id));
  }
  if (aulaLive.sessao) {
    const daAula = rodadas.filter(r => r.session_id === aulaLive.sessao.id);
    aulaLive.rodada = daAula.find(rodadaAberta) || daAula[0] || null;
    if (aulaLive.rodada) {
      aulaLive.claims = claims.filter(c => c.round_id === aulaLive.rodada.id)
        .slice().sort((a, b) => String(a.claimed_at).localeCompare(String(b.claimed_at)));
      aulaLive.meuClaim = aulaLive.claims.find(c => c.student_id === session.id) || null;
    }
  }
  await carregarInteracoesAula();
  aulaSig = JSON.stringify([aulaLive.sessao?.id, aulaLive.sessao?.status,
    inter.quizzes.map(q=>[q.id,q.status]), inter.quizAnswers.length,
    inter.polls.map(q=>[q.id,q.status]), inter.pollVotes.length,
    inter.snippets.length, inter.doubts.map(d=>[d.id,d.status]),
    extra.missions.map(m=>[m.id,m.status]), extra.missionSubs.map(m=>[m.id,m.status]),
    extra.journal.length, extra.plans.length, extra.items.length,
    aulaLive.rodada?.id, aulaLive.rodada?.status, aulaLive.rodada?.closes_at,
    aulaLive.claims.length, aulaLive.meuClaim?.id, aulaLive.historico.length]);
}
/* Atualiza a tela sozinha quando a aula/ponto muda (sem atrapalhar quem digita) */
function iniciarPollingAula() {
  if (aulaPoll) clearInterval(aulaPoll);
  aulaPoll = setInterval(async () => {
    if (!session || aulaLive.indisponivel) return;
    const digitando = ["INPUT","TEXTAREA","SELECT"].includes(document.activeElement?.tagName);
    if (digitando || $("#fEntrega")) return;
    const antes = aulaSig;
    await carregarAulaAoVivo();
    if (aulaSig === antes) return;
    if (session.role === "student") viewAluno();
    else if (["aula","notas","dashboard","missoes","diario"].includes(abaAdmin)) viewAdmin();
  }, 5000);
}
/* Cronômetro da aula e contagem regressiva do ponto, a cada segundo */
setInterval(() => {
  document.querySelectorAll("[data-inicio]").forEach(el => {
    el.textContent = fmtDuracao((Date.now() - new Date(el.dataset.inicio)) / 1000);
  });
  document.querySelectorAll("[data-fim]").forEach(el => {
    const resta = (new Date(el.dataset.fim) - Date.now()) / 1000;
    el.textContent = resta > 0 ? fmtDuracao(resta) : "00:00";
  });
}, 1000);

function bannerAulaAluno() {
  if (aulaLive.indisponivel || !temRecurso("aula_vivo")) return "";
  if (!aulaLive.sessao) return snippetsHtml(null);
  const s = aulaLive.sessao, r = aulaLive.rodada;
  let acao = `<p class="meta">Fique de olho 👀 — a qualquer momento pode aparecer um ponto surpresa!</p>`;
  if (r && rodadaAberta(r) && !aulaLive.meuClaim) {
    acao = `<button class="btn-ponto" onclick="pegarPonto('${r.id}')">⚡ Pegar +${fmtPontos(r.points ?? PONTO_SURPRESA)} ponto!</button>
      <p class="meta">Corre! Fecha em <b data-fim="${r.closes_at}">--:--</b> · só vale um clique</p>`;
  } else if (aulaLive.meuClaim) {
    acao = `<p class="ponto-pego">✅ Você pegou +${fmtPontos(aulaLive.meuClaim.points)} ponto nesta aula! 🎉</p>`;
  } else if (r && !rodadaAberta(r)) {
    acao = `<p class="meta">O ponto surpresa desta rodada já fechou. Fique ligado no próximo! 👀</p>`;
  }
  return `<div class="aula-live">
    <div class="aula-live-topo"><span class="tag atrasada">🔴 ${rotuloAula(s).toUpperCase()} AO VIVO</span>
    <span class="cronometro" data-inicio="${s.started_at}">00:00</span></div>
    ${acao}</div>` + interacoesAlunoHtml(s.id);
}
window.pegarPonto = async roundId => {
  if (DEMO) {
    const r = (db.bonus_rounds || []).find(x => x.id === roundId);
    const s = r && (db.class_sessions || []).find(x => x.id === r.session_id);
    if (!r || !s || s.status !== "ativa" || !rodadaAberta(r))
      return alert("Ops, esse ponto já fechou! 😅");
    if (s.school_id !== session.school_id || (s.class_id && s.class_id !== session.class_id))
      return alert("Esse ponto é de outra turma.");
    if ((db.bonus_claims || []).some(c => c.round_id === roundId && c.student_id === session.id))
      return alert("Você já pegou esse ponto! ✅");
    db.bonus_claims.push({id:uid(), round_id:roundId, student_id:session.id,
      student_name:session.name, points:Number(r.points ?? PONTO_SURPRESA),
      claimed_at:new Date().toISOString()});
    saveDb();
  } else {
    const {error} = await sb.from("bonus_claims")
      .insert({round_id:roundId, student_id:session.id});
    if (error) return alert("Não deu pra pegar o ponto: talvez ele já tenha fechado ou você já pegou. 😅");
  }
  viewAluno();
};

/* ---------- interações da aula (quiz/enquete/código/dúvidas) ---------- */
function barrasOpcoes(opcoes, respostas, correta) {
  const total = respostas.length;
  return opcoes.map((op, i) => {
    const n = respostas.filter(r => Number(r.chosen_index) === i).length;
    const pct = total ? Math.round(n * 100 / total) : 0;
    return `<div class="opcao-barra ${correta === i ? "correta" : ""}">
      <span>${"ABCD"[i]}) ${esc(op)} ${correta === i ? "✅" : ""}</span>
      <span class="barra"><i style="width:${pct}%"></i></span>
      <b>${n} (${pct}%)</b></div>`;
  }).join("");
}
function snippetsHtml(sessId) {
  const lista = inter.snippets.filter(x => !sessId || x.session_id === sessId);
  if (!lista.length) return "";
  window._snippets = Object.fromEntries(lista.map(x => [x.id, x.content]));
  return `<div class="lista" style="margin:14px 0">${lista.slice(0, sessId ? 10 : 5).map(x => `
    <div class="item"><h4>💻 ${esc(x.title || "Código da aula")}</h4>
    <pre class="codigo">${esc(x.content)}</pre>
    <div class="acoes"><button class="btn sec pequeno" onclick="copiarCodigo('${x.id}')">📋 Copiar código</button>
    <span class="meta">${fmtData(x.created_at)} às ${fmtHora(x.created_at)}</span></div></div>`).join("")}</div>`;
}
function interacoesAlunoHtml(sessId) {
  if (inter.indisponivel)
    return `<p class="meta">Quiz, enquete e código ao vivo em breve por aqui. 🙂</p>`;
  let html = "";
  (temRecurso("quiz") ? inter.quizzes : []).filter(q => q.session_id === sessId && q.status !== "fechada").forEach(q => {
    const minha = inter.quizAnswers.find(a => a.quiz_id === q.id && a.student_id === session.id);
    const revelado = q.status === "revelada";
    html += `<div class="item interacao"><h4>🧠 Quiz relâmpago${Number(q.points) > 0 ? ` <span class="tag corrigida">vale +${fmtPontos(q.points)}</span>` : ""}</h4>
      <p><b>${esc(q.question)}</b></p>
      ${!minha && !revelado ? `<div class="opcoes">${opcoesDe(q).map((op,i) =>
        `<button class="btn-opcao" onclick="responderQuiz('${q.id}',${i})">${"ABCD"[i]}) ${esc(op)}</button>`).join("")}</div>`
      : `<p>${minha ? `Sua resposta: <b>${"ABCD"[minha.chosen_index]}) ${esc(opcoesDe(q)[minha.chosen_index] || "")}</b>` : "Você não respondeu este quiz."}</p>
        ${revelado ? `<p class="${minha && minha.is_correct ? "ponto-pego" : ""}">${minha && minha.is_correct
          ? `🎉 Você acertou!${Number(minha.points_awarded) > 0 ? ` +${fmtPontos(minha.points_awarded)} ponto` : ""}`
          : `Resposta certa: <b>${"ABCD"[q.correct_index]}) ${esc(opcoesDe(q)[q.correct_index] || "")}</b>`}</p>`
        : `<p class="meta">Resposta registrada ✅ — aguarde o professor revelar.</p>`}`}
      </div>`;
  });
  (temRecurso("enquete") ? inter.polls : []).filter(q => q.session_id === sessId && q.status === "aberta").forEach(q => {
    const meu = inter.pollVotes.find(v => v.poll_id === q.id && v.student_id === session.id);
    html += `<div class="item interacao"><h4>📊 Enquete rápida</h4><p><b>${esc(q.question)}</b></p>
      ${meu ? `<p>Seu voto: <b>${esc(opcoesDe(q)[meu.chosen_index] || "")}</b> ✅ Obrigado!</p>`
      : `<div class="opcoes">${opcoesDe(q).map((op,i) =>
        `<button class="btn-opcao" onclick="votarEnquete('${q.id}',${i})">${esc(op)}</button>`).join("")}</div>`}
      </div>`;
  });
  if (temRecurso("codigo")) html += snippetsHtml(sessId);
  if (!temRecurso("duvidas")) return html;
  const minhas = inter.doubts.filter(d => d.session_id === sessId);
  html += `<div class="item interacao"><h4>🙋 Fila de dúvidas</h4>
    <form class="form-comentario" onsubmit="return enviarDuvida(event,'${sessId}')">
      <input name="texto" maxlength="500" required placeholder="Escreva sua dúvida sem interromper a aula...">
      <button class="btn pequeno">Enviar dúvida</button></form>
    ${minhas.map(d => `<p class="meta">${d.status === "resolvida" ? "✅ Resolvida" : "⏳ Aguardando"} — ${esc(d.body)}</p>`).join("")}
    </div>`;
  return html;
}
function sessaoDemoAtiva(sessId) {
  const s = (db.class_sessions || []).find(x => x.id === sessId);
  return s && s.status === "ativa" ? s : null;
}
window.responderQuiz = async (quizId, idx) => {
  if (DEMO) {
    const q = (db.quizzes || []).find(x => x.id === quizId);
    if (!q || q.status !== "aberta" || !sessaoDemoAtiva(q.session_id))
      return alert("Esse quiz já fechou! 😅");
    if ((db.quiz_answers || []).some(a => a.quiz_id === quizId && a.student_id === session.id))
      return alert("Você já respondeu esse quiz! ✅");
    const certa = Number(q.correct_index) === idx;
    db.quiz_answers.push({id:uid(), quiz_id:quizId, student_id:session.id,
      student_name:session.name, chosen_index:idx, is_correct:certa,
      points_awarded:certa ? Number(q.points || 0) : 0, answered_at:new Date().toISOString()});
    saveDb();
  } else {
    const {error} = await sb.from("quiz_answers")
      .insert({quiz_id:quizId, student_id:session.id, chosen_index:idx});
    if (error) return alert("Não deu pra responder: talvez o quiz fechou ou você já respondeu. 😅");
  }
  viewAluno();
};
window.votarEnquete = async (pollId, idx) => {
  if (DEMO) {
    const q = (db.polls || []).find(x => x.id === pollId);
    if (!q || q.status !== "aberta" || !sessaoDemoAtiva(q.session_id))
      return alert("Essa enquete já fechou! 😅");
    if ((db.poll_votes || []).some(v => v.poll_id === pollId && v.student_id === session.id))
      return alert("Você já votou! ✅");
    db.poll_votes.push({id:uid(), poll_id:pollId, student_id:session.id,
      student_name:session.name, chosen_index:idx, created_at:new Date().toISOString()});
    saveDb();
  } else {
    const {error} = await sb.from("poll_votes")
      .insert({poll_id:pollId, student_id:session.id, chosen_index:idx});
    if (error) return alert("Não deu pra votar: talvez a enquete fechou ou você já votou. 😅");
  }
  viewAluno();
};
window.copiarCodigo = async id => {
  const texto = (window._snippets || {})[id] || "";
  try { await navigator.clipboard.writeText(texto); alert("Código copiado! 📋"); }
  catch(e) {
    const ta = document.createElement("textarea");
    ta.value = texto; document.body.appendChild(ta); ta.select();
    document.execCommand("copy"); ta.remove(); alert("Código copiado! 📋");
  }
};
window.enviarDuvida = (e, sessId) => {
  e.preventDefault();
  const texto = e.target.texto.value.trim();
  if (!texto) return false;
  (async () => {
    if (DEMO) {
      if (!sessaoDemoAtiva(sessId)) return alert("A aula já encerrou.");
      db.class_doubts.push({id:uid(), session_id:sessId, student_id:session.id,
        student_name:session.name, body:texto, status:"pendente",
        created_at:new Date().toISOString(), resolved_at:null});
      saveDb();
    } else {
      const {error} = await sb.from("class_doubts")
        .insert({session_id:sessId, student_id:session.id, body:texto});
      if (error) return alert("Não deu pra enviar a dúvida agora.");
    }
    viewAluno();
  })();
  return false;
};
/* ações do professor */
window.lancarQuiz = async (e, sessId) => {
  e.preventDefault();
  const f = e.target;
  const opcoes = [f.op0.value, f.op1.value, f.op2.value, f.op3.value]
    .map(x => x.trim()).filter(Boolean);
  if (opcoes.length < 2) return false, alert("Coloque pelo menos 2 alternativas.");
  const correta = Math.min(Number(f.correta.value), opcoes.length - 1);
  const dados = {session_id:sessId, question:f.pergunta.value.trim(), options:opcoes,
    correct_index:correta, points:Number(f.pontos.value), status:"aberta"};
  if (DEMO) { db.quizzes.push({id:uid(), ...dados, created_at:new Date().toISOString()}); saveDb(); }
  else {
    const {error} = await sb.from("quizzes").insert(dados);
    if (error) return false, alert("Não deu pra lançar o quiz. Você já rodou o interacoes-aula.sql no Supabase?");
  }
  viewAdmin(); return false;
};
window.revelarQuiz = async id => {
  if (DEMO) { const q = db.quizzes.find(x=>x.id===id); if (q) q.status = "revelada"; saveDb(); }
  else await sb.from("quizzes").update({status:"revelada", revealed_at:new Date().toISOString()}).eq("id", id);
  viewAdmin();
};
window.fecharQuiz = async id => {
  if (DEMO) { const q = db.quizzes.find(x=>x.id===id); if (q) q.status = "fechada"; saveDb(); }
  else await sb.from("quizzes").update({status:"fechada"}).eq("id", id);
  viewAdmin();
};
window.lancarEnquete = async (e, sessId) => {
  e.preventDefault();
  const f = e.target;
  const opcoes = [f.op0.value, f.op1.value, f.op2.value, f.op3.value]
    .map(x => x.trim()).filter(Boolean);
  if (opcoes.length < 2) return false, alert("Coloque pelo menos 2 opções.");
  const dados = {session_id:sessId, question:f.pergunta.value.trim(), options:opcoes, status:"aberta"};
  if (DEMO) { db.polls.push({id:uid(), ...dados, created_at:new Date().toISOString()}); saveDb(); }
  else {
    const {error} = await sb.from("polls").insert(dados);
    if (error) return false, alert("Não deu pra lançar a enquete. Você já rodou o interacoes-aula.sql?");
  }
  viewAdmin(); return false;
};
window.fecharEnquete = async id => {
  if (DEMO) { const q = db.polls.find(x=>x.id===id); if (q) q.status = "fechada"; saveDb(); }
  else await sb.from("polls").update({status:"fechada"}).eq("id", id);
  viewAdmin();
};
window.publicarCodigo = async (e, sessId) => {
  e.preventDefault();
  const f = e.target;
  const dados = {session_id:sessId, title:f.titulo.value.trim() || "Código da aula",
    content:f.codigo.value};
  if (DEMO) { db.live_snippets.push({id:uid(), ...dados, created_at:new Date().toISOString()}); saveDb(); }
  else {
    const {error} = await sb.from("live_snippets").insert(dados);
    if (error) return false, alert("Não deu pra publicar o código. Você já rodou o interacoes-aula.sql?");
  }
  viewAdmin(); return false;
};
window.resolverDuvida = async id => {
  if (DEMO) { const d = db.class_doubts.find(x=>x.id===id);
    if (d) { d.status = "resolvida"; d.resolved_at = new Date().toISOString(); } saveDb(); }
  else await sb.from("class_doubts")
    .update({status:"resolvida", resolved_at:new Date().toISOString()}).eq("id", id);
  viewAdmin();
};
function painelInteracoesAdmin(sessId) {
  const sessaoAtual = (aulaLive.todasSessoes || []).find(x => x.id === sessId);
  const ligado = chave => temRecurso(chave, sessaoAtual?.class_id);
  if (inter.indisponivel)
    return `<div class="item"><h4>🧠 Quiz · 📊 Enquete · 💻 Código · 🙋 Dúvidas</h4>
      <p>Para ativar, rode o arquivo <b>supabase/interacoes-aula.sql</b> no SQL Editor do Supabase (uma vez só).</p></div>`;
  const quizzes = inter.quizzes.filter(q => q.session_id === sessId);
  const polls = inter.polls.filter(q => q.session_id === sessId);
  const duvidas = inter.doubts.filter(d => d.session_id === sessId)
    .slice().sort((a,b) => (a.status === b.status
      ? String(a.created_at).localeCompare(String(b.created_at))
      : a.status === "pendente" ? -1 : 1));
  return `
  <div class="grid">
    ${ligado("quiz") ? `<form class="card" onsubmit="return lancarQuiz(event,'${sessId}')">
      <h3>🧠 Quiz relâmpago</h3>
      <label>Pergunta</label><input name="pergunta" required placeholder="Ex.: Qual comando imprime na tela em Python?">
      <label>Alternativa A</label><input name="op0" required>
      <label>Alternativa B</label><input name="op1" required>
      <label>Alternativa C (opcional)</label><input name="op2">
      <label>Alternativa D (opcional)</label><input name="op3">
      <label>Resposta certa</label>
      <select name="correta"><option value="0">A</option><option value="1">B</option>
      <option value="2">C</option><option value="3">D</option></select>
      <label>Ponto por acerto</label>
      <select name="pontos"><option value="0.25">+0,25</option><option value="0.5">+0,50</option>
      <option value="0">Sem ponto</option></select>
      <button class="btn" style="width:100%">Lançar quiz 🚀</button></form>` : ""}
    ${ligado("enquete") ? `<form class="card" onsubmit="return lancarEnquete(event,'${sessId}')">
      <h3>📊 Enquete rápida</h3>
      <label>Pergunta</label><input name="pergunta" required value="Vocês entenderam?">
      <label>Opção 1</label><input name="op0" required value="😀 Entendi!">
      <label>Opção 2</label><input name="op1" required value="😐 Mais ou menos">
      <label>Opção 3 (opcional)</label><input name="op2" value="😵 Não entendi">
      <label>Opção 4 (opcional)</label><input name="op3">
      <button class="btn" style="width:100%">Lançar enquete 📊</button></form>` : ""}
    ${ligado("codigo") ? `<form class="card" onsubmit="return publicarCodigo(event,'${sessId}')">
      <h3>💻 Código ao vivo</h3>
      <label>Título</label><input name="titulo" placeholder="Ex.: Exemplo de loop for">
      <label>Código / texto</label><textarea name="codigo" rows="7" required
        placeholder="Cole ou digite o código aqui..."></textarea>
      <button class="btn" style="width:100%">Publicar pra turma 💻</button></form>` : ""}
  </div>
  ${quizzes.map(q => { const resp = inter.quizAnswers.filter(a => a.quiz_id === q.id);
    return `<div class="item interacao"><h4>🧠 ${esc(q.question)}
      <span class="tag ${q.status==="aberta"?"pendente":"corrigida"}">${q.status}</span></h4>
      <p class="meta">${resp.length} resposta(s) · acerto vale +${fmtPontos(q.points)}</p>
      ${barrasOpcoes(opcoesDe(q), resp, q.status === "aberta" ? -1 : Number(q.correct_index))}
      <div class="acoes">
      ${q.status === "aberta" ? `<button class="btn pequeno" onclick="revelarQuiz('${q.id}')">👀 Revelar resposta</button>` : ""}
      ${q.status !== "fechada" ? `<button class="btn sec pequeno" onclick="fecharQuiz('${q.id}')">Fechar quiz</button>` : ""}
      </div></div>`; }).join("")}
  ${polls.map(q => { const votos = inter.pollVotes.filter(v => v.poll_id === q.id);
    return `<div class="item interacao"><h4>📊 ${esc(q.question)}
      <span class="tag ${q.status==="aberta"?"pendente":"corrigida"}">${q.status}</span></h4>
      <p class="meta">${votos.length} voto(s)</p>
      ${barrasOpcoes(opcoesDe(q), votos, -1)}
      ${q.status === "aberta" ? `<div class="acoes"><button class="btn sec pequeno" onclick="fecharEnquete('${q.id}')">Fechar enquete</button></div>` : ""}
      </div>`; }).join("")}
  ${snippetsHtml(sessId)}
  <h3>🙋 Fila de dúvidas (${duvidas.filter(d=>d.status==="pendente").length} aguardando)</h3>
  <div class="lista">${duvidas.map(d => `<div class="item">
    <h4>${d.status === "resolvida" ? "✅" : "🙋"} ${esc(d.student_name || "Aluno")}</h4>
    <p>${esc(d.body)}</p><p class="meta">${fmtHora(d.created_at)} · ${d.status}</p>
    ${d.status === "pendente" ? `<div class="acoes"><button class="btn pequeno" onclick="resolverDuvida('${d.id}')">Marcar resolvida ✅</button></div>` : ""}
    </div>`).join("") || `<div class="item">Nenhuma dúvida ainda.</div>`}</div>`;
}
function historicoAulaHtml(sessId) {
  const qs = inter.quizzes.filter(q => q.session_id === sessId);
  const ps = inter.polls.filter(q => q.session_id === sessId);
  const ss = inter.snippets.filter(x => x.session_id === sessId);
  const ds = inter.doubts.filter(d => d.session_id === sessId);
  if (!qs.length && !ps.length && !ss.length && !ds.length)
    return `<p class="meta">Nada publicado nesta aula.</p>`;
  return `<details><summary>Ver o que foi publicado nesta aula
    (${qs.length} quiz · ${ps.length} enquete · ${ss.length} código · ${ds.length} dúvida)</summary>
    ${qs.map(q => `<p class="meta">🧠 ${esc(q.question)} — ${inter.quizAnswers.filter(a=>a.quiz_id===q.id).length} resposta(s), certa: ${"ABCD"[q.correct_index]}) ${esc(opcoesDe(q)[q.correct_index] || "")}</p>`).join("")}
    ${ps.map(q => `<p class="meta">📊 ${esc(q.question)} — ${inter.pollVotes.filter(v=>v.poll_id===q.id).length} voto(s)</p>`).join("")}
    ${ss.map(x => `<p class="meta">💻 ${esc(x.title || "Código da aula")}</p><pre class="codigo">${esc(x.content)}</pre>`).join("")}
    ${ds.map(d => `<p class="meta">🙋 ${esc(d.student_name || "Aluno")}: ${esc(d.body)} (${d.status})</p>`).join("")}
    </details>`;
}

/* ---------- recursos liga/desliga por turma ----------
   Nem toda escola/turma usa tudo (ex.: banco de códigos não é pra
   6º ano; pré-1 não usa entregas). Sem configuração salva, tudo
   vem LIGADO. SQL: supabase/recursos-por-turma.sql. */
const RECURSOS = [
  ["mural_social","📌 Mural social (curtir e comentar)"],
  ["entregas","📤 Prazos e entregas de projetos"],
  ["aula_vivo","🔴 Aula ao vivo + ponto surpresa"],
  ["quiz","🧠 Quiz relâmpago"],
  ["enquete","📊 Enquete rápida"],
  ["codigo","💻 Código ao vivo + banco de códigos"],
  ["duvidas","🙋 Fila de dúvidas"],
  ["cronograma","🗓️ Cronograma por bimestre"],
  ["diario","📓 Diário de bordo"],
  ["missoes","🎯 Missões semanais"],
  ["evolucao","📈 Minha evolução"],
  ["perfil","🦸 Perfil do aluno (herói + bio)"]
];
let featuresTurmas = [], featuresIndisponivel = false;
async function carregarFeatures() {
  featuresTurmas = []; featuresIndisponivel = false;
  if (!session) return;
  if (DEMO) {
    featuresTurmas = (db.class_features || []).filter(x =>
      session.role === "admin" || x.class_id === session.class_id);
  } else {
    const {data, error} = await sb.from("class_features").select("*");
    if (error) { featuresIndisponivel = true; return; }
    featuresTurmas = data || [];
  }
}
function temRecurso(chave, classId) {
  if (featuresIndisponivel) return true;
  const cfg = featuresTurmas.find(x => x.class_id === (classId ?? session?.class_id));
  if (!cfg || !cfg.features || cfg.features[chave] === undefined) return true;
  return cfg.features[chave] !== false;
}
const PRESETS_RECURSOS = {
  iniciais: {mural_social:false, entregas:false, aula_vivo:true, quiz:true,
    enquete:true, codigo:false, duvidas:false, cronograma:true,
    diario:false, missoes:true, evolucao:false, perfil:true},
  fundamental: {mural_social:true, entregas:true, aula_vivo:true, quiz:true,
    enquete:true, codigo:false, duvidas:true, cronograma:true,
    diario:true, missoes:true, evolucao:true, perfil:true},
  medio: {mural_social:true, entregas:true, aula_vivo:true, quiz:true,
    enquete:true, codigo:true, duvidas:true, cronograma:true,
    diario:true, missoes:true, evolucao:true, perfil:true},
  tudo: {}
};
let turmaRecursos = null;
function recursosAdminHtml(classes, nomeEscola) {
  if (!classes.length) return `<div class="item">Cadastre uma turma antes, na aba Cadastros.</div>`;
  if (!turmaRecursos || !classes.some(c => c.id === turmaRecursos))
    turmaRecursos = classes[0].id;
  const turma = classes.find(c => c.id === turmaRecursos);
  return `${featuresIndisponivel ? `<div class="item"><p>Para salvar de verdade, rode o arquivo
    <b>supabase/recursos-por-turma.sql</b> no SQL Editor do Supabase (uma vez só).</p></div>` : ""}
  <div class="item"><h4>⚙️ Recursos por escola/turma</h4>
    <p class="meta">Ligue só o que cada turma usa. O aluno só vê as abas e recursos ligados
    pra turma dele. Sem configuração, vem tudo ligado.</p>
    <label>Escola — Turma</label>
    <select style="max-width:420px" onchange="turmaRecursos=this.value;viewAdmin()">
      ${classes.map(c=>`<option value="${c.id}" ${c.id===turmaRecursos?"selected":""}>${esc(nomeEscola(c.school_id))} — ${esc(c.name)}</option>`).join("")}
    </select>
    <p class="meta">Atalhos prontos pra <b>${esc(turma.name)}</b>:</p>
    <div class="acoes">
      <button class="btn sec pequeno" onclick="aplicarPresetRecursos('iniciais')">🧸 Pré / anos iniciais</button>
      <button class="btn sec pequeno" onclick="aplicarPresetRecursos('fundamental')">📚 Fundamental II (6º–9º)</button>
      <button class="btn sec pequeno" onclick="aplicarPresetRecursos('medio')">🎓 Ensino médio técnico</button>
      <button class="btn sec pequeno" onclick="aplicarPresetRecursos('tudo')">✅ Tudo ligado</button>
    </div>
    <div class="recursos-lista">
    ${RECURSOS.map(([chave, rotulo]) => `
      <label class="recurso-toggle">
        <span>${rotulo}</span>
        <input type="checkbox" ${temRecurso(chave, turmaRecursos) ? "checked" : ""}
          onchange="alternarRecurso('${chave}', this.checked)">
        <span class="interruptor" aria-hidden="true"></span>
      </label>`).join("")}
    </div></div>`;
}
async function salvarFeaturesTurma(classId, features) {
  const turma = (window._admin.classes || []).find(c => c.id === classId);
  if (DEMO) {
    const atual = (db.class_features || []).find(x => x.class_id === classId);
    if (atual) atual.features = features;
    else db.class_features.push({id:uid(), class_id:classId,
      school_id:turma?.school_id, features});
    saveDb();
  } else {
    const {error} = await sb.from("class_features").upsert(
      {class_id:classId, school_id:turma?.school_id, features,
       updated_at:new Date().toISOString()}, {onConflict:"class_id"});
    if (error) return alert("Não deu pra salvar. Você já rodou o recursos-por-turma.sql?");
  }
  await carregarFeatures();
}
window.alternarRecurso = async (chave, ligado) => {
  const cfg = featuresTurmas.find(x => x.class_id === turmaRecursos);
  const features = {...(cfg?.features || {}), [chave]: ligado};
  await salvarFeaturesTurma(turmaRecursos, features);
  viewAdmin();
};
window.aplicarPresetRecursos = async nome => {
  await salvarFeaturesTurma(turmaRecursos, {...PRESETS_RECURSOS[nome]});
  viewAdmin();
};

/* ---------- perfil do aluno: herói + bio + curtidas ----------
   Avatar é emoji + nome + cor (sem imagens oficiais com copyright).
   Colegas da MESMA escola/turma veem e curtem o perfil; sem
   mensagens entre alunos. SQL: supabase/perfil-aluno.sql. */
const HEROIS = [
  // Marvel
  ["homem-aranha","🕷️","Homem-Aranha","#dc2626","Marvel"],
  ["homem-de-ferro","🤖","Homem de Ferro","#b45309","Marvel"],
  ["capitao-america","🛡️","Capitão América","#2563eb","Marvel"],
  ["thor","🔨","Thor","#64748b","Marvel"],
  ["hulk","💪","Hulk","#16a34a","Marvel"],
  ["viuva-negra","🕸️","Viúva Negra","#111827","Marvel"],
  ["pantera-negra","🐾","Pantera Negra","#6d28d9","Marvel"],
  ["doutor-estranho","✨","Doutor Estranho","#ea580c","Marvel"],
  ["feiticeira-escarlate","🔮","Feiticeira Escarlate","#be123c","Marvel"],
  ["capita-marvel","🌟","Capitã Marvel","#ca8a04","Marvel"],
  ["deadpool","⚔️","Deadpool","#991b1b","Marvel"],
  ["wolverine","🐺","Wolverine","#eab308","Marvel"],
  ["tempestade","⛈️","Tempestade","#0369a1","Marvel"],
  ["groot","🌳","Groot","#65a30d","Marvel"],
  ["rocket","🦝","Rocket","#78716c","Marvel"],
  ["miles-morales","🕷️","Miles Morales","#1f2937","Marvel"],
  ["gaviao-arqueiro","🏹","Gavião Arqueiro","#7c3aed","Marvel"],
  ["homem-formiga","🐜","Homem-Formiga","#dc2626","Marvel"],
  // DC
  ["batman","🦇","Batman","#1e293b","DC"],
  ["superman","🦸","Superman","#1d4ed8","DC"],
  ["mulher-maravilha","⭐","Mulher-Maravilha","#b91c1c","DC"],
  ["flash","⚡","Flash","#dc2626","DC"],
  ["aquaman","🌊","Aquaman","#0891b2","DC"],
  ["lanterna-verde","💚","Lanterna Verde","#15803d","DC"],
  ["ciborgue","🦾","Ciborgue","#475569","DC"],
  ["shazam","⚡","Shazam","#f59e0b","DC"],
  ["arqueiro-verde","🏹","Arqueiro Verde","#166534","DC"],
  ["supergirl","🌠","Supergirl","#2563eb","DC"],
  ["robin","🐦","Robin","#dc2626","DC"],
  ["batgirl","🦇","Batgirl","#7c2d12","DC"],
  ["cacadora","🎯","Caçadora","#6d28d9","DC"],
  ["zatanna","🎩","Zatanna","#312e81","DC"],
  ["besouro-azul","🪲","Besouro Azul","#1e40af","DC"],
  ["mulher-gaviao","🦅","Mulher-Gavião","#92400e","DC"],
  ["martian","👽","Caçador de Marte","#166534","DC"],
  ["starfire","🔥","Estelar","#ea580c","DC"]
];
const heroiDe = chave => HEROIS.find(h => h[0] === chave) || HEROIS[0];
let perfis = [], perfilLikes = [], perfilIndisponivel = false;
async function carregarPerfis() {
  perfis = []; perfilLikes = []; perfilIndisponivel = false;
  if (!session) return;
  if (DEMO) {
    perfis = (db.student_profiles || []).filter(x => session.role === "admin"
      || (x.school_id === session.school_id && x.class_id === session.class_id));
    const ids = perfis.map(x => x.student_id);
    perfilLikes = (db.profile_likes || []).filter(x => ids.includes(x.profile_student_id));
  } else {
    const [a, b] = await Promise.all([
      sb.from("student_profiles").select("*"),
      sb.from("profile_likes").select("*")
    ]);
    if (a.error || b.error) { perfilIndisponivel = true; return; }
    perfis = a.data || []; perfilLikes = b.data || [];
  }
}
function avatarHtml(chave, grande) {
  const [, emoji, nome, cor] = heroiDe(chave);
  return `<span class="avatar-heroi ${grande ? "grande" : ""}"
    style="background:${cor}" title="${esc(nome)}" aria-label="${esc(nome)}">${emoji}</span>`;
}
function cardPerfilHtml(perfil, admin) {
  const [, , nomeHeroi, , universo] = heroiDe(perfil.avatar_hero);
  const likes = perfilLikes.filter(l => l.profile_student_id === perfil.student_id);
  const euCurti = likes.some(l => l.liker_id === session.id);
  const meu = perfil.student_id === session.id;
  return `<div class="item perfil-card">${avatarHtml(perfil.avatar_hero, true)}
    <h4>${esc(perfil.student_name || "Aluno")} ${meu ? '<span class="tag corrigida">você</span>' : ""}</h4>
    <p class="meta">${esc(nomeHeroi)} · ${universo}</p>
    <p>${perfil.bio ? esc(perfil.bio) : '<span class="meta">Ainda sem bio.</span>'}</p>
    <div class="acoes">
      ${!meu && !admin ? `<button class="btn-curtir ${euCurti ? "curtido" : ""}"
        onclick="curtirPerfil('${perfil.student_id}')">${euCurti ? "❤️" : "🤍"} Curtir perfil · ${likes.length}</button>`
        : `<span class="meta">❤️ ${likes.length} curtida(s)</span>`}
      ${admin && perfil.bio ? `<button class="btn perigo pequeno"
        onclick="moderarBio('${perfil.student_id}')">Apagar bio (moderar)</button>` : ""}
    </div></div>`;
}
function perfilAlunoHtml() {
  if (perfilIndisponivel)
    return `<div class="item"><p>Para ativar, rode o arquivo <b>supabase/perfil-aluno.sql</b> no SQL Editor do Supabase (uma vez só).</p></div>`;
  const meu = perfis.find(x => x.student_id === session.id);
  const colegas = perfis.filter(x => x.student_id !== session.id);
  return `<form class="card form" style="max-width:760px" onsubmit="return salvarPerfil(event)">
    <h3>🦸 Meu perfil</h3>
    <p class="meta">Escolha seu herói e conte um pouco sobre você.
    Seus colegas de turma podem ver seu perfil e curtir — sem mensagens, só curtida. ❤️</p>
    ${["Marvel","DC"].map(universo => `<label>Heróis ${universo}</label>
      <div class="grade-herois">${HEROIS.filter(h => h[4] === universo).map(([chave, emoji, nome, cor]) => `
        <label class="opcao-heroi">
          <input type="radio" name="heroi" value="${chave}"
            ${(meu?.avatar_hero || "homem-aranha") === chave ? "checked" : ""}>
          <span class="avatar-heroi" style="background:${cor}">${emoji}</span>
          <small>${esc(nome)}</small>
        </label>`).join("")}</div>`).join("")}
    <label>Sua bio</label>
    <textarea name="bio" rows="4" maxlength="500"
      placeholder="Fale um pouco sobre você e por que escolheu esse herói...">${esc(meu?.bio || "")}</textarea>
    <button class="btn" style="width:100%">Salvar meu perfil 🦸</button></form>
    <h3>Perfis da minha turma</h3>
    <div class="grid">${(meu ? [meu, ...colegas] : colegas)
      .map(x => cardPerfilHtml(x, false)).join("")
      || `<div class="item">Nenhum colega criou perfil ainda.</div>`}</div>`;
}
window.salvarPerfil = async e => {
  e.preventDefault(); const f = e.target;
  const dados = {avatar_hero:f.heroi.value, bio:f.bio.value.trim() || null};
  if (DEMO) {
    const atual = (db.student_profiles || []).find(x => x.student_id === session.id);
    if (atual) Object.assign(atual, dados);
    else db.student_profiles.push({student_id:session.id, school_id:session.school_id,
      class_id:session.class_id, student_name:session.name, ...dados});
    saveDb();
  } else {
    const {error} = await sb.from("student_profiles").upsert(
      {student_id:session.id, school_id:session.school_id,
       class_id:session.class_id, student_name:session.name, ...dados,
       updated_at:new Date().toISOString()}, {onConflict:"student_id"});
    if (error) return false, alert("Não deu pra salvar o perfil agora.");
  }
  viewAluno(); return false;
};
window.curtirPerfil = async perfilId => {
  if (DEMO) {
    const i = (db.profile_likes || []).findIndex(x =>
      x.profile_student_id === perfilId && x.liker_id === session.id);
    if (i >= 0) db.profile_likes.splice(i, 1);
    else db.profile_likes.push({id:uid(), profile_student_id:perfilId,
      liker_id:session.id, created_at:new Date().toISOString()});
    saveDb();
  } else {
    const euCurti = perfilLikes.some(l =>
      l.profile_student_id === perfilId && l.liker_id === session.id);
    const {error} = euCurti
      ? await sb.from("profile_likes").delete()
          .eq("profile_student_id", perfilId).eq("liker_id", session.id)
      : await sb.from("profile_likes")
          .insert({profile_student_id:perfilId, liker_id:session.id});
    if (error) return alert("Não deu pra curtir agora.");
  }
  viewAluno();
};
function perfisAdminHtml(classes, nomeEscola) {
  if (perfilIndisponivel)
    return `<div class="item"><p>Para ativar, rode o arquivo <b>supabase/perfil-aluno.sql</b> no SQL Editor do Supabase (uma vez só).</p></div>`;
  return `<p class="meta">Todos os perfis dos alunos. Se alguma bio for inadequada,
    apague com o botão de moderação.</p>
    <div class="grid">${perfis.map(x => {
      const turma = classes.find(c => c.id === x.class_id);
      return cardPerfilHtml(x, true).replace("</h4>",
        `</h4><p class="meta">${esc(nomeEscola(x.school_id))} — ${esc(turma?.name || "")}</p>`);
    }).join("") || `<div class="item">Nenhum aluno criou perfil ainda.</div>`}</div>`;
}
window.moderarBio = async perfilId => {
  if (!confirm("Apagar a bio deste aluno?")) return;
  if (DEMO) {
    const x = (db.student_profiles || []).find(p => p.student_id === perfilId);
    if (x) x.bio = null;
    saveDb();
  } else {
    const {error} = await sb.from("student_profiles")
      .update({bio:null}).eq("student_id", perfilId);
    if (error) return alert("Não deu pra apagar a bio agora.");
  }
  viewAdmin();
};

/* ---------- cronograma, diário, códigos, missões, evolução ----------
   SQL: supabase/cronograma-e-mais.sql (RLS por escola/turma).
   Banco de códigos reaproveita live_snippets (código ao vivo salvo). */
let extra = {plans:[], items:[], journal:[], missions:[], missionSubs:[], indisponivel:false};
async function carregarExtras() {
  extra = {plans:[], items:[], journal:[], missions:[], missionSubs:[], indisponivel:false};
  if (!session) return;
  if (DEMO) {
    const minha = x => session.role === "admin"
      || (x.school_id === session.school_id && (!x.class_id || x.class_id === session.class_id));
    extra.plans = (db.bimester_plans || []).filter(minha);
    const pIds = extra.plans.map(x => x.id);
    extra.items = (db.plan_items || []).filter(x => pIds.includes(x.plan_id));
    extra.journal = (db.journal_entries || []).filter(x =>
      session.role === "admin" ? true : x.student_id === session.id);
    extra.missions = (db.missions || []).filter(minha);
    const mIds = extra.missions.map(x => x.id);
    extra.missionSubs = (db.mission_submissions || []).filter(x =>
      mIds.includes(x.mission_id) && (session.role === "admin" || x.student_id === session.id));
  } else {
    const [pl, it, jo, mi, ms] = await Promise.all([
      sb.from("bimester_plans").select("*").order("bimester"),
      sb.from("plan_items").select("*").order("week_number"),
      sb.from("journal_entries").select("*").order("created_at", {ascending:false}),
      sb.from("missions").select("*").order("due_date"),
      sb.from("mission_submissions").select("*").order("created_at", {ascending:false})
    ]);
    if (pl.error || it.error || jo.error || mi.error || ms.error) {
      extra.indisponivel = true; return;
    }
    extra.plans = pl.data || []; extra.items = it.data || [];
    extra.journal = jo.data || []; extra.missions = mi.data || [];
    extra.missionSubs = ms.data || [];
  }
}
const avisoExtras = () => extra.indisponivel
  ? `<div class="item"><p>Para ativar, rode o arquivo <b>supabase/cronograma-e-mais.sql</b> no SQL Editor do Supabase (uma vez só).</p></div>` : "";
function itemAtualDoPlano(plan, item) {
  if (!plan.starts_on) return false;
  const dia = d => { const x = new Date(d); x.setHours(0,0,0,0); return x; };
  const ini = dia(plan.starts_on + "T12:00:00");
  const hojeDia = dia(new Date());
  const semanaAtual = Math.floor((hojeDia - ini) / (7 * 864e5)) + 1;
  return semanaAtual >= 1 && Number(item.week_number) === semanaAtual;
}
function cronogramaHtml(admin, classes, nomeEscola) {
  if (extra.indisponivel) return avisoExtras();
  const planos = extra.plans.slice().sort((a,b) =>
    String(a.class_id).localeCompare(String(b.class_id)) || a.bimester - b.bimester);
  let html = "";
  if (admin) {
    html += `<div class="grid">
      <form class="card" onsubmit="return criarBimestre(event)"><h3>+ Bimestre</h3>
        <label>Turma</label><select name="turma">${classes.map(c=>`<option value="${c.id}">${esc(nomeEscola(c.school_id))} — ${esc(c.name)}</option>`).join("")}</select>
        <label>Bimestre</label><select name="bimestre">${[1,2,3,4].map(n=>`<option value="${n}">${n}º bimestre</option>`).join("")}</select>
        <label>Título</label><input name="titulo" placeholder="Ex.: Fundamentos de programação">
        <label>Início</label><input name="inicio" type="date">
        <label>Fim</label><input name="fim" type="date">
        <button class="btn" style="width:100%">Criar bimestre</button></form>
      <form class="card" onsubmit="return adicionarItemPlano(event)"><h3>+ Semana / conteúdo</h3>
        <label>Bimestre</label><select name="plano">${planos.map(pl=>`<option value="${pl.id}">${pl.bimester}º bim. — ${esc(classes.find(c=>c.id===pl.class_id)?.name || "")} ${esc(pl.title || "")}</option>`).join("")}</select>
        <label>Semana</label><input name="semana" type="number" min="1" max="30" value="1" required>
        <label>Título</label><input name="titulo" required placeholder="Ex.: Variáveis e tipos">
        <label>Conteúdo / o que vai rolar</label><textarea name="conteudo" rows="3"></textarea>
        <label>Tipo</label><select name="tipo"><option value="conteudo">📚 Conteúdo</option>
        <option value="entrega">📤 Entrega</option><option value="prova">📝 Prova</option></select>
        <label>Data (entrega/prova)</label><input name="data" type="date">
        <button class="btn" style="width:100%" ${planos.length ? "" : "disabled"}>Adicionar ao cronograma</button></form>
    </div>`;
  }
  if (!planos.length)
    return html + `<div class="item">Nenhum cronograma ainda.${admin ? " Crie o 1º bimestre acima 👆" : " O professor ainda não publicou."}</div>`;
  html += planos.map(pl => {
    const itens = extra.items.filter(i => i.plan_id === pl.id)
      .slice().sort((a,b) => a.week_number - b.week_number);
    const turma = classes.find(c => c.id === pl.class_id);
    return `<div class="item" style="margin-top:16px">
      <h4>🗓️ ${pl.bimester}º bimestre ${pl.title ? "— " + esc(pl.title) : ""}
      ${admin && turma ? `<span class="meta">· ${esc(nomeEscola(pl.school_id))} — ${esc(turma.name)}</span>` : ""}</h4>
      ${pl.starts_on ? `<p class="meta">${fmtData(pl.starts_on)} até ${fmtData(pl.ends_on)}</p>` : ""}
      <div class="linha-tempo">${itens.map(i => {
        const atual = itemAtualDoPlano(pl, i);
        const icone = i.kind === "entrega" ? "📤" : i.kind === "prova" ? "📝" : "📚";
        return `<div class="tempo-item ${atual ? "atual" : ""}">
          <span class="tempo-ponto">${atual ? "📍" : "•"}</span>
          <div><b>Semana ${i.week_number} · ${icone} ${esc(i.title)}</b>
          ${atual ? `<span class="tag corrigida">você está aqui</span>` : ""}
          ${i.content ? `<p>${esc(i.content)}</p>` : ""}
          ${i.due_date ? `<p class="meta">📅 ${fmtData(i.due_date)}</p>` : ""}
          ${admin ? `<button class="btn-excluir-comentario" onclick="excluirItemPlano('${i.id}')">Excluir</button>` : ""}
          </div></div>`;
      }).join("") || `<p class="meta">Nenhuma semana cadastrada ainda.</p>`}</div>
      ${admin ? `<div class="acoes"><button class="btn perigo pequeno" onclick="excluirBimestre('${pl.id}')">Excluir bimestre</button></div>` : ""}
    </div>`;
  }).join("");
  return html;
}
window.criarBimestre = async e => {
  e.preventDefault(); const f = e.target;
  const turma = (window._admin.classes || []).find(c => c.id === f.turma.value);
  const dados = {school_id:turma.school_id, class_id:turma.id,
    bimester:Number(f.bimestre.value), title:f.titulo.value.trim() || null,
    starts_on:f.inicio.value || null, ends_on:f.fim.value || null};
  if (DEMO) {
    if ((db.bimester_plans || []).some(x => x.class_id === turma.id && x.bimester === dados.bimester))
      return false, alert("Essa turma já tem esse bimestre. Adicione semanas nele ou escolha outro.");
    db.bimester_plans.push({id:uid(), ...dados, created_at:new Date().toISOString()}); saveDb();
  } else {
    const {error} = await sb.from("bimester_plans").insert(dados);
    if (error) return false, alert("Não deu pra criar (talvez esse bimestre já exista nessa turma).");
  }
  viewAdmin(); return false;
};
window.adicionarItemPlano = async e => {
  e.preventDefault(); const f = e.target;
  const dados = {plan_id:f.plano.value, week_number:Number(f.semana.value),
    title:f.titulo.value.trim(), content:f.conteudo.value.trim() || null,
    kind:f.tipo.value, due_date:f.data.value || null};
  if (DEMO) { db.plan_items.push({id:uid(), ...dados}); saveDb(); }
  else { const {error} = await sb.from("plan_items").insert(dados);
    if (error) return false, alert("Não deu pra adicionar o item."); }
  viewAdmin(); return false;
};
window.excluirItemPlano = async id => {
  if (!confirm("Excluir este item do cronograma?")) return;
  if (DEMO) { db.plan_items = db.plan_items.filter(x => x.id !== id); saveDb(); }
  else await sb.from("plan_items").delete().eq("id", id);
  viewAdmin();
};
window.excluirBimestre = async id => {
  if (!confirm("Excluir este bimestre e todas as semanas dele?")) return;
  if (DEMO) { db.bimester_plans = db.bimester_plans.filter(x => x.id !== id);
    db.plan_items = db.plan_items.filter(x => x.plan_id !== id); saveDb(); }
  else await sb.from("bimester_plans").delete().eq("id", id);
  viewAdmin();
};
/* diário de bordo */
function diarioAlunoHtml() {
  if (extra.indisponivel) return avisoExtras();
  const sessoes = (aulaLive.minhasSessoes || []).slice(0, 20);
  const meus = extra.journal.filter(j => j.student_id === session.id);
  return `<form class="card form" style="max-width:640px" onsubmit="return salvarDiario(event)">
    <h3>📓 Diário de bordo</h3>
    <p class="meta">Registro curtinho de cada aula: o que você aprendeu, o que fez, onde travou.</p>
    <label>Aula</label><select name="sessao" required>
      ${sessoes.map(s=>`<option value="${s.id}">${rotuloAula(s)} · ${fmtData(s.started_at)}</option>`).join("")}
    </select>
    <label>Como foi a aula pra você?</label>
    <textarea name="texto" rows="4" maxlength="1000" required
      placeholder="Hoje eu aprendi..."></textarea>
    <button class="btn" style="width:100%" ${sessoes.length ? "" : "disabled"}>Salvar no diário</button>
    ${sessoes.length ? "" : `<p class="meta">Quando o professor iniciar uma aula, ela aparece aqui.</p>`}</form>
    <div class="lista">${meus.map(j=>`<div class="item">
      <h4>📓 ${j.lesson_number ? "Aula " + j.lesson_number : "Aula"} <span class="meta">${fmtData(j.created_at)}</span></h4>
      <p>${esc(j.body)}</p></div>`).join("") || `<div class="item">Nenhum registro ainda.</div>`}</div>`;
}
window.salvarDiario = async e => {
  e.preventDefault(); const f = e.target;
  const sess = (aulaLive.minhasSessoes || []).find(s => s.id === f.sessao.value);
  const dados = {session_id:f.sessao.value, school_id:session.school_id,
    class_id:session.class_id, lesson_number:sess?.lesson_number || null,
    body:f.texto.value.trim()};
  if (DEMO) {
    const atual = db.journal_entries.find(j =>
      j.session_id === dados.session_id && j.student_id === session.id);
    if (atual) atual.body = dados.body;
    else db.journal_entries.unshift({id:uid(), student_id:session.id,
      student_name:session.name, ...dados, created_at:new Date().toISOString()});
    saveDb();
  } else {
    const {error} = await sb.from("journal_entries")
      .upsert({student_id:session.id, ...dados}, {onConflict:"session_id,student_id"});
    if (error) return false, alert("Não deu pra salvar o diário agora.");
  }
  viewAluno(); return false;
};
let filtroDiario = "todas";
function diarioAdminHtml(classes, nomeEscola) {
  if (extra.indisponivel) return avisoExtras();
  const lista = extra.journal.filter(j => filtroDiario === "todas" || j.class_id === filtroDiario);
  return `<div class="acoes"><select style="max-width:340px;margin:0"
    onchange="filtroDiario=this.value;viewAdmin()">
    <option value="todas" ${filtroDiario==="todas"?"selected":""}>Todas as turmas</option>
    ${classes.map(c=>`<option value="${c.id}" ${filtroDiario===c.id?"selected":""}>${esc(nomeEscola(c.school_id))} — ${esc(c.name)}</option>`).join("")}
    </select></div>
    <div class="lista" style="margin-top:14px">${lista.map(j=>`<div class="item">
      <h4>📓 ${esc(j.student_name || "Aluno")} · ${j.lesson_number ? "Aula " + j.lesson_number : "Aula"}
      <span class="meta">${esc(classes.find(c=>c.id===j.class_id)?.name || "")} · ${fmtData(j.created_at)}</span></h4>
      <p>${esc(j.body)}</p></div>`).join("")
      || `<div class="item">Nenhum registro de diário ainda.</div>`}</div>`;
}
/* banco de códigos pesquisável */
function codigosHtml(admin, classes, nomeEscola) {
  const sessaoDe = id => (aulaLive.todasSessoes || aulaLive.minhasSessoes || [])
    .find(s => s.id === id) || (aulaLive.minhasSessoes || []).find(s => s.id === id);
  window._codigos = inter.snippets.map(x => {
    const sess = sessaoDe(x.session_id);
    return {...x, rotulo:(sess ? rotuloAula(sess) + " · " : "")
      + (admin && sess ? (classes.find(c=>c.id===sess.class_id)?.name || "") + " · " : "")
      + fmtData(x.created_at)};
  });
  return `<div class="item"><h4>💻 Banco de códigos ${admin ? "" : "da turma"}</h4>
    <p class="meta">Todos os códigos publicados nas aulas, salvos pra consultar quando quiser.</p>
    <input id="buscaCodigo" placeholder="🔎 Pesquisar por título ou trecho do código..."
      oninput="filtrarCodigos(this.value)">
    <div id="listaCodigos">${listaCodigosHtml("")}</div></div>`;
}
function listaCodigosHtml(q) {
  const termo = q.trim().toLowerCase();
  const lista = (window._codigos || []).filter(x => !termo
    || (x.title || "").toLowerCase().includes(termo)
    || x.content.toLowerCase().includes(termo));
  window._snippets = Object.fromEntries(lista.map(x => [x.id, x.content]));
  return lista.length ? lista.map(x => `<div class="item" style="margin-top:12px">
    <h4>💻 ${esc(x.title || "Código da aula")} <span class="meta">${esc(x.rotulo)}</span></h4>
    <pre class="codigo">${esc(x.content)}</pre>
    <div class="acoes"><button class="btn sec pequeno" onclick="copiarCodigo('${x.id}')">📋 Copiar código</button></div>
    </div>`).join("") : `<p class="meta">Nenhum código encontrado.</p>`;
}
window.filtrarCodigos = q => { const el = $("#listaCodigos"); if (el) el.innerHTML = listaCodigosHtml(q); };
/* missões semanais */
function missoesAlunoHtml() {
  if (extra.indisponivel) return avisoExtras();
  if (!extra.missions.length) return `<div class="item">Nenhuma missão no momento. 🎯</div>`;
  return `<div class="lista">${extra.missions.map(m => {
    const minha = extra.missionSubs.find(x => x.mission_id === m.id && x.student_id === session.id);
    return `<div class="item"><h4>🎯 ${esc(m.title)}
      <span class="tag corrigida">vale +${fmtPontos(m.points)}</span>
      <span class="tag ${m.status==="aberta"?"pendente":"atrasada"}">${m.status}</span></h4>
      <p>${esc(m.description || "")}</p>
      ${m.due_date ? `<p class="meta">📅 Prazo: <b>${fmtData(m.due_date)}</b></p>` : ""}
      ${minha ? `<p>Status da sua entrega: <b>${minha.status}</b>
        ${minha.status === "aprovada" ? `· +${fmtPontos(minha.points_awarded)} ponto 🎉` : ""}
        ${minha.feedback ? `<br>💬 ${esc(minha.feedback)}` : ""}</p>`
      : m.status === "aberta" ? `<form onsubmit="return entregarMissao(event,'${m.id}')">
        <label>Conte como você cumpriu a missão</label>
        <textarea name="descricao" rows="3" required></textarea>
        <label>Link (opcional)</label><input name="link" type="url" placeholder="https://...">
        <button class="btn pequeno">Entregar missão 🎯</button></form>`
      : `<p class="meta">Missão fechada.</p>`}
      </div>`;
  }).join("")}</div>`;
}
window.entregarMissao = async (e, missionId) => {
  e.preventDefault(); const f = e.target;
  const dados = {mission_id:missionId, description:f.descricao.value.trim(),
    link:f.link.value.trim() || null};
  if (DEMO) {
    if ((db.mission_submissions || []).some(x =>
      x.mission_id === missionId && x.student_id === session.id))
      return false, alert("Você já entregou essa missão! ✅");
    db.mission_submissions.unshift({id:uid(), student_id:session.id,
      student_name:session.name, status:"pendente", points_awarded:0,
      feedback:null, ...dados, created_at:new Date().toISOString()});
    saveDb();
  } else {
    const {error} = await sb.from("mission_submissions")
      .insert({student_id:session.id, ...dados});
    if (error) return false, alert("Não deu pra entregar: talvez você já entregou ou a missão fechou.");
  }
  viewAluno(); return false;
};
function missoesAdminHtml(classes, nomeEscola) {
  if (extra.indisponivel) return avisoExtras();
  return `<form class="card form" style="max-width:640px" onsubmit="return criarMissao(event)">
    <h3>🎯 Nova missão / desafio semanal</h3>
    <label>Turma</label><select name="turma">${classes.map(c=>`<option value="${c.id}">${esc(nomeEscola(c.school_id))} — ${esc(c.name)}</option>`).join("")}</select>
    <label>Título</label><input name="titulo" required placeholder="Ex.: Desafio: crie um semáforo no Tinkercad">
    <label>Descrição</label><textarea name="descricao" rows="3"></textarea>
    <label>Pontos</label><select name="pontos"><option value="0.25">+0,25</option>
    <option value="0.5">+0,50</option><option value="1">+1,00</option></select>
    <label>Prazo</label><input name="prazo" type="date">
    <button class="btn" style="width:100%">Publicar missão 🎯</button></form>
    <div class="lista">${extra.missions.map(m => {
      const subs = extra.missionSubs.filter(x => x.mission_id === m.id);
      return `<div class="item"><h4>🎯 ${esc(m.title)}
        <span class="tag corrigida">+${fmtPontos(m.points)}</span>
        <span class="tag ${m.status==="aberta"?"pendente":"atrasada"}">${m.status}</span></h4>
        <p class="meta">${esc(nomeEscola(m.school_id))} — ${esc(classes.find(c=>c.id===m.class_id)?.name || "")}
        ${m.due_date ? " · prazo " + fmtData(m.due_date) : ""} · ${subs.length} entrega(s)</p>
        <p>${esc(m.description || "")}</p>
        ${subs.map(x => `<div class="comentario"><b>${esc(x.student_name || "Aluno")}</b>
          <span class="tag ${x.status==="aprovada"?"corrigida":x.status==="recusada"?"atrasada":"pendente"}">${x.status}</span>
          <p>${esc(x.description || "")}</p>
          ${x.link ? `<p class="meta">🔗 <a href="${esc(x.link)}" target="_blank" rel="noopener">${esc(x.link)}</a></p>` : ""}
          ${x.status === "pendente" ? `<div class="acoes">
            <button class="btn pequeno" onclick="avaliarMissao('${x.id}',true)">✅ Aprovar (+${fmtPontos(m.points)})</button>
            <button class="btn perigo pequeno" onclick="avaliarMissao('${x.id}',false)">Recusar</button></div>` : ""}
          </div>`).join("")}
        ${m.status === "aberta" ? `<div class="acoes"><button class="btn sec pequeno" onclick="fecharMissao('${m.id}')">Fechar missão</button></div>` : ""}
        </div>`;
    }).join("") || `<div class="item">Nenhuma missão ainda.</div>`}</div>`;
}
window.criarMissao = async e => {
  e.preventDefault(); const f = e.target;
  const turma = (window._admin.classes || []).find(c => c.id === f.turma.value);
  const dados = {school_id:turma.school_id, class_id:turma.id,
    title:f.titulo.value.trim(), description:f.descricao.value.trim() || null,
    points:Number(f.pontos.value), due_date:f.prazo.value || null, status:"aberta"};
  if (DEMO) { db.missions.unshift({id:uid(), ...dados, created_at:new Date().toISOString()}); saveDb(); }
  else { const {error} = await sb.from("missions").insert(dados);
    if (error) return false, alert("Não deu pra criar a missão."); }
  viewAdmin(); return false;
};
window.fecharMissao = async id => {
  if (DEMO) { const m = db.missions.find(x=>x.id===id); if (m) m.status = "fechada"; saveDb(); }
  else await sb.from("missions").update({status:"fechada"}).eq("id", id);
  viewAdmin();
};
window.avaliarMissao = async (subId, aprovar) => {
  if (DEMO) {
    const x = db.mission_submissions.find(s=>s.id===subId);
    const m = x && db.missions.find(mm=>mm.id===x.mission_id);
    if (x) { x.status = aprovar ? "aprovada" : "recusada";
      x.points_awarded = aprovar ? Number(m?.points || 0) : 0; }
    saveDb();
  } else {
    const x = extra.missionSubs.find(s=>s.id===subId);
    const m = extra.missions.find(mm=>mm.id===x?.mission_id);
    const {error} = await sb.from("mission_submissions").update({
      status: aprovar ? "aprovada" : "recusada",
      points_awarded: aprovar ? Number(m?.points || 0) : 0}).eq("id", subId);
    if (error) return alert("Não deu pra avaliar agora.");
  }
  viewAdmin();
};
/* minha evolução */
function evolucaoHtml(submissions) {
  const eventos = [];
  submissions.filter(s => s.grade != null).forEach(s =>
    eventos.push({data:s.created_at, valor:Number(s.grade), rotulo:`Nota ${fmtPontos(s.grade)} 📝`}));
  (aulaLive.historico || []).forEach(c =>
    eventos.push({data:c.claimed_at, valor:Number(c.points || 0), rotulo:`Ponto surpresa +${fmtPontos(c.points)} ⚡`}));
  inter.quizAnswers.filter(a => a.student_id === session.id && Number(a.points_awarded) > 0)
    .forEach(a => eventos.push({data:a.answered_at, valor:Number(a.points_awarded),
      rotulo:`Quiz +${fmtPontos(a.points_awarded)} 🧠`}));
  extra.missionSubs.filter(x => x.student_id === session.id && x.status === "aprovada")
    .forEach(x => eventos.push({data:x.created_at, valor:Number(x.points_awarded || 0),
      rotulo:`Missão +${fmtPontos(x.points_awarded)} 🎯`}));
  eventos.sort((a,b) => String(a.data).localeCompare(String(b.data)));
  if (!eventos.length)
    return `<div class="item"><h4>📈 Minha evolução</h4>
      <p>Quando você tiver notas e pontos, seu gráfico aparece aqui. Bora! 🚀</p></div>`;
  let acc = 0;
  const pontos = eventos.map(e => { acc += e.valor; return {...e, acc}; });
  const W = 640, H = 220, P = 34;
  const max = Math.max(acc, 1);
  const x = i => pontos.length === 1 ? W/2 : P + i * (W - 2*P) / (pontos.length - 1);
  const y = v => H - P - (v / max) * (H - 2*P);
  const linha = pontos.map((pt,i) => `${x(i)},${y(pt.acc)}`).join(" ");
  return `<div class="item"><h4>📈 Minha evolução — total acumulado: ${fmtPontos(acc)}</h4>
    <svg viewBox="0 0 ${W} ${H}" class="grafico" role="img" aria-label="Gráfico de evolução">
      <line x1="${P}" y1="${H-P}" x2="${W-P}" y2="${H-P}" stroke="#475569"/>
      <line x1="${P}" y1="${P}" x2="${P}" y2="${H-P}" stroke="#475569"/>
      ${pontos.length > 1 ? `<polyline points="${linha}" fill="none" stroke="#38bdf8" stroke-width="3"/>` : ""}
      ${pontos.map((pt,i) => `<circle cx="${x(i)}" cy="${y(pt.acc)}" r="5" fill="#a78bfa">
        <title>${esc(pt.rotulo)} · ${fmtData(pt.data)} · acumulado ${fmtPontos(pt.acc)}</title></circle>`).join("")}
      <text x="${P}" y="20" fill="#94a3b8" font-size="13">total acumulado (notas + pontos)</text>
    </svg>
    ${pontos.slice().reverse().map(pt =>
      `<p class="meta">${fmtData(pt.data)} · ${esc(pt.rotulo)} · acumulado <b>${fmtPontos(pt.acc)}</b></p>`).join("")}
    </div>`;
}

/* ---------- notas + pontos (dashboard do professor) ---------- */
let filtroNotas = "todas";
function linhasNotas(students, submissions, claims, classes, schools, quizAnswers) {
  return students
    .filter(u => filtroNotas === "todas" || u.class_id === filtroNotas)
    .map(u => {
      const notas = submissions.filter(s => s.student_id === u.id && s.grade != null)
        .map(s => Number(s.grade));
      const somaNotas = notas.reduce((a, b) => a + b, 0);
      const extras = claims.filter(c => c.student_id === u.id)
          .reduce((a, c) => a + Number(c.points || 0), 0)
        + (quizAnswers || []).filter(a => a.student_id === u.id)
          .reduce((a, x) => a + Number(x.points_awarded || 0), 0)
        + extra.missionSubs.filter(x => x.student_id === u.id && x.status === "aprovada")
          .reduce((a, x) => a + Number(x.points_awarded || 0), 0);
      const total = somaNotas + extras;
      return {nome: u.name || u.full_name || u.username, usuario: u.username,
        escola: schools.find(s => s.id === u.school_id)?.name || "—",
        turma: classes.find(c => c.id === u.class_id)?.name || "—",
        qtdNotas: notas.length, somaNotas, media: notas.length ? somaNotas / notas.length : null,
        extras, total, mediaFinal: notas.length ? total / notas.length : null};
    })
    .sort((a, b) => a.turma.localeCompare(b.turma) || a.nome.localeCompare(b.nome));
}
window.exportarNotas = () => {
  const linhas = window._notasRows || [];
  const num = n => n == null ? "" : Number(n).toFixed(2).replace(".", ",");
  const csv = ["Aluno;Usuário;Escola;Turma;Entregas corrigidas;Soma das notas;Média;Pontos extras;TOTAL (notas + extras);Média com bônus"]
    .concat(linhas.map(l => [l.nome, l.usuario, l.escola, l.turma, l.qtdNotas,
      num(l.somaNotas), num(l.media), num(l.extras), num(l.total), num(l.mediaFinal)]
      .map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(";")))
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], {type:"text/csv;charset=utf-8"}));
  a.download = "notas-e-pontos.csv";
  a.click();
  URL.revokeObjectURL(a.href);
};
window.iniciarAula = async e => {
  e.preventDefault();
  const turma = (window._admin?.classes || []).find(c => c.id === $("#aulaTurma").value);
  if (!turma) return alert("Escolha a turma da aula.");
  if (DEMO) {
    const numero = (db.class_sessions || []).filter(x => x.class_id === turma.id).length + 1;
    db.class_sessions.push({id:uid(), school_id:turma.school_id, class_id:turma.id,
      lesson_number:numero, status:"ativa", started_at:new Date().toISOString(), ended_at:null});
    saveDb();
  } else {
    const {error} = await sb.from("class_sessions")
      .insert({school_id:turma.school_id, class_id:turma.id});
    if (error) return alert("Não deu pra iniciar a aula. Você já rodou o aula-ao-vivo.sql no Supabase?");
  }
  abaAdmin = "aula"; viewAdmin();
  return false;
};
window.encerrarAula = async id => {
  if (!confirm("Encerrar a aula? O cronômetro para e nenhum ponto novo pode ser liberado.")) return;
  if (DEMO) {
    const s = db.class_sessions.find(x => x.id === id);
    if (s) { s.status = "encerrada"; s.ended_at = new Date().toISOString(); }
    (db.bonus_rounds || []).filter(r => r.session_id === id && r.status === "aberta")
      .forEach(r => { r.status = "fechada"; r.closed_at = new Date().toISOString(); });
    saveDb();
  } else {
    if (aulaLive.rodada && rodadaAberta(aulaLive.rodada))
      await sb.from("bonus_rounds").update({status:"fechada", closed_at:new Date().toISOString()})
        .eq("id", aulaLive.rodada.id);
    const {error} = await sb.from("class_sessions")
      .update({status:"encerrada", ended_at:new Date().toISOString()}).eq("id", id);
    if (error) return alert("Não deu pra encerrar a aula agora.");
  }
  viewAdmin();
};
window.liberarPonto = async sessionId => {
  const closes = new Date(Date.now() + JANELA_PONTO_SEG * 1000).toISOString();
  if (DEMO) {
    db.bonus_rounds.push({id:uid(), session_id:sessionId, points:PONTO_SURPRESA,
      status:"aberta", opened_at:new Date().toISOString(), closes_at:closes, closed_at:null});
    saveDb();
  } else {
    const {error} = await sb.from("bonus_rounds")
      .insert({session_id:sessionId, points:PONTO_SURPRESA, closes_at:closes});
    if (error) return alert("Não deu pra liberar o ponto agora.");
  }
  viewAdmin();
};
window.fecharPonto = async roundId => {
  if (DEMO) {
    const r = db.bonus_rounds.find(x => x.id === roundId);
    if (r) { r.status = "fechada"; r.closed_at = new Date().toISOString(); }
    saveDb();
  } else {
    const {error} = await sb.from("bonus_rounds")
      .update({status:"fechada", closed_at:new Date().toISOString()}).eq("id", roundId);
    if (error) return alert("Não deu pra fechar o ponto agora.");
  }
  viewAdmin();
};

/* ---------- área do aluno ---------- */
let abaAluno = "mural";
async function viewAluno() {
  if (!session || session.role !== "student") return go("login");
  let announcements = [], assignments = [], submissions = [];
  if (DEMO) {
    announcements = db.announcements.filter(a => a.school_id === session.school_id && (!a.class_id || a.class_id === session.class_id));
    assignments = db.assignments.filter(a => a.school_id === session.school_id && (!a.class_id || a.class_id === session.class_id));
    submissions = db.submissions.filter(s => s.student_id === session.id);
  } else {
    announcements = (await sb.from("announcements").select("*").order("created_at", {ascending:false})).data || [];
    assignments = (await sb.from("assignments").select("*").order("due_date")).data || [];
    submissions = (await sb.from("submissions").select("*").eq("student_id", session.id)).data || [];
  }
  announcements = announcements.slice().sort((x,y) => String(y.created_at).localeCompare(String(x.created_at)));
  await carregarInteracoes(announcements);
  await carregarAulaAoVivo();
  await carregarExtras();
  await carregarFeatures();
  await carregarPerfis();
  const abasTodas = [["mural","📌 Mural"],["cronograma","🗓️ Cronograma"],["prazos","📅 Prazos"],["entregas","📤 Minhas entregas"],["missoes","🎯 Missões"],["diario","📓 Diário"],["codigos","💻 Códigos"],["evolucao","📈 Minha evolução"],["perfil","🦸 Perfil"],["feedback","⭐ Feedback e notas"]];
  const recursoDaAba = {cronograma:"cronograma", prazos:"entregas", entregas:"entregas",
    missoes:"missoes", diario:"diario", codigos:"codigo", evolucao:"evolucao", perfil:"perfil"};
  const abas = abasTodas.filter(([k]) => !recursoDaAba[k] || temRecurso(recursoDaAba[k]));
  if (!abas.some(([k]) => k === abaAluno)) abaAluno = "mural";
  let corpo = "";
  if (abaAluno === "mural") {
    corpo = announcements.length ? announcements.map(a => `<div class="item"><h4>${esc(a.title)}</h4>
      <p>${esc(a.body)}</p>${a.attachment_name ? `<p class="meta">📎 ${esc(a.attachment_name)}</p>` : ""}
      <p class="meta">${fmtData(a.created_at)}</p>${renderSocial(a)}</div>`).join("") : `<div class="item">Nenhum aviso ainda.</div>`;
  } else if (abaAluno === "cronograma") {
    corpo = cronogramaHtml(false, [], () => "");
  } else if (abaAluno === "missoes") {
    corpo = missoesAlunoHtml();
  } else if (abaAluno === "diario") {
    corpo = diarioAlunoHtml();
  } else if (abaAluno === "codigos") {
    corpo = codigosHtml(false, [], () => "");
  } else if (abaAluno === "evolucao") {
    corpo = evolucaoHtml(submissions);
  } else if (abaAluno === "perfil") {
    corpo = perfilAlunoHtml();
  } else if (abaAluno === "prazos") {
    corpo = assignments.length ? assignments.map(a => {
      const feita = submissions.find(s => s.assignment_id === a.id);
      const atrasada = !feita && a.due_date < hoje();
      return `<div class="item"><h4>${esc(a.title)} <span class="tag ${feita ? "corrigida" : atrasada ? "atrasada" : "pendente"}">${feita ? "entregue" : atrasada ? "atrasado" : "a entregar"}</span></h4>
      <p>${esc(a.description || "")}</p><p class="meta">📅 Prazo: <b>${fmtData(a.due_date)}</b></p>
      ${!feita ? `<div class="acoes"><button class="btn pequeno" onclick="formEntrega('${a.id}')">Enviar projeto</button></div>` : ""}</div>`;
    }).join("") : `<div class="item">Nenhum prazo no momento. 🎉</div>`;
  } else if (abaAluno === "entregas") {
    corpo = `<div class="acoes" style="margin-bottom:14px"><button class="btn" onclick="formEntrega()">+ Nova entrega</button></div>` +
      (submissions.length ? submissions.map(s => {
        const a = assignments.find(x => x.id === s.assignment_id);
        return `<div class="item"><h4>${esc(a ? a.title : "Entrega")} <span class="tag ${s.status === "corrigida" ? "corrigida" : "pendente"}">${s.status}</span></h4>
        <p>${esc(s.description || "")}</p>
        ${s.file_name ? `<p class="meta">📎 ${esc(s.file_name)}</p>` : ""}${s.link ? `<p class="meta">🔗 <a href="${esc(s.link)}" target="_blank" rel="noopener">${esc(s.link)}</a></p>` : ""}
        <p class="meta">Enviado em ${fmtData(s.created_at)}</p>
        ${s.status !== "corrigida" ? `<div class="acoes"><button class="btn sec pequeno" onclick="formEntrega('${s.assignment_id}','${s.id}')">Editar / reenviar</button>
        <button class="btn perigo pequeno" onclick="excluirEntrega('${s.id}')">Excluir</button></div>` : ""}</div>`;
      }).join("") : `<div class="item">Você ainda não enviou nada.</div>`);
  } else {
    const corrigidas = submissions.filter(s => s.status === "corrigida");
    const somaNotasAluno = corrigidas.reduce((a,s) => a + Number(s.grade || 0), 0);
    const quizAluno = inter.quizAnswers.filter(a => a.student_id === session.id && Number(a.points_awarded) > 0);
    const missoesAluno = extra.missionSubs.filter(x =>
      x.student_id === session.id && x.status === "aprovada");
    const extrasAluno = aulaLive.historico.reduce((a,c) => a + Number(c.points || 0), 0)
      + quizAluno.reduce((a,x) => a + Number(x.points_awarded || 0), 0)
      + missoesAluno.reduce((a,x) => a + Number(x.points_awarded || 0), 0);
    const pontosHtml = `<div class="item"><h4>⚡ Meus pontos extras: +${fmtPontos(extrasAluno)}</h4>
      ${aulaLive.historico.length ? aulaLive.historico.map(c =>
        `<p class="meta">+${fmtPontos(c.points)} · ponto surpresa em ${fmtData(c.claimed_at)} às ${fmtHora(c.claimed_at)}</p>`).join("")
        : `<p class="meta">Nenhum ponto surpresa ainda. Fique de olho durante a aula! 👀</p>`}
      ${quizAluno.map(x => `<p class="meta">+${fmtPontos(x.points_awarded)} · acerto no quiz 🧠 em ${fmtData(x.answered_at)}</p>`).join("")}
      ${missoesAluno.map(x => `<p class="meta">+${fmtPontos(x.points_awarded)} · missão cumprida 🎯 em ${fmtData(x.created_at)}</p>`).join("")}
      <p><b>Total até agora: ${fmtPontos(somaNotasAluno)} (notas) + ${fmtPontos(extrasAluno)} (extras) = ${fmtPontos(somaNotasAluno + extrasAluno)}</b></p></div>`;
    corpo = pontosHtml + (corrigidas.length ? corrigidas.map(s => {
      const a = assignments.find(x => x.id === s.assignment_id);
      return `<div class="item"><h4>${esc(a ? a.title : "Entrega")}</h4>
      <p class="nota">Nota: ${s.grade ?? "—"}</p><p>💬 ${esc(s.feedback || "")}</p>
      <p class="meta">Só você vê este feedback. 🔒</p></div>`;
    }).join("") : `<div class="item">Nenhum feedback ainda. Quando o professor corrigir, aparece aqui — só pra você. 🔒</div>`);
  }
  const escAluno = DEMO ? db.schools.find(s=>s.id===session.school_id) : ({clip:{name:"Colégio CLIP",logo:"https://www.google.com/s2/favicons?domain=colegioclip.com.br&sz=128"},continental:{name:"Colégio Continental",logo:"https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=375,h=375,fit=crop/YZ9lx204w6T8G313/design-sem-nome-24-Yan3kKlGwbi38pyx.png"},pei:{name:"Escola Estadual PEI",logo:"https://images.seeklogo.com/logo-png/43/1/brasao-do-estado-de-sao-paulo-logo-png_seeklogo-437507.png"},estadual2:{name:"Escola Estadual 2",logo:"https://images.seeklogo.com/logo-png/43/1/brasao-do-estado-de-sao-paulo-logo-png_seeklogo-437507.png"}})[session.school_id];
  app.innerHTML = `<div class="cabecalho-aluno">${escAluno?logoEscola(escAluno):""}<h2>👋 Olá, ${esc(session.name)}</h2></div>
    ${bannerAulaAluno()}
    <div class="abas">${abas.map(([k,l]) => `<button class="aba ${abaAluno===k?"ativa":""}" onclick="abaAluno='${k}';viewAluno()">${l}</button>`).join("")}</div>
    <div class="lista">${corpo}</div><div id="formArea"></div>`;
  window._assignments = assignments;
  iniciarPollingAula();
}
window.viewAluno = viewAluno;
window.formEntrega = (assignmentId, submissionId) => {
  const assignments = window._assignments || [];
  const atual = DEMO && submissionId ? db.submissions.find(s => s.id === submissionId) : null;
  $("#formArea").innerHTML = `<form class="card form" id="fEntrega" style="max-width:640px">
    <h3>${submissionId ? "Editar entrega" : "Enviar projeto"}</h3>
    <label>Atividade</label>
    <select id="eAtividade">${assignments.map(a => `<option value="${a.id}" ${a.id===assignmentId?"selected":""}>${esc(a.title)} (prazo ${fmtData(a.due_date)})</option>`).join("")}</select>
    <label>Conte pra mim sobre seu projeto</label>
    <textarea id="eDesc" rows="3">${esc(atual?.description || "")}</textarea>
    <label>Link do projeto (opcional)</label><input id="eLink" type="url" placeholder="https://..." value="${esc(atual?.link || "")}">
    <label>Arquivo do projeto (opcional, até 20 MB)</label><input id="eArquivo" type="file">
    <button class="btn" style="width:100%">${submissionId ? "Salvar alterações" : "Enviar"}</button></form>`;
  $("#formArea").scrollIntoView({behavior:"smooth"});
  $("#fEntrega").onsubmit = async e => {
    e.preventDefault();
    const arquivo = $("#eArquivo").files[0];
    if (arquivo && arquivo.size > 20*1024*1024) return alert("Arquivo maior que 20 MB.");
    if (DEMO) {
      const dados = {assignment_id:$("#eAtividade").value, description:$("#eDesc").value, link:$("#eLink").value,
        file_name: arquivo ? arquivo.name : (atual?.file_name || null), status:"pendente", created_at:hoje()};
      if (atual) Object.assign(atual, dados);
      else db.submissions.push({id:uid(), student_id:session.id, grade:null, feedback:null, ...dados});
      saveDb();
    } else {
      let filePath = null;
      if (arquivo) {
        filePath = `${session.id}/${Date.now()}-${arquivo.name}`;
        const {error} = await sb.storage.from("entregas").upload(filePath, arquivo);
        if (error) return alert("Erro no upload: " + error.message);
      }
      const payload = {assignment_id:$("#eAtividade").value, student_id:session.id, description:$("#eDesc").value,
        link:$("#eLink").value || null, file_path:filePath, file_name:arquivo?.name || null, status:"pendente"};
      const {error} = submissionId
        ? await sb.from("submissions").update(payload).eq("id", submissionId)
        : await sb.from("submissions").insert(payload);
      if (error) return alert("Erro ao enviar: " + error.message);
    }
    abaAluno = "entregas"; viewAluno();
  };
};
window.excluirEntrega = async id => {
  if (!confirm("Excluir esta entrega? Você pode enviar de novo depois.")) return;
  if (DEMO) { db.submissions = db.submissions.filter(s => s.id !== id); saveDb(); }
  else await sb.from("submissions").delete().eq("id", id);
  viewAluno();
};

/* ---------- área admin ---------- */
let abaAdmin = "dashboard";
async function viewAdmin() {
  if (!session || session.role !== "admin") return go("login");
  let schools=[], classes=[], students=[], announcements=[], assignments=[], submissions=[];
  if (DEMO) {
    schools=db.schools; classes=db.classes; students=db.users.filter(u=>u.role==="student");
    announcements=db.announcements; assignments=db.assignments; submissions=db.submissions;
  } else {
    schools=(await sb.from("schools").select("*")).data||[];
    classes=(await sb.from("classes").select("*")).data||[];
    students=(await sb.from("profiles").select("*").eq("role","student")).data||[];
    announcements=(await sb.from("announcements").select("*").order("created_at",{ascending:false})).data||[];
    assignments=(await sb.from("assignments").select("*").order("due_date")).data||[];
    submissions=(await sb.from("submissions").select("*").order("created_at",{ascending:false})).data||[];
  }
  announcements = announcements.slice().sort((x,y) => String(y.created_at).localeCompare(String(x.created_at)));
  await carregarInteracoes(announcements);
  await carregarAulaAoVivo();
  await carregarExtras();
  await carregarFeatures();
  await carregarPerfis();
  window._admin = {schools, classes, students, assignments, submissions};
  const pendentes = submissions.filter(s => s.status !== "corrigida");
  const nomeAluno = id => { const u = students.find(x=>x.id===id); return u ? (u.name||u.full_name||u.username) : "Aluno"; };
  const tituloAtiv = id => assignments.find(a=>a.id===id)?.title || "Entrega";
  const nomeEscola = id => schools.find(s=>s.id===id)?.name || "—";
  const abas = [["dashboard","📊 Dashboard"],["aula","🔴 Aula ao vivo"],["notas","🏆 Notas e pontos"],["cronograma","🗓️ Cronograma"],["missoes","🎯 Missões"],["diario","📓 Diário"],["codigos","💻 Códigos"],["recursos","⚙️ Recursos"],["perfis","🦸 Perfis"],["cadastros","🧑‍🎓 Cadastros"],["mural","📌 Mural"],["prazos","📅 Prazos"],["corrigir",`✏️ Corrigir (${pendentes.length})`]];
  let corpo = "";
  if (abaAdmin === "dashboard") {
    const notas = submissions.filter(s=>s.grade!=null).map(s=>Number(s.grade));
    const media = notas.length ? (notas.reduce((a,b)=>a+b,0)/notas.length).toFixed(1) : "—";
    corpo = `<div class="stats">
      <div class="stat"><b>${schools.length}</b>Colégios</div>
      <div class="stat"><b>${students.length}</b>Alunos</div>
      <div class="stat"><b>${pendentes.length}</b>Entregas pendentes</div>
      <div class="stat"><b>${media}</b>Média das notas</div></div>
      <h3>Entregas recentes</h3><div class="lista">${submissions.slice(0,8).map(s=>`<div class="item">
        <h4>${esc(tituloAtiv(s.assignment_id))} <span class="tag ${s.status==="corrigida"?"corrigida":"pendente"}">${s.status}</span></h4>
        <p class="meta">${esc(nomeAluno(s.student_id))} · ${fmtData(s.created_at)}${s.grade!=null?` · nota ${s.grade}`:""}</p></div>`).join("") || "<div class='item'>Nenhuma entrega ainda.</div>"}</div>`;
  } else if (abaAdmin === "cronograma") {
    corpo = cronogramaHtml(true, classes, nomeEscola);
  } else if (abaAdmin === "missoes") {
    corpo = missoesAdminHtml(classes, nomeEscola);
  } else if (abaAdmin === "diario") {
    corpo = diarioAdminHtml(classes, nomeEscola);
  } else if (abaAdmin === "codigos") {
    corpo = codigosHtml(true, classes, nomeEscola);
  } else if (abaAdmin === "recursos") {
    corpo = recursosAdminHtml(classes, nomeEscola);
  } else if (abaAdmin === "perfis") {
    corpo = perfisAdminHtml(classes, nomeEscola);
  } else if (abaAdmin === "cadastros") {
    corpo = `
      <div class="grid">
        <form class="card" id="fEscola"><h3>+ Colégio</h3><label>Nome</label><input id="escNome" required>
          <label>Descrição</label><input id="escDesc"><button class="btn">Cadastrar colégio</button></form>
        <form class="card" id="fTurma"><h3>+ Turma</h3><label>Colégio</label>
          <select id="turmaEscola">${schools.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join("")}</select>
          <label>Nome da turma</label><input id="turmaNome" required placeholder="ex.: 7º ano A">
          <button class="btn">Cadastrar turma</button></form>
        <form class="card" id="fAluno"><h3>+ Aluno</h3><label>Nome do aluno</label><input id="alunoNome" required>
          <label>Turma</label><select id="alunoTurma">${classes.map(c=>`<option value="${c.id}">${esc(nomeEscola(c.school_id))} — ${esc(c.name)}</option>`).join("")}</select>
          <button class="btn">Gerar usuário e senha</button><div id="alunoGerado"></div></form>
      </div>
      <h3 style="margin-top:26px">Alunos cadastrados</h3>
      <table><tr><th>Nome</th><th>Usuário</th><th>Colégio</th><th>Turma</th></tr>
      ${students.map(u=>`<tr><td>${esc(u.name||u.full_name)}</td><td><code>${esc(u.username)}</code></td>
        <td>${esc(nomeEscola(u.school_id))}</td><td>${esc(classes.find(c=>c.id===u.class_id)?.name||"—")}</td></tr>`).join("")}</table>`;
  } else if (abaAdmin === "mural") {
    corpo = `<form class="card form" id="fAviso" style="max-width:640px"><h3>Publicar aviso</h3>
      <label>Colégio</label><select id="avEscola">${schools.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join("")}</select>
      <label>Título</label><input id="avTitulo" required>
      <label>Texto</label><textarea id="avTexto" rows="4" required></textarea>
      <label>Anexo (opcional)</label><input id="avAnexo" type="file">
      <button class="btn" style="width:100%">Publicar no mural</button></form>
      <div class="lista">${announcements.map(a=>`<div class="item"><h4>${esc(a.title)}</h4><p>${esc(a.body)}</p>
      <p class="meta">${esc(nomeEscola(a.school_id))} · ${fmtData(a.created_at)}${a.attachment_name?` · 📎 ${esc(a.attachment_name)}`:""}</p>${renderSocial(a)}</div>`).join("")}</div>`;
  } else if (abaAdmin === "prazos") {
    corpo = `<form class="card form" id="fPrazo" style="max-width:640px"><h3>Criar entrega / prazo</h3>
      <label>Turma</label><select id="prTurma">${classes.map(c=>`<option value="${c.id}">${esc(nomeEscola(c.school_id))} — ${esc(c.name)}</option>`).join("")}</select>
      <label>Título</label><input id="prTitulo" required>
      <label>Descrição</label><textarea id="prDesc" rows="3"></textarea>
      <label>Data de entrega</label><input id="prData" type="date" required>
      <button class="btn" style="width:100%">Criar prazo</button></form>
      <div class="lista">${assignments.map(a=>`<div class="item"><h4>${esc(a.title)}</h4>
      <p class="meta">${esc(nomeEscola(a.school_id))} · prazo ${fmtData(a.due_date)}</p><p>${esc(a.description||"")}</p></div>`).join("")}</div>`;
  } else if (abaAdmin === "aula") {
    const s = aulaLive.sessao, r = aulaLive.rodada;
    const nomeTurma = id => classes.find(c=>c.id===id)?.name || "—";
    const claimsDaAula = sessId => aulaLive.todosClaims.filter(c =>
      aulaLive.todasRodadas.some(rd => rd.id === c.round_id && rd.session_id === sessId));
    let painel = "";
    if (aulaLive.indisponivel) {
      painel = `<div class="item"><h4>🔴 Aula ao vivo</h4>
        <p>Para ativar, rode o arquivo <b>supabase/aula-ao-vivo.sql</b> no SQL Editor do Supabase (uma vez só).</p></div>`;
    } else if (!s) {
      painel = `<form class="card form" style="max-width:640px" onsubmit="return iniciarAula(event)">
        <h3>🔴 Iniciar aula</h3>
        <p class="meta">Escolha a turma: o cronômetro começa do zero pra você e pros alunos dela.
        Durante a aula, libere o ponto surpresa quando quiser. ⚡</p>
        <label>Escola — Turma</label>
        <select id="aulaTurma" required>${classes.map(c=>`<option value="${c.id}">${esc(nomeEscola(c.school_id))} — ${esc(c.name)}</option>`).join("")}</select>
        <button class="btn" style="width:100%" ${classes.length ? "" : "disabled"}>▶️ Iniciar aula</button>
        ${classes.length ? "" : `<p class="meta">Cadastre uma turma antes, na aba Cadastros.</p>`}</form>`;
    } else {
      const aberta = r && rodadaAberta(r);
      painel = `<div class="aula-live">
        <div class="aula-live-topo"><span class="tag atrasada">🔴 ${rotuloAula(s).toUpperCase()} AO VIVO</span>
        <span class="cronometro" data-inicio="${s.started_at}">00:00</span></div>
        <p><b>${esc(nomeEscola(s.school_id))} — ${esc(nomeTurma(s.class_id))}</b>
        <span class="meta">· começou às ${fmtHora(s.started_at)}</span></p>
        ${aberta ? `<p class="ponto-pego">⚡ Ponto surpresa LIBERADO! Fecha em <b data-fim="${r.closes_at}">--:--</b></p>
          <div class="acoes"><button class="btn sec" onclick="fecharPonto('${r.id}')">Fechar ponto agora</button></div>`
        : `<div class="acoes"><button class="btn-ponto" onclick="liberarPonto('${s.id}')">⚡ Liberar ponto surpresa (+0,25)</button></div>
          <p class="meta">Ao liberar, os alunos da turma têm 3 minutos pra clicar e pegar +0,25. Um clique por aluno.</p>`}
        <div class="acoes"><button class="btn perigo" onclick="encerrarAula('${s.id}')">⏹️ Encerrar aula</button></div>
        </div>
        ${painelInteracoesAdmin(s.id)}
        <h3>Quem pegou o ponto ${r ? "nesta rodada" : ""} (${aulaLive.claims.length})</h3>
        <div class="lista">${aulaLive.claims.map(c=>`<div class="item">
          <h4>⚡ ${esc(c.student_name || nomeAluno(c.student_id))} <span class="tag corrigida">+${fmtPontos(c.points)}</span></h4>
          <p class="meta">Pegou às ${fmtHora(c.claimed_at)}</p></div>`).join("")
          || `<div class="item">Ninguém pegou ainda.</div>`}</div>`;
    }
    const historico = aulaLive.todasSessoes.filter(x => x.status !== "ativa");
    corpo = painel + (historico.length ? `<h3 style="margin-top:26px">Histórico de aulas</h3>
      <div class="lista">${historico.map(x => { const cs = claimsDaAula(x.id); return `<div class="item">
        <h4>${rotuloAula(x)} · ${esc(nomeEscola(x.school_id))} — ${esc(nomeTurma(x.class_id))}</h4>
        <p class="meta">${fmtData(x.started_at)} · ${fmtHora(x.started_at)}${x.ended_at ? ` até ${fmtHora(x.ended_at)}` : ""}
        · duração ${x.ended_at ? fmtDuracao((new Date(x.ended_at)-new Date(x.started_at))/1000) : "—"}
        · ${cs.length} ponto(s) pego(s)</p>
        ${cs.map(c=>`<p class="meta">⚡ ${esc(c.student_name || nomeAluno(c.student_id))} +${fmtPontos(c.points)} às ${fmtHora(c.claimed_at)}</p>`).join("")}
        ${historicoAulaHtml(x.id)}
        </div>`; }).join("")}</div>` : "");
  } else if (abaAdmin === "notas") {
    const linhas = linhasNotas(students, submissions, aulaLive.todosClaims, classes, schools, inter.quizAnswers);
    window._notasRows = linhas;
    corpo = `<div class="acoes" style="align-items:center">
      <select id="filtroNotas" style="max-width:340px;margin:0" onchange="filtroNotas=this.value;viewAdmin()">
        <option value="todas" ${filtroNotas==="todas"?"selected":""}>Todas as turmas</option>
        ${classes.map(c=>`<option value="${c.id}" ${filtroNotas===c.id?"selected":""}>${esc(nomeEscola(c.school_id))} — ${esc(c.name)}</option>`).join("")}
      </select>
      <button class="btn sec" onclick="exportarNotas()">⬇️ Exportar CSV</button></div>
      <p class="meta" style="margin:12px 0"><b>Total</b> = soma das notas das entregas corrigidas + pontos extras ⚡ acumulados.
      <b>Média com bônus</b> = total ÷ entregas corrigidas.</p>
      <div class="tabela-wrap"><table>
      <tr><th>Aluno</th><th>Turma</th><th>Entregas corrigidas</th><th>Soma das notas</th><th>Média</th><th>Pontos extras ⚡</th><th>TOTAL</th><th>Média com bônus</th></tr>
      ${linhas.map(l=>`<tr><td><b>${esc(l.nome)}</b><br><span class="meta">${esc(l.escola)}</span></td>
        <td>${esc(l.turma)}</td><td>${l.qtdNotas}</td><td>${fmtPontos(l.somaNotas)}</td>
        <td>${l.media==null?"—":fmtPontos(l.media)}</td><td>+${fmtPontos(l.extras)}</td>
        <td><b>${fmtPontos(l.total)}</b></td><td>${l.mediaFinal==null?"—":fmtPontos(l.mediaFinal)}</td></tr>`).join("")
        || `<tr><td colspan="8">Nenhum aluno nesta turma ainda.</td></tr>`}
      </table></div>`;
  } else {
    corpo = `<div class="lista">${submissions.map(s=>`<div class="item">
      <h4>${esc(tituloAtiv(s.assignment_id))} — ${esc(nomeAluno(s.student_id))}
      <span class="tag ${s.status==="corrigida"?"corrigida":"pendente"}">${s.status}</span></h4>
      <p>${esc(s.description||"")}</p>
      ${s.file_name?`<p class="meta">📎 ${esc(s.file_name)}</p>`:""}
      ${s.link?`<p class="meta">🔗 <a href="${esc(s.link)}" target="_blank" rel="noopener">${esc(s.link)}</a></p>`:""}
      <form class="fCorrigir" data-id="${s.id}">
        <label>Feedback (só este aluno vê)</label><textarea name="feedback" rows="2">${esc(s.feedback||"")}</textarea>
        <label>Nota (0 a 10)</label><input name="grade" type="number" min="0" max="10" step="0.1" value="${s.grade??""}" required>
        <button class="btn pequeno">Salvar correção</button></form></div>`).join("") || "<div class='item'>Nenhuma entrega.</div>"}</div>`;
  }
  app.innerHTML = `<h2>🧑‍🏫 Área do professor</h2>
    <div class="abas">${abas.map(([k,l])=>`<button class="aba ${abaAdmin===k?"ativa":""}" onclick="abaAdmin='${k}';viewAdmin()">${l}</button>`).join("")}</div>${corpo}`;
  ligarFormsAdmin();
  iniciarPollingAula();
}
window.viewAdmin = viewAdmin;

function gerarSenha() {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  return Array.from({length:8}, () => chars[Math.floor(Math.random()*chars.length)]).join("");
}
function ligarFormsAdmin() {
  const {schools, classes} = window._admin || {schools:[],classes:[]};
  const fE = $("#fEscola"); if (fE) fE.onsubmit = async e => { e.preventDefault();
    const nome = $("#escNome").value.trim();
    if (DEMO) { db.schools.push({id:uid(), name:nome, emoji:"🏫", desc:$("#escDesc").value}); saveDb(); }
    else await sb.from("schools").insert({name:nome, description:$("#escDesc").value});
    viewAdmin(); };
  const fT = $("#fTurma"); if (fT) fT.onsubmit = async e => { e.preventDefault();
    if (DEMO) { db.classes.push({id:uid(), school_id:$("#turmaEscola").value, name:$("#turmaNome").value.trim()}); saveDb(); }
    else await sb.from("classes").insert({school_id:$("#turmaEscola").value, name:$("#turmaNome").value.trim()});
    viewAdmin(); };
  const fA = $("#fAluno"); if (fA) fA.onsubmit = async e => { e.preventDefault();
    const nome = $("#alunoNome").value.trim();
    const turma = classes.find(c => c.id === $("#alunoTurma").value);
    const base = nome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z ]/g,"").trim().split(/\s+/);
    let username = base.length > 1 ? base[0] + "." + base[base.length-1] : base[0];
    const senha = gerarSenha();
    if (DEMO) {
      let u = username, n = 2;
      while (db.users.some(x => x.username === u)) u = username + (n++);
      username = u;
      db.users.push({id:uid(), username, password:senha, role:"student", name:nome, school_id:turma.school_id, class_id:turma.id});
      saveDb();
      $("#alunoGerado").innerHTML = `<div class="sucesso">Aluno criado! Entregue pra ele:<div class="senha-gerada">${esc(username)}<br>${esc(senha)}</div></div>`;
    } else {
      const caixa = $("#alunoGerado");
      caixa.innerHTML = `<div class="sucesso">Criando login do aluno...</div>`;
      try {
        const {data, error} = await sb.functions.invoke("smart-endpoint", {
          body: {nome, class_id: turma.id, school_id: turma.school_id, turma_nome: turma.name}
        });
        if (error || !data || data.erro) { let det=(data&&data.erro)||""; if(!det&&error&&error.context){try{const j=await error.context.json();det=j.erro||j.message||"";}catch{}} throw new Error(det||(error&&error.message)||"falha"); }
        const texto = `Portal do Aluno — usuário: ${data.username} · senha: ${data.senha}`;
        caixa.innerHTML = `<div class="sucesso">Aluno criado! Entregue pra ele:<div class="senha-gerada">${esc(data.username)}<br>${esc(data.senha)}</div><button type="button" class="btn" id="copiarAluno">📋 Copiar usuário e senha</button></div>`;
        $("#copiarAluno").onclick = async () => {
          try { await navigator.clipboard.writeText(texto); $("#copiarAluno").textContent = "✅ Copiado!"; }
          catch { $("#copiarAluno").textContent = texto; }
        };
        $("#alunoNome").value = "";
      } catch (err) {
        caixa.innerHTML = `<div class="erro">Não consegui criar o aluno agora. Se é a primeira vez, falta ativar a função <b>criar-aluno</b> no Supabase (guia COMO-CRIAR-ALUNOS.md). Detalhe: ${esc(String(err && err.message || err))}</div>`;
      }
    } };
  const fAv = $("#fAviso"); if (fAv) fAv.onsubmit = async e => { e.preventDefault();
    const anexo = $("#avAnexo").files[0];
    if (DEMO) { db.announcements.unshift({id:uid(), school_id:$("#avEscola").value, class_id:null,
      title:$("#avTitulo").value, body:$("#avTexto").value, attachment_name:anexo?.name||null, created_at:hoje()}); saveDb(); }
    else {
      let path = null;
      if (anexo) { path = `avisos/${Date.now()}-${anexo.name}`;
        await sb.storage.from("anexos").upload(path, anexo); }
      await sb.from("announcements").insert({school_id:$("#avEscola").value, title:$("#avTitulo").value,
        body:$("#avTexto").value, attachment_path:path, attachment_name:anexo?.name||null});
    }
    viewAdmin(); };
  const fP = $("#fPrazo"); if (fP) fP.onsubmit = async e => { e.preventDefault();
    const turma = classes.find(c => c.id === $("#prTurma").value);
    const dados = {school_id:turma.school_id, class_id:turma.id, title:$("#prTitulo").value,
      description:$("#prDesc").value, due_date:$("#prData").value};
    if (DEMO) { db.assignments.push({id:uid(), ...dados}); saveDb(); }
    else await sb.from("assignments").insert(dados);
    viewAdmin(); };
  document.querySelectorAll(".fCorrigir").forEach(f => f.onsubmit = async e => { e.preventDefault();
    const id = f.dataset.id, feedback = f.feedback.value, grade = Number(f.grade.value);
    if (DEMO) { const s = db.submissions.find(x=>x.id===id); Object.assign(s,{feedback,grade,status:"corrigida"}); saveDb(); }
    else await sb.from("submissions").update({feedback, grade, status:"corrigida"}).eq("id", id);
    viewAdmin(); });
}

/* ---------- roteador ---------- */
function router() {
  const rota = (location.hash || "#/").replace("#/","").split("/");
  if (rota[0] === "login") viewLogin(rota[1]);
  else if (rota[0] === "aluno") viewAluno();
  else if (rota[0] === "admin") viewAdmin();
  else viewHome();
}
if (DEMO) loadDb();
renderNav();
window.addEventListener("hashchange", router);
router();
