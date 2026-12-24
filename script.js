const CONFIG = {
  video: "Ananda, Joker Beats - Quero Que Tu Vá.mp4",
  inicio: 37,
  bpm: 132,
  tremer: 1000,
  tampa: 400
};

const $ = (id) => document.getElementById(id);
const presente = $("presente");
const cenaPresente = $("cenaPresente");
const cenaFesta = $("cenaFesta");
const legenda = $("legenda");
const grito = $("grito");
const botaoSom = $("som");
const tv = $("tv");
const video = $("video");
const principal = document.querySelector("main");
const fundo = document.querySelector(".fundo-festa");
const dedao = document.querySelector(".dedao-entrada");
const corDaBarra = document.querySelector('meta[name="theme-color"]');
const iconeDaAba = document.querySelector('link[rel="icon"]');
const calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const arquivo = encodeURIComponent(CONFIG.video);
const CORES_DA_BATIDA = ["#ff2e97", "#2747ff", "#7a1fff", "#ff6a1f"];
const titulos = [`🖕 ${grito.textContent} 🖕`, `😛 ${$("faixaTexto").textContent} 😛`];
const icones = ["🖕", "😛"].map((emoji) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>${emoji}</text></svg>`)}`);

let estado = "presente";
let prazo = 0;
let batidaAtual = -1;
let inicioDaFesta = 0;
let inclinacao = 0;
let proximaSacudida = 0;

document.documentElement.style.setProperty("--batida", `${60 / CONFIG.bpm}s`);

grito.replaceChildren(...[...grito.textContent].map((letra, i) => {
  const span = document.createElement("span");
  span.textContent = letra;
  span.style.setProperty("--i", i);
  span.setAttribute("aria-hidden", "true");
  return span;
}));

function vibrar(padrao) {
  navigator.vibrate?.(padrao);
}

function semVideo() {
  tv.hidden = true;
  botaoSom.hidden = true;
}

function carregarVideo() {
  if (location.protocol === "file:") {
    video.src = arquivo;
    return;
  }
  fetch(arquivo)
    .then((resposta) => (resposta.ok ? resposta.blob() : Promise.reject()))
    .then((conteudo) => URL.createObjectURL(conteudo))
    .catch(() => arquivo)
    .then((origem) => {
      if (!video.getAttribute("src")) video.src = origem;
    });
}

function tocar() {
  video.muted = false;
  return video.play().catch(() => (botaoSom.textContent = "Tocar o som"));
}

function liberarSom() {
  video.muted = true;
  video.play().catch(() => {});
  video.pause();
  video.currentTime = CONFIG.inicio;
}

function soltarMusica() {
  if (tv.hidden) return;
  video.currentTime = CONFIG.inicio;
  tocar();
}

function agendarMusica() {
  clearTimeout(prazo);
  prazo = setTimeout(soltarMusica, 60000 / CONFIG.bpm);
}

function abrir() {
  if (estado !== "presente") return;
  estado = "abrindo";
  presente.classList.add("abrindo");
  legenda.textContent = "Abrindo...";
  if (!tv.hidden) {
    if (!video.getAttribute("src")) video.src = arquivo;
    liberarSom();
  }
  vibrar(Array(Math.round(CONFIG.tremer / 100) * 2 - 1).fill(0).map((_, i) => (i % 2 ? 60 : 40)));
  prazo = setTimeout(abrirTampa, CONFIG.tremer);
}

function abrirTampa() {
  presente.classList.add("aberta");
  vibrar(200);
  prazo = setTimeout(estourar, CONFIG.tampa);
}

function clarao() {
  if (calmo) return;
  $("clarao").animate([{ opacity: 0.9 }, { opacity: 0 }], { duration: 500, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
}

function pintar(cor) {
  corDaBarra.content = cor;
  fundo.style.background = cor;
  document.body.style.background = cor;
  document.documentElement.style.background = cor;
}

function marcarBatida(agora) {
  if (estado !== "festa") return;
  if (!tv.hidden && video.paused) return;
  const segundos = tv.hidden ? (agora - inicioDaFesta) / 1000 : video.currentTime - CONFIG.inicio;
  const batida = Math.max(0, Math.floor((segundos * CONFIG.bpm) / 60));
  if (batida === batidaAtual) return;
  batidaAtual = batida;
  if (batida > 1) vibrar(batida % 4 === 0 ? 140 : 60);
  const vez = Math.floor(batida / 2) % 2;
  document.title = titulos[vez];
  iconeDaAba.href = icones[vez];
  if (calmo) return;
  pintar(CORES_DA_BATIDA[batida % CORES_DA_BATIDA.length]);
  if (batida % 16 === 8) {
    principal.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], { duration: 700, easing: "cubic-bezier(0.77, 0, 0.175, 1)" });
  }
}

function estourar() {
  if (estado === "festa") return;
  estado = "festa";
  const caixa = cenaPresente.getBoundingClientRect();
  const alvo = presente.getBoundingClientRect();
  Object.assign(cenaPresente.style, {
    position: "fixed",
    left: `${caixa.left}px`,
    top: `${caixa.top}px`,
    width: `${caixa.width}px`
  });
  cenaPresente.classList.add("saindo");
  setTimeout(() => (cenaPresente.hidden = true), 700);

  document.body.dataset.fase = "festa";
  cenaFesta.hidden = false;
  window.scrollTo(0, 0);
  botaoSom.textContent = video.paused ? "Tocar o som" : "Parar o som";
  if ("mediaSession" in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({ title: titulos[0], artist: $("faixaTexto").textContent });
  }
  festejar(alvo.left + alvo.width / 2, alvo.top + alvo.height / 2);
  agendarMusica();
}

function festejar(x, y) {
  batidaAtual = -1;
  inicioDaFesta = performance.now();
  pintar(CORES_DA_BATIDA[0]);
  clarao();
  confete(x, y);
  vibrar([250, 70, 250]);
  document.body.dataset.estouro = "";
  setTimeout(() => delete document.body.dataset.estouro, 1100);
}

presente.addEventListener("click", abrir);

$("denovo").addEventListener("click", () => {
  video.pause();
  cenaFesta.hidden = true;
  void cenaFesta.offsetWidth;
  cenaFesta.hidden = false;
  festejar(innerWidth / 2, innerHeight / 2);
  agendarMusica();
});

botaoSom.addEventListener("click", () => {
  clearTimeout(prazo);
  if (video.paused) tocar();
  else {
    video.pause();
    vibrar(0);
  }
});

video.addEventListener("play", () => (botaoSom.textContent = "Parar o som"));
video.addEventListener("pause", () => (botaoSom.textContent = "Tocar o som"));
video.addEventListener("loadedmetadata", () => {
  if (estado === "presente") video.currentTime = CONFIG.inicio;
});
video.addEventListener("ended", () => {
  video.currentTime = CONFIG.inicio;
  tocar();
});
video.addEventListener("error", semVideo);

window.addEventListener("pointerdown", (evento) => {
  if (estado !== "festa" || evento.target.closest("button, a, .tv")) return;
  explosaoEmoji(evento.clientX, evento.clientY);
  vibrar(50);
});

window.addEventListener("deviceorientation", (evento) => {
  if (calmo || evento.gamma === null) return;
  inclinacao = Math.max(-40, Math.min(40, evento.gamma));
  dedao.style.translate = `${inclinacao}px 0`;
});

window.addEventListener("devicemotion", (evento) => {
  const forca = evento.accelerationIncludingGravity;
  if (estado !== "festa" || !forca || performance.now() < proximaSacudida) return;
  if (Math.hypot(forca.x, forca.y, forca.z) < 25) return;
  proximaSacudida = performance.now() + 800;
  explosaoEmoji(largura / 2, altura / 2);
  vibrar(200);
});

const canvas = $("efeitos");
const ctx = canvas.getContext("2d");
const EMOJIS = ["🖕", "😛", "😜", "🖕", "😝"];
const CORES = ["#ffe600", "#3dff8f", "#ffffff", "#00e5ff", "#ff2e97", "#ffc83d"];
const sprites = EMOJIS.map((emoji) => ({ imagem: criarSprite(emoji), dedo: emoji === "🖕" }));
let largura = 0;
let altura = 0;
let particulas = [];
let flocos = [];
let antes = performance.now();
let proximaChuva = 0;

function sortear(min, max) {
  return min + Math.random() * (max - min);
}

function escolher(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}

function criarSprite(emoji) {
  const tela = document.createElement("canvas");
  tela.width = tela.height = 128;
  const g = tela.getContext("2d");
  g.font = '100px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(emoji, 64, 70);
  return tela;
}

function ajustarTela() {
  const densidade = Math.min(window.devicePixelRatio || 1, 2);
  largura = window.innerWidth;
  altura = window.innerHeight;
  canvas.width = largura * densidade;
  canvas.height = altura * densidade;
  ctx.setTransform(densidade, 0, 0, densidade, 0, 0);
  flocos = Array.from({ length: Math.min(90, Math.round(largura / 12)) }, () => ({
    x: sortear(0, largura),
    y: sortear(0, altura),
    r: sortear(1.5, 4.5),
    fase: sortear(0, 6.3)
  }));
}

function confete(x, y) {
  const total = calmo ? 40 : 180;
  for (let i = 0; i < total; i++) {
    particulas.push({
      x,
      y,
      vx: sortear(-520, 520),
      vy: sortear(-1000, -150),
      peso: 900,
      giro: sortear(0, 6.3),
      vgiro: sortear(-10, 10),
      tam: sortear(7, 15),
      cor: escolher(CORES)
    });
  }
  explosaoEmoji(x, y);
}

function explosaoEmoji(x, y) {
  const total = calmo ? 6 : 18;
  for (let i = 0; i < total; i++) {
    const angulo = (i / total) * Math.PI * 2;
    const forca = sortear(220, 540);
    particulas.push({
      x,
      y,
      vx: Math.cos(angulo) * forca,
      vy: Math.sin(angulo) * forca - 220,
      peso: 700,
      giro: sortear(-0.5, 0.5),
      vgiro: sortear(-4, 4),
      tam: sortear(38, 68),
      sprite: escolher(sprites)
    });
  }
}

function chover() {
  particulas.push({
    x: sortear(0, largura),
    y: -60,
    vx: sortear(-30, 30),
    vy: calmo ? sortear(60, 90) : sortear(140, 300),
    peso: 0,
    giro: sortear(-0.6, 0.6),
    vgiro: calmo ? 0 : sortear(-2.5, 2.5),
    tam: sortear(30, 62),
    sprite: escolher(sprites)
  });
}

function desenharNeve(agora, dt) {
  ctx.fillStyle = "#fff";
  for (const floco of flocos) {
    if (!calmo) {
      floco.y += floco.r * 14 * dt;
      floco.x += Math.sin(agora / 900 + floco.fase) * 14 * dt;
      if (floco.y > altura + 6) floco.y = -6;
    }
    ctx.beginPath();
    ctx.arc(floco.x, floco.y, floco.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function animar(agora) {
  const dt = Math.min((agora - antes) / 1000, 0.05);
  antes = agora;
  marcarBatida(agora);
  ctx.clearRect(0, 0, largura, altura);

  if (estado !== "festa") {
    desenharNeve(agora, dt);
  } else if (agora > proximaChuva && particulas.length < (calmo ? 12 : Math.min(260, 40 + largura / 8))) {
    chover();
    proximaChuva = agora + (calmo ? 700 : 110);
  }

  particulas = particulas.filter((p) => p.y < altura + 90 && p.x > -90 && p.x < largura + 90);
  for (const p of particulas) {
    p.vy += p.peso * dt;
    p.vx *= 1 - 0.6 * dt;
    p.x += (p.vx + inclinacao * 5) * dt;
    p.y += p.vy * dt;
    p.giro += p.vgiro * dt;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.sprite?.dedo ? Math.sin(agora / 140 + p.vgiro) * 0.45 : p.giro);
    if (p.sprite) {
      ctx.drawImage(p.sprite.imagem, -p.tam / 2, -p.tam / 2, p.tam, p.tam);
    } else {
      ctx.fillStyle = p.cor;
      ctx.fillRect(-p.tam / 2, -p.tam / 4, p.tam, p.tam / 2);
    }
    ctx.restore();
  }

  requestAnimationFrame(animar);
}

window.addEventListener("resize", ajustarTela);
ajustarTela();
requestAnimationFrame(animar);
carregarVideo();
