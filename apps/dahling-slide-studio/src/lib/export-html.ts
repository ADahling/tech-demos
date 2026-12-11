import type { Deck } from "@/lib/types"
import { stageSize } from "@/lib/types"
import type { Theme } from "@/lib/themes"
import { onAccent } from "@/lib/themes"

import slideCss from "@/slides.css?raw"

function downloadText(filename: string, contents: string) {
  const blob = new Blob([contents], { type: "text/html;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

function escapeText(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}

/**
 * One self-contained HTML file: the print-deck DOM (already themed), slide CSS,
 * and a small controller. Fonts load from Google Fonts, the same families
 * Frontend Slides uses. Images are already data URLs.
 */
export function downloadDeckHtml(printRoot: HTMLElement, deck: Deck, theme: Theme, filename: string) {
  const { w, h } = stageSize(deck.aspect)
  const clone = printRoot.cloneNode(true) as HTMLElement
  clone.querySelectorAll("[contenteditable]").forEach((node) => node.removeAttribute("contenteditable"))
  clone.querySelectorAll(".edit-only").forEach((node) => node.remove())
  clone.querySelectorAll(".slide").forEach((node, index) => {
    node.classList.toggle("is-active", index === 0)
    node.classList.toggle("is-still", index !== 0)
  })

  const page = deck.aspect === "16:9" ? "landscape" : "portrait"
  const ink = onAccent(deck.accent)
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeText(deck.name)}</title>
<link rel="stylesheet" href="${theme.googleHref}">
<style>
${slideCss.replace(/@import[^;]+;\n/g, "")}
:root { color-scheme: dark; }
html, body { margin: 0; height: 100%; overflow: hidden; background: ${theme.stage}; }
.deck-viewport { position: fixed; inset: 0; overflow: hidden; background: ${theme.stage}; }
.deck-stage { position: absolute; left: 0; top: 0; width: ${w}px; height: ${h}px; transform-origin: 0 0; }
.deck-stage .slide { position: absolute; inset: 0; visibility: hidden; opacity: 0; }
.deck-stage .slide.is-active { visibility: visible; opacity: 1; z-index: 1; }
.deck-controls {
  position: fixed; left: 50%; bottom: 18px; transform: translateX(-50%);
  display: flex; gap: 10px; align-items: center; z-index: 5;
  color: #f4efe6; font: 500 13px/1 ${theme.body}, sans-serif; letter-spacing: 0.14em;
  text-transform: uppercase;
}
.deck-controls button {
  appearance: none; border: 0; background: transparent; color: inherit;
  font: inherit; letter-spacing: inherit; text-transform: inherit; cursor: pointer;
  padding: 8px 10px;
}
.deck-dots { display: flex; gap: 6px; }
.deck-dots i { width: 7px; height: 7px; border-radius: 99px; background: rgba(255,255,255,0.35); display: block; }
.deck-dots i.on { background: ${deck.accent}; }
@media (prefers-reduced-motion: reduce) {
  .slide .reveal { animation: none !important; opacity: 1 !important; transform: none !important; }
}
@page { margin: 0; size: ${page}; }
@media print {
  html, body { overflow: visible; height: auto; background: white; }
  .deck-viewport { position: static; overflow: visible; background: white; }
  .deck-stage { position: static; width: auto; height: auto; transform: none !important; }
  .deck-stage .slide {
    position: relative; display: block; visibility: visible; opacity: 1;
    width: 100vw; height: 100vh; break-after: page; page-break-after: always;
  }
  .deck-stage .slide:last-child { break-after: auto; page-break-after: auto; }
  .deck-controls { display: none !important; }
}
</style>
</head>
<body>
<!--
  Dahling Slide Studio
  Stage model, presets, and reveal motion adapted from Frontend Slides by Zara Zhang
  https://github.com/zarazhangrui/frontend-slides
  MIT License. Copyright (c) 2025 Zara Zhang.
  Dahling Pink and this deck's copy are original to the studio.
-->
<div class="deck-viewport">
  <main class="deck-stage" id="deckStage" data-w="${w}" data-h="${h}" data-accent="${deck.accent}" data-on-accent="${ink}">
    ${clone.innerHTML}
  </main>
</div>
<div class="deck-controls">
  <button type="button" id="prev" aria-label="Previous slide">Prev</button>
  <div class="deck-dots" id="dots"></div>
  <span id="count"></span>
  <button type="button" id="next" aria-label="Next slide">Next</button>
</div>
<script>
(function () {
  var stage = document.getElementById("deckStage");
  var slides = Array.prototype.slice.call(stage.querySelectorAll(".slide"));
  var index = 0;
  var dots = document.getElementById("dots");
  var count = document.getElementById("count");
  slides.forEach(function (_, i) {
    var mark = document.createElement("i");
    mark.addEventListener("click", function () { show(i); });
    dots.appendChild(mark);
  });
  function scale() {
    var w = Number(stage.dataset.w);
    var h = Number(stage.dataset.h);
    var factor = Math.min(window.innerWidth / w, window.innerHeight / h);
    var x = (window.innerWidth - w * factor) / 2;
    var y = (window.innerHeight - h * factor) / 2;
    stage.style.transform = "translate(" + x + "px," + y + "px) scale(" + factor + ")";
  }
  function show(next) {
    index = (next + slides.length) % slides.length;
    slides.forEach(function (slide, i) {
      var on = i === index;
      slide.classList.toggle("is-active", on);
      slide.classList.toggle("is-still", !on);
      if (on) {
        slide.classList.remove("is-active");
        void slide.offsetWidth;
        slide.classList.add("is-active");
        slide.classList.remove("is-still");
      }
    });
    Array.prototype.forEach.call(dots.children, function (dot, i) {
      dot.classList.toggle("on", i === index);
    });
    count.textContent = (index + 1) + " / " + slides.length;
  }
  function step(dir) { show(index + dir); }
  document.getElementById("prev").addEventListener("click", function () { step(-1); });
  document.getElementById("next").addEventListener("click", function () { step(1); });
  document.addEventListener("keydown", function (event) {
    if (event.key === "ArrowRight" || event.key === "PageDown" || event.key === " ") { event.preventDefault(); step(1); }
    else if (event.key === "ArrowLeft" || event.key === "PageUp") { event.preventDefault(); step(-1); }
    else if (event.key === "Home") { event.preventDefault(); show(0); }
    else if (event.key === "End") { event.preventDefault(); show(slides.length - 1); }
  });
  var startX = null;
  stage.addEventListener("pointerdown", function (event) { startX = event.clientX; });
  stage.addEventListener("pointerup", function (event) {
    if (startX == null) return;
    var dx = event.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
  });
  var locked = false;
  window.addEventListener("wheel", function (event) {
    if (locked || Math.abs(event.deltaY) < 24) return;
    locked = true;
    step(event.deltaY > 0 ? 1 : -1);
    setTimeout(function () { locked = false; }, 700);
  }, { passive: true });
  scale();
  window.addEventListener("resize", scale);
  show(0);
})();
</script>
</body>
</html>`

  downloadText(filename, html)
}
