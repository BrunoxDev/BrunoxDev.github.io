# 🌐 Site Portfólio — Bruno Henrique da Silva Magalhães

Site pessoal e portfólio de **Bruno Henrique da Silva Magalhães** ([@BrunoxDev](https://github.com/BrunoxDev)),
professor de Tecnologia, Informática, Robótica Educacional, Programação e Cultura Maker em Guarulhos/SP.

**Desenvolvido por Bruno Henrique da Silva Magalhães (BrunoxDev).**

## ✨ O que tem no site

- **Início** — apresentação, chamada principal e janela de código decorativa
- **Sobre** — quem é o Bruno e suas frentes de atuação
- **Tecnologias** — stack com ícones (JavaScript, Node.js, Flutter, Python, C/C++, Arduino, ESP32, Unity e mais)
- **Projetos em destaque** — cards linkando repositórios reais do GitHub, com **filtro funcional por categoria** (mobile, IoT & robótica, jogos, ensino)
- **Ensino 2027** — as quatro escolas separadas: CLIP, Colégio Continental/Montanha Encantada, escola estadual PEI e segunda escola estadual, com os componentes de cada uma
- **Trajetória** — formação e caminho profissional em linha do tempo
- **Contato** — canal aberto pelo GitHub

## 🛠️ Como foi feito

Site estático em **HTML, CSS e JavaScript puros** — sem frameworks e sem etapa de build.
É só abrir o `index.html` no navegador ou publicar em qualquer hospedagem estática.

- **Design:** tema escuro elegante com gradiente azul/violeta/verde, tipografia Inter + JetBrains Mono (Google Fonts), layout mobile-first e totalmente responsivo
- **Interações:** menu mobile que abre/fecha (com Esc e clique fora), filtro de projetos em JS, animações suaves ao rolar (`IntersectionObserver`), destaque da seção atual no menu, botão "voltar ao topo" e ano automático no rodapé
- **Ícones de tecnologias:** via CDN [devicon](https://devicon.dev/), com fallback automático se algum ícone falhar — o site nunca quebra
- **Acessibilidade:** link "pular para o conteúdo", `aria-label`/`aria-expanded`/`aria-pressed`, foco visível, contraste adequado e respeito a `prefers-reduced-motion`
- **Sem dependências locais:** nenhum pacote para instalar

### Estrutura de pastas

```
site-portfolio/
├── index.html      # página única com todas as seções
├── css/
│   └── style.css   # tema, layout responsivo e animações
├── js/
│   └── main.js     # menu, filtro de projetos, rolagem e extras
├── assets/
│   └── bruno.jpg   # foto de perfil do Bruno
├── docs/           # screenshot e materiais do repositório
└── README.md       # este arquivo
```

## 🚀 Como rodar localmente

```bash
# opção 1: abrir direto no navegador
xdg-open index.html        # Linux
open index.html            # macOS
start index.html           # Windows

# opção 2: servidor local simples (recomendado)
python3 -m http.server 8000
# depois acesse http://localhost:8000
```

## 📤 Como publicar no GitHub Pages

1. Crie um repositório no GitHub (por exemplo, `site-portfolio` — ou `BrunoxDev.github.io` para o endereço principal).
2. Envie os arquivos deste projeto para a branch `main`:
   ```bash
   git init
   git add .
   git commit -m "Site portfólio do Bruno"
   git branch -M main
   git remote add origin https://github.com/BrunoxDev/site-portfolio.git
   git push -u origin main
   ```
3. No repositório, vá em **Settings → Pages**.
4. Em **Build and deployment**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)` e salve.
5. Aguarde alguns minutos: o site fica em `https://brunoxdev.github.io/site-portfolio/`
   (ou `https://brunoxdev.github.io/` se o repositório se chamar `BrunoxDev.github.io`).

> Como o site usa apenas caminhos relativos (`css/style.css`, `js/main.js`), ele funciona
> tanto na raiz quanto em subpasta do GitHub Pages, sem nenhum ajuste.

## 👤 Autor

**Bruno Henrique da Silva Magalhães** — professor de Tecnologia, Informática, Robótica Educacional,
Programação e Cultura Maker. Bacharel em Ciência da Computação (UNINOVE), pós-graduado em
Robótica Educacional (Anhanguera) e, a partir de fevereiro de 2027, estudante de
Engenharia Mecatrônica na UNICID.

- GitHub: [@BrunoxDev](https://github.com/BrunoxDev)

## 📄 Licença

Uso livre para estudo e referência, com os devidos créditos ao autor.
