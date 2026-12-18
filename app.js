"use strict";

const $ = selector => document.querySelector(selector);
const feature = $(".feature");
const filters = [...document.querySelectorAll(".filters button")];
const storageKey = "arcade188.favorites";
const favorites = new Set();
let filter = "all";
let selected = 0;

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(saved)) saved.forEach(id => favorites.add(id));
} catch {
  // Obľúbené fungujú aj bez prístupu k trvalému úložisku.
}

// Základný zoznam v HTML ostáva použiteľný aj bez JavaScriptu.
const games = [...document.querySelectorAll(".games li")].map(card => {
  const logo = card.querySelector(".wordmark");
  const button = $(".actions .heart").cloneNode(true);
  card.append(button);
  button.addEventListener("click", () => toggleFavorite(card.id));
  const game = {
    ...card.dataset,
    card, button, id: card.id, title: logo.alt, logo: logo.src,
    genre: card.dataset.genre || card.querySelector(".caption span").textContent,
    url: card.querySelector("a").href,
    browser: card.hasAttribute("data-browser"),
    download: card.hasAttribute("data-download")
  };
  updateHeart(button, game);
  return game;
});

const slides = [...games].sort((a, b) => Number("featured" in b) - Number("featured" in a));
const dots = slides.map((game, index) => {
  const dot = document.createElement("button");
  dot.setAttribute("aria-label", game.title);
  dot.title = game.title;
  dot.addEventListener("click", () => showSlide(index));
  $(".selectors").append(dot);
  return dot;
});

function updateHeart(button, game) {
  const saved = favorites.has(game.id);
  const title = saved ? "Odobrať z obľúbených" : "Pridať medzi obľúbené";
  button.title = title;
  button.setAttribute("aria-label", title + " – " + game.title);
  button.setAttribute("aria-pressed", saved);
}

function toggleFavorite(id) {
  if (favorites.has(id)) favorites.delete(id);
  else favorites.add(id);
  try {
    localStorage.setItem(storageKey, JSON.stringify([...favorites]));
  } catch {
    // V súkromnom režime môže byť zápis zakázaný.
  }
  const game = games.find(item => item.id === id);
  updateHeart(game.button, game);
  updateHeart($(".actions .heart"), slides[selected]);
  const focusLost = game.button === document.activeElement;
  renderList();
  if (focusLost && game.card.hidden) {
    (games.find(item => !item.card.hidden)?.button || $(".empty button")).focus();
  }
}

function showSlide(index) {
  selected = (index + slides.length) % slides.length;
  const game = slides[selected];
  const picture = document.createElement("picture");
  const small = document.createElement("source");
  small.media = "(max-width: 700px)";
  small.srcset = "assets/art/" + game.id + "-small.webp";
  const art = new Image();
  art.alt = "";
  art.fetchPriority = "high";
  picture.append(small, art);
  art.src = "assets/art/" + game.id + ".webp";
  $(".scene").replaceChildren(picture);
  feature.dataset.game = game.id;
  $("#genre-icon").setAttribute("href", "#" + game.icon);
  $("#genre").textContent = game.genre;
  $("#platform-icon").setAttribute("href", game.browser ? "#globe" : "#download");
  $("#platform").textContent = game.platform || "V prehliadači";
  $(".title-art").src = game.logo;
  $(".title-art").alt = game.title;
  $("#description").textContent = game.description;
  $("#launch").href = game.play || game.url;
  $("#launch use").setAttribute("href", game.browser ? "#play" : "#download");
  $("#launch span").textContent = game.action || (game.browser ? "Hrať teraz" : "Stiahnuť hru");
  $("#launch").setAttribute("aria-label", $("#launch span").textContent + " – " + game.title);
  updateHeart($(".actions .heart"), game);
  dots.forEach((dot, i) => dot.setAttribute("aria-pressed", selected === i));
}

function renderList() {
  const savedOnly = location.hash === "#oblubene";
  let visible = 0;
  games.forEach(game => {
    game.card.hidden = (savedOnly && !favorites.has(game.id)) || (filter !== "all" && !game[filter]);
    if (!game.card.hidden) visible++;
  });
  document.querySelectorAll("nav a").forEach(link => {
    if ((link.hash === "#oblubene") === savedOnly) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  feature.hidden = savedOnly;
  $("#heading").textContent = savedOnly ? "Obľúbené hry" : "Knižnica hier";
  $("#count").textContent = visible;
  filters.forEach(button => button.setAttribute("aria-pressed", button.dataset.filter === filter));
  $(".empty").hidden = visible !== 0;
  const hasSaved = games.some(game => favorites.has(game.id));
  $(".filters").hidden = savedOnly && !hasSaved;
  $(".empty h3").textContent = hasSaved ? "Žiadna hra v tomto výbere" : "Zatiaľ tu nemáš žiadne hry";
  $(".empty p").textContent = hasSaved
    ? "Skús zmeniť filter dostupnosti."
    : "Ťukni na srdiečko pri hre a nájdeš ju tu aj nabudúce v tomto prehliadači.";
  $(".empty button").textContent = hasSaved ? "Zobraziť všetky obľúbené" : "Prejsť do knižnice";
}

filters.forEach(button => button.addEventListener("click", () => {
  filter = button.dataset.filter;
  renderList();
}));

window.addEventListener("hashchange", () => {
  filter = "all";
  renderList();
  if (location.hash === "#oblubene" || location.hash === "#hry") window.scrollTo(0, 0);
});

$(".empty button").addEventListener("click", () => {
  if ($(".filters").hidden) location.hash = "hry";
  filter = "all";
  renderList();
  filters[0].focus();
});

$(".actions .heart").addEventListener("click", () => toggleFavorite(slides[selected].id));
$(".arrows button:first-child").addEventListener("click", () => showSlide(selected - 1));
$(".arrows button:last-child").addEventListener("click", () => showSlide(selected + 1));
$("#random").addEventListener("click", () => {
  if (feature.hidden) location.hash = "hry";
  showSlide(selected + 1 + Math.floor(Math.random() * (slides.length - 1)));
});

feature.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  showSlide(selected + (event.key === "ArrowRight" ? 1 : -1));
  if (dots.includes(event.target)) dots[selected].focus();
});

let start;
feature.addEventListener("touchstart", event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
feature.addEventListener("touchend", event => {
  if (!start) return;
  const dx = event.changedTouches[0].clientX - start.clientX;
  const dy = event.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) showSlide(selected + (dx < 0 ? 1 : -1));
  start = null;
}, { passive: true });

$("nav").hidden = $("#random").hidden = $("#count").hidden = false;
showSlide(0);
renderList();
