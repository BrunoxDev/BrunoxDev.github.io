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
      {id:"aluno1", username:"maria.silva", password:"aluno123", role:"student", name:"Maria Silva (exemplo)", school_id:"clip", class_id:"c1"}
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
    ]
  };
}
let db = null;
function loadDb() {
  try { db = JSON.parse(localStorage.getItem("portal-demo-db")); } catch(e) { db = null; }
  if (!db) { db = seed(); }
  const logosPadrao = {clip:"https://www.google.com/s2/favicons?domain=colegioclip.com.br&sz=128",continental:"https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=375,h=375,fit=crop/YZ9lx204w6T8G313/design-sem-nome-24-Yan3kKlGwbi38pyx.png",pei:"https://images.seeklogo.com/logo-png/43/1/brasao-do-estado-de-sao-paulo-logo-png_seeklogo-437507.png",estadual2:"https://images.seeklogo.com/logo-png/43/1/brasao-do-estado-de-sao-paulo-logo-png_seeklogo-437507.png"};
  if (!Array.isArray(db.post_likes)) db.post_likes = [];
  if (!Array.isArray(db.post_comments)) db.post_comments = [];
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
  const abas = [["mural","📌 Mural"],["prazos","📅 Prazos"],["entregas","📤 Minhas entregas"],["feedback","⭐ Feedback e notas"]];
  let corpo = "";
  if (abaAluno === "mural") {
    corpo = announcements.length ? announcements.map(a => `<div class="item"><h4>${esc(a.title)}</h4>
      <p>${esc(a.body)}</p>${a.attachment_name ? `<p class="meta">📎 ${esc(a.attachment_name)}</p>` : ""}
      <p class="meta">${fmtData(a.created_at)}</p>${renderSocial(a)}</div>`).join("") : `<div class="item">Nenhum aviso ainda.</div>`;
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
    corpo = corrigidas.length ? corrigidas.map(s => {
      const a = assignments.find(x => x.id === s.assignment_id);
      return `<div class="item"><h4>${esc(a ? a.title : "Entrega")}</h4>
      <p class="nota">Nota: ${s.grade ?? "—"}</p><p>💬 ${esc(s.feedback || "")}</p>
      <p class="meta">Só você vê este feedback. 🔒</p></div>`;
    }).join("") : `<div class="item">Nenhum feedback ainda. Quando o professor corrigir, aparece aqui — só pra você. 🔒</div>`;
  }
  const escAluno = DEMO ? db.schools.find(s=>s.id===session.school_id) : ({clip:{name:"Colégio CLIP",logo:"https://www.google.com/s2/favicons?domain=colegioclip.com.br&sz=128"},continental:{name:"Colégio Continental",logo:"https://assets.zyrosite.com/cdn-cgi/image/format=auto,w=375,h=375,fit=crop/YZ9lx204w6T8G313/design-sem-nome-24-Yan3kKlGwbi38pyx.png"},pei:{name:"Escola Estadual PEI",logo:"https://images.seeklogo.com/logo-png/43/1/brasao-do-estado-de-sao-paulo-logo-png_seeklogo-437507.png"},estadual2:{name:"Escola Estadual 2",logo:"https://images.seeklogo.com/logo-png/43/1/brasao-do-estado-de-sao-paulo-logo-png_seeklogo-437507.png"}})[session.school_id];
  app.innerHTML = `<div class="cabecalho-aluno">${escAluno?logoEscola(escAluno):""}<h2>👋 Olá, ${esc(session.name)}</h2></div>
    <div class="abas">${abas.map(([k,l]) => `<button class="aba ${abaAluno===k?"ativa":""}" onclick="abaAluno='${k}';viewAluno()">${l}</button>`).join("")}</div>
    <div class="lista">${corpo}</div><div id="formArea"></div>`;
  window._assignments = assignments;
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
  window._admin = {schools, classes, students, assignments, submissions};
  const pendentes = submissions.filter(s => s.status !== "corrigida");
  const nomeAluno = id => { const u = students.find(x=>x.id===id); return u ? (u.name||u.full_name||u.username) : "Aluno"; };
  const tituloAtiv = id => assignments.find(a=>a.id===id)?.title || "Entrega";
  const nomeEscola = id => schools.find(s=>s.id===id)?.name || "—";
  const abas = [["dashboard","📊 Dashboard"],["cadastros","🧑‍🎓 Cadastros"],["mural","📌 Mural"],["prazos","📅 Prazos"],["corrigir",`✏️ Corrigir (${pendentes.length})`]];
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
      $("#alunoGerado").innerHTML = `<div class="erro">No modo real, criar login de aluno exige a função segura do servidor (veja o README, seção "Cadastrar alunos"). Usuário sugerido: <b>${esc(username)}</b></div>`;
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
