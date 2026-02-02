const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const hintText = document.getElementById("hintText");
const buttonLayer = document.getElementById("buttonLayer");

const overlay = document.getElementById("overlay");
const confetti = document.getElementById("confetti");
const closePopupBtn = document.getElementById("closePopupBtn");

const pillButtons = Array.from(document.querySelectorAll(".pill[data-tag]"));
const selectedTagsEl = document.getElementById("selectedTags");
const cafeListEl = document.getElementById("cafeList");
const mapsLinkEl = document.getElementById("mapsLink");

let noAttempts = 0;
let noIsRedYes = false;

const selectedTags = new Set();

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function encodeQuery(q) {
  return encodeURIComponent(q.trim());
}

function prefersReducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
}

function teleportNoButton() {
  if (!noBtn || noIsRedYes) return;

  const padding = 14;
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  // Temporarily make it fixed so we can place anywhere.
  noBtn.style.position = "fixed";
  noBtn.style.zIndex = "60";
  noBtn.style.left = "0px";
  noBtn.style.top = "0px";
  noBtn.style.right = "auto";
  noBtn.style.transform = "translate(0, 0)";

  const rect = noBtn.getBoundingClientRect();

  const maxX = vw - rect.width - padding;
  const maxY = vh - rect.height - padding;

  // Bias toward "near you but not clickable" chaos.
  const x = clamp(randomBetween(padding, maxX), padding, maxX);
  const y = clamp(randomBetween(padding + 64, maxY), padding + 64, maxY);

  noBtn.style.left = `${x}px`;
  noBtn.style.top = `${y}px`;

  noAttempts += 1;

  if (noAttempts === 1) {
    hintText.textContent = "nice try. it’s literally teleporting";
  } else if (noAttempts === 2) {
    hintText.textContent = "ok that was kinda personal. still no click for you";
  } else if (noAttempts >= 3) {
    transformNoIntoRedYes();
  }
}

function transformNoIntoRedYes() {
  if (noIsRedYes) return;
  noIsRedYes = true;

  noBtn.classList.remove("btn--no");
  noBtn.classList.add("btn--redyes");
  noBtn.textContent = "yes (but in red)";

  // Snap it back into the layer so it feels “owned”.
  noBtn.style.position = "absolute";
  noBtn.style.zIndex = "";
  noBtn.style.left = "50%";
  noBtn.style.top = "50%";
  noBtn.style.right = "auto";
  noBtn.style.transform = "translate(-50%, -50%)";

  hintText.textContent = "fine. you earned it. choose the red yes";
}

function openCelebration() {
  overlay.classList.add("is-open");
  overlay.setAttribute("aria-hidden", "false");

  burstHearts();
}

function closeCelebration() {
  overlay.classList.remove("is-open");
  overlay.setAttribute("aria-hidden", "true");
  confetti.innerHTML = "";
}

function burstHearts() {
  confetti.innerHTML = "";

  const count = prefersReducedMotion() ? 28 : 72;
  const emojis = ["💖", "💘", "💗", "💞", "💝", "🫶"];

  for (let i = 0; i < count; i += 1) {
    const el = document.createElement("span");
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];

    const x = `${randomBetween(12, 88)}vw`;
    const y = `${randomBetween(18, 82)}vh`;
    const dx = `${randomBetween(-220, 220)}px`;
    const dy = `${randomBetween(-260, 260)}px`;
    const r = `${randomBetween(-30, 30)}deg`;
    const s = `${randomBetween(18, 44)}px`;

    el.style.setProperty("--x", x);
    el.style.setProperty("--y", y);
    el.style.setProperty("--dx", dx);
    el.style.setProperty("--dy", dy);
    el.style.setProperty("--r", r);
    el.style.setProperty("--s", s);

    // stagger a little for “burst” feel
    el.style.animationDelay = `${Math.random() * 140}ms`;

    confetti.appendChild(el);
  }
}

function buildCafeSuggestions(tags) {
  const vibe = Array.from(tags);

  const suggestions = [
    {
      name: "bookstore cafe corner",
      tags: ["cozy", "lowkey", "soft", "taste"],
      desc: "quiet shelves + warm latte arc. zero chaos. maximum cute",
      query: "bookstore cafe cozy",
    },
    {
      name: "minimalist specialty coffee bar",
      tags: ["clean", "taste", "lowkey"],
      desc: "clean lines. clean espresso. your camera roll will thank you",
      query: "specialty coffee minimalist",
    },
    {
      name: "garden patio cafe",
      tags: ["cozy", "cute", "soft"],
      desc: "greenery, soft lighting, and main character whispers",
      query: "garden patio cafe",
    },
    {
      name: "dessert + milk tea spot",
      tags: ["cute", "vibes", "soft"],
      desc: "sweet treat energy. split a dessert. pretend it’s casual",
      query: "dessert cafe milk tea",
    },
    {
      name: "late-night cafe with playlists",
      tags: ["vibes", "taste", "flexible"],
      desc: "lofi, neon, and snack options. night mode approved",
      query: "late night cafe lofi",
    },
    {
      name: "trendy neon bistro cafe",
      tags: ["drippy", "vibes", "cute"],
      desc: "it’s giving neon + photos + loud laughs (in a good way)",
      query: "aesthetic neon cafe",
    },
    {
      name: "chill low-stress coffee lounge",
      tags: ["no-stress", "lowkey", "cozy"],
      desc: "soft seats. soft convo. soft launch of us",
      query: "quiet cozy cafe",
    },
  ];

  const scored = suggestions
    .map((s) => {
      const matches = s.tags.filter((t) => vibe.includes(t)).length;
      return { ...s, score: matches };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);

  // fallback if tags are "flexible/no-stress" only
  if (scored.length === 0 && vibe.length > 0) {
    return [
      {
        name: "any cozy cafe near you",
        desc: "you picked chill energy. let’s keep it simple and cute",
        query: "cozy cafe",
      },
      {
        name: "coffee + dessert near you",
        desc: "low effort, high payoff. instant valentine vibes",
        query: "coffee and dessert cafe",
      },
    ];
  }

  return scored.slice(0, 4);
}

function buildMapsUrl(tags) {
  const vibe = Array.from(tags);
  const base = "https://www.google.com/maps/search/?api=1&query=";
  const phrase = vibe.length
    ? `${vibe.slice(0, 4).join(" ")} cafe`
    : "cute cozy cafe";
  return `${base}${encodeQuery(`${phrase} near me`)}`;
}

function renderCafeSuggestions() {
  if (!selectedTagsEl || !cafeListEl || !mapsLinkEl) return;

  const tags = Array.from(selectedTags);

  selectedTagsEl.textContent = tags.length
    ? `selected: ${tags.join(", ")}`
    : "pick a few tags and i’ll cook up recs";

  mapsLinkEl.href = buildMapsUrl(selectedTags);

  cafeListEl.innerHTML = "";

  const suggestions = buildCafeSuggestions(selectedTags);
  if (!tags.length) return;

  suggestions.forEach((s) => {
    const li = document.createElement("li");
    const title = document.createElement("strong");
    title.textContent = s.name;

    const p = document.createElement("p");
    p.textContent = s.desc;

    const a = document.createElement("a");
    a.className = "mapslink";
    a.target = "_blank";
    a.rel = "noreferrer";
    a.href = `https://www.google.com/maps/search/?api=1&query=${encodeQuery(`${s.query} near me`)}`;
    a.textContent = "open in maps";

    li.appendChild(title);
    li.appendChild(p);
    li.appendChild(a);
    cafeListEl.appendChild(li);
  });
}

function wireVibeSelectors() {
  if (!pillButtons.length) return;

  pillButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const tag = btn.getAttribute("data-tag");
      if (!tag) return;

      if (selectedTags.has(tag)) selectedTags.delete(tag);
      else selectedTags.add(tag);

      btn.setAttribute("aria-pressed", selectedTags.has(tag) ? "true" : "false");
      renderCafeSuggestions();
    });
  });

  renderCafeSuggestions();
}

function wireNoButtonChaos() {
  // desktop hover-ish
  noBtn.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") teleportNoButton();
  });

  // mobile tap attempt
  noBtn.addEventListener("pointerdown", (e) => {
    if (noIsRedYes) return;
    e.preventDefault();
    teleportNoButton();
  });

  // keyboard focus attempt -> also yeet it, but only until it becomes red-yes
  noBtn.addEventListener("focus", () => {
    if (!noIsRedYes) teleportNoButton();
  });
}

function wireYesButtons() {
  const handler = () => openCelebration();

  yesBtn.addEventListener("click", handler);
  noBtn.addEventListener("click", () => {
    if (noIsRedYes) handler();
  });
}

function wireOverlay() {
  closePopupBtn.addEventListener("click", closeCelebration);
  overlay.addEventListener("click", (e) => {
    // click outside popup closes
    if (e.target === overlay) closeCelebration();
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && overlay.classList.contains("is-open")) closeCelebration();
  });
}

function wireEntryAnimations() {
  const nodes = Array.from(document.querySelectorAll("[data-animate]"));
  if (!("IntersectionObserver" in window)) {
    nodes.forEach((n) => n.classList.add("in-view"));
    return;
  }

  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("in-view");
      });
    },
    { threshold: 0.14 }
  );

  nodes.forEach((n) => obs.observe(n));
}

function init() {
  // keep layout stable if the "No" button went fixed earlier
  window.addEventListener("resize", () => {
    if (noIsRedYes) return;
    // If it's fixed and offscreen after rotate, re-teleport.
    if (noBtn.style.position === "fixed") teleportNoButton();
  });

  wireVibeSelectors();
  wireNoButtonChaos();
  wireYesButtons();
  wireOverlay();
  wireEntryAnimations();
}

init();

