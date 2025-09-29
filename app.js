// ------------------ Elementos ------------------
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

// ------------------ Estado ------------------
let EXCUSES = [];
let deck = [];
let current = -1;
let autoInterval = null;

// ------------------ Tema ------------------
function applyTheme(theme) {
  document.body.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);

  const icon = document.getElementById("themeIcon");
  const label = document.getElementById("themeLabel");

  if (theme === "dark") {
    icon.setAttribute("name", "sunny-outline"); // ☀️ Ionicon
    label.textContent = "Claro";
  } else {
    icon.setAttribute("name", "moon-outline"); // 🌙 Ionicon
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

// ------------------ Utilidades ------------------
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
    image: item.image ? String(item.image).trim() : "", // 👈 ahora sí conserva la imagen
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

// ------------------ Render ------------------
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
    icon.setAttribute("name", "star-outline"); // reset
    s.classList.remove("active");
  });

  if (item.rating > 0) {
    els.stars.forEach((s) => {
      const value = parseInt(s.dataset.star);
      const icon = s.querySelector("ion-icon");
      if (value <= item.rating) {
        icon.setAttribute("name", "star"); // relleno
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

  // Imagen asociada
  const imgEl = document.getElementById("quoteImage");
  if (item.image) {
    imgEl.src = item.image;
    imgEl.style.display = "block";
  } else {
    imgEl.style.display = "none";
  }

  // ⭐ Reiniciar estrellas
  updateStars(item);

  // 👍 Reiniciar estado de like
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

// ------------------ Acciones ------------------
function next() {
  if (EXCUSES.length === 0) return;
  if (deck.length === 0) deck = shuffle(EXCUSES.length);
  const idx = deck.pop();
  show(idx);
}

els.btnRandom.addEventListener("click", next);

document.addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    e.preventDefault();
    next();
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

els.btnLike.addEventListener("click", () => {
  if (current >= 0) {
    EXCUSES[current].likes++;
    els.likeCount.textContent = EXCUSES[current].likes;
  }
});

els.stars.forEach((star) => {
  star.addEventListener("click", () => {
    if (current >= 0) {
      const value = parseInt(star.dataset.star);
      EXCUSES[current].rating = value; // reemplaza voto anterior
      updateStars(EXCUSES[current]);
    }
  });
});

// ------------------ Auto Modo ------------------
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

// ------------------ Confetti ------------------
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

// ------------------ Like Toggle ------------------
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

// ------------------ Boot ------------------
function init() {
  EXCUSES = normalize(QUOTES);
  deck = shuffle(EXCUSES.length);
  updateCount();
  setStatus("Cargado: quotes.js ✅");
  next();
}

init();
