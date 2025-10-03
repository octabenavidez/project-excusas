/* ============================= */
/* 🎯 Elementos del DOM */
/* ============================= */
const els = {
  quote: document.getElementById("quote"),
  author: document.getElementById("author"),
  countPill: document.getElementById("countPill"),
  tagPill: document.getElementById("tagPill"),
  status: document.getElementById("status"),
  btnRandom: document.getElementById("btnRandom"),
  btnCopy: document.getElementById("btnCopy"),
  btnTheme: document.getElementById("btnTheme"),
  btnShare: document.getElementById("btnShare"),
  btnAuto: document.getElementById("btnAuto"),
  btnLike: document.getElementById("btnLike"),
  stars: document.querySelectorAll("#stars span"),
  ratingAverage: document.getElementById("ratingAverage"),
};

/* ============================= */
/* 📦 Estado de la App */
/* ============================= */
let EXCUSES = [];
let deck = [];
let current = -1;
let autoInterval = null;

/* ============================= */
/* 🎨 Tema (claro/oscuro) */
/* ============================= */
function applyTheme(theme) {
  document.body.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);

  const icon = document.getElementById("themeIcon");
  const label = document.getElementById("themeLabel");

  if (theme === "dark") {
    icon.setAttribute("name", "sunny-outline");
    label.textContent = "Claro";
  } else {
    icon.setAttribute("name", "moon-outline");
    label.textContent = "Oscuro";
  }
}

function initTheme() {
  const saved = localStorage.getItem("theme");
  if (saved) {
    applyTheme(saved);
  } else {
    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;
    applyTheme(prefersDark ? "dark" : "light");
  }
}

els.btnTheme.addEventListener("click", () => {
  const currentTheme = document.body.getAttribute("data-theme");
  applyTheme(currentTheme === "dark" ? "light" : "dark");
});

/* ============================= */
/* 🛠️ Utilidades */
/* ============================= */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clamp = (n, min, max) => Math.max(min, Math.min(n, max));

function normalize(raw) {
  const arr = Array.isArray(raw) ? raw : [];
  return arr.map((item) => ({
    text: String(item.text || "").trim(),
    author: item.author?.toString().trim() || "",
    tag: item.tag?.toString().trim() || "",
    likes: item.likes ?? 0,
    rating: typeof item.rating === "number" ? item.rating : 0,
    image: item.image ? String(item.image).trim() : "",
  }));
}

function shuffle(n) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function updateCount() {
  els.countPill.textContent = `${EXCUSES.length} excusas cargadas`;
}

function setStatus(msg, ok = true) {
  els.status.textContent = msg;
  els.status.style.color = ok ? "var(--text-success)" : "var(--text-error)";
}

/* ============================= */
/* 🖋️ Renderizado */
/* ============================= */
async function typeText(el, text) {
  el.textContent = "";
  const steps = clamp(Math.ceil(text.length / 2), 12, 60);
  for (let i = 1; i <= steps; i++) {
    const end = Math.round(text.length * (i / steps));
    el.textContent = "“" + text.slice(0, end) + "”";
    await sleep(12);
  }
}

function updateStars(item) {
  els.stars.forEach((s) => {
    const icon = s.querySelector("ion-icon");
    icon.setAttribute("name", "star-outline");
    s.classList.remove("active");
  });

  if (item.rating > 0) {
    els.stars.forEach((s) => {
      const value = parseInt(s.dataset.star);
      const icon = s.querySelector("ion-icon");
      if (value <= item.rating) {
        icon.setAttribute("name", "star");
        s.classList.add("active");
      }
    });
    els.ratingAverage.textContent = `(${item.rating})`;
  } else {
    els.ratingAverage.textContent = "(0)";
  }
}

async function show(idx) {
  const item = EXCUSES[idx];
  if (!item) return;

  els.btnRandom.classList.add("spin");
  setTimeout(() => els.btnRandom.classList.remove("spin"), 600);

  await typeText(els.quote, item.text);
  launchConfetti();

  els.author.textContent = item.author ? `— ${item.author}` : "";

  // Imagen
  const imgEl = document.getElementById("quoteImage");
  if (item.image) {
    imgEl.src = item.image;
    imgEl.style.display = "block";
  } else {
    imgEl.style.display = "none";
  }

  updateStars(item);

  // Like
  const icon = document.getElementById("likeIcon");
  if (item.liked) {
    els.btnLike.classList.add("liked");
    icon.setAttribute("name", "thumbs-up");
  } else {
    els.btnLike.classList.remove("liked");
    icon.setAttribute("name", "thumbs-up-outline");
  }

  current = idx;
}

/* ============================= */
/* 🎮 Acciones */
/* ============================= */
function next() {
  if (EXCUSES.length === 0) return;
  if (deck.length === 0) deck = shuffle(EXCUSES.length);
  const idx = deck.pop();
  show(idx);
}

els.btnRandom.addEventListener("click", next);

document.addEventListener("keydown", (e) => {
  // Ignorar si estamos escribiendo en un input, textarea o select
  const tag = e.target.tagName.toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select") {
    return; // no interceptar la tecla
  }

  if (e.code === "Space") {
    e.preventDefault();
    next();

    if (document.body.classList.contains("auto-mode")) {
      if (autoInterval) clearInterval(autoInterval);
      autoInterval = setInterval(next, 8000);
    }
  }
});

els.btnCopy.addEventListener("click", async () => {
  const text = `${els.quote.textContent} ${els.author.textContent}`.trim();
  try {
    await navigator.clipboard.writeText(text);
    setStatus("Copiado al portapapeles ✅");
  } catch {
    setStatus("No se pudo copiar 😢", false);
  }
  setTimeout(() => setStatus("Cargado: quotes.js ✅"), 2500);
});

els.btnShare.addEventListener("click", () => {
  const text = `${els.quote.textContent} ${els.author.textContent}`.trim();
  const shareText = `${text} 🤣`;
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    shareText
  )}`;
  window.open(twitterUrl, "_blank");
});

els.stars.forEach((star) => {
  star.addEventListener("click", () => {
    if (current >= 0) {
      const value = parseInt(star.dataset.star);
      EXCUSES[current].rating = value;
      updateStars(EXCUSES[current]);
    }
  });
});

/* ============================= */
/* 🖥️ Modo Automático */
/* ============================= */
els.btnAuto.addEventListener("click", () => {
  document.body.classList.toggle("auto-mode");

  if (document.body.classList.contains("auto-mode")) {
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen();
    } else if (document.documentElement.webkitRequestFullscreen) {
      document.documentElement.webkitRequestFullscreen();
    }
    els.btnAuto.textContent = "❌ Salir modo automático";
    autoInterval = setInterval(next, 8000);
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    }
    els.btnAuto.textContent = "🖥️ Modo automático";
    if (autoInterval) clearInterval(autoInterval);
  }
});

document.addEventListener("fullscreenchange", () => {
  if (
    !document.fullscreenElement &&
    document.body.classList.contains("auto-mode")
  ) {
    document.body.classList.remove("auto-mode");
    els.btnAuto.textContent = "🖥️ Modo automático";
    if (autoInterval) clearInterval(autoInterval);
  }
});

/* ============================= */
/* 🎉 Confetti */
/* ============================= */
function launchConfetti() {
  const count = 200;
  const defaults = { origin: { y: 0.7 } };

  function fire(particleRatio, opts) {
    confetti({
      ...defaults,
      ...opts,
      particleCount: Math.floor(count * particleRatio),
    });
  }

  fire(0.25, { spread: 26, startVelocity: 55 });
  fire(0.2, { spread: 60 });
  fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
  fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
  fire(0.1, { spread: 120, startVelocity: 45 });
}

/* ============================= */
/* 👍 Like (toggle) */
/* ============================= */
els.btnLike.addEventListener("click", () => {
  if (current >= 0) {
    const item = EXCUSES[current];
    const icon = document.getElementById("likeIcon");

    if (item.liked) {
      item.liked = false;
      els.btnLike.classList.remove("liked");
      icon.setAttribute("name", "thumbs-up-outline");
    } else {
      item.liked = true;
      els.btnLike.classList.add("liked");
      icon.setAttribute("name", "thumbs-up");
    }
  }
});

/* ============================= */
/* 📩 Modal de Sugerencias */
/* ============================= */
const modal = document.getElementById("suggestionModal");
const btnSuggest = document.getElementById("btnSuggest");
const closeModal = document.getElementById("closeModal");
const suggestionForm = document.getElementById("suggestionForm");

// abrir modal
btnSuggest.addEventListener("click", () => {
  modal.style.display = "block";
});

// cerrar modal
closeModal.addEventListener("click", () => {
  modal.style.display = "none";
});

// cerrar si clic fuera del modal
window.addEventListener("click", (e) => {
  if (e.target === modal) modal.style.display = "none";
});

// enviar sugerencia
suggestionForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const newExcuse = {
    text: document.getElementById("excuseText").value.trim(),
    author: document.getElementById("excuseAuthor").value.trim(),
    likes: 0,
    rating: 0,
    image: document.getElementById("excuseImage").value.trim(),
  };

  EXCUSES.push(newExcuse);
  updateCount();
  setStatus("✅ Excusa agregada con éxito");

  suggestionForm.reset();
  modal.style.display = "none";

  show(EXCUSES.length - 1);
});

// ------------------ Descargar Excusa ------------------
els.btnDownload = document.getElementById("btnDownload");

els.btnDownload.addEventListener("click", async () => {
  try {
    // Detectar el tema actual
    const theme = document.body.getAttribute("data-theme") || "light";

    // 👉 Clonar la card visible
    const cardOriginal = document.getElementById("cardDownload");
    const cardClone = cardOriginal.cloneNode(true);

    // Ocultar el clon y darle las clases de exportación
    cardClone.style.position = "absolute";
    cardClone.style.left = "-9999px"; // fuera de la pantalla
    cardClone.classList.add("export-mode", theme);

    // Agregar el clon al body temporalmente
    document.body.appendChild(cardClone);

    // Generar el canvas desde el clon
    const canvas = await html2canvas(cardClone, {
      backgroundColor: null,
      scale: 2,
      useCORS: true,
    });

    // Eliminar el clon después
    document.body.removeChild(cardClone);

    // Descargar
    const dataURL = canvas.toDataURL("image/png");
    const link = document.createElement("a");

    const item = EXCUSES[current];
    const safeText = item?.text?.slice(0, 20).replace(/\s+/g, "_") || "excusa";
    link.download = `excusa-${safeText}.png`;
    link.href = dataURL;
    link.click();

    setStatus("📥 Excusa descargada como imagen ✅");
  } catch (err) {
    console.error("Error al generar la imagen:", err);
    setStatus("❌ Error al descargar la excusa", false);
  }
});

/* ============================= */
/* 🚀 Inicialización */
/* ============================= */
function init() {
  EXCUSES = normalize(QUOTES);
  deck = shuffle(EXCUSES.length);
  updateCount();
  setStatus("Cargado: quotes.js ✅");
  next();
}

init();
