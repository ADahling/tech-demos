import {
  COMPOSITION_ID,
  DURATION_SECONDS,
  TURBO_HANDLE,
  type CompositionAssets,
  type FormatId,
  type PromoDraft,
  type StyleId,
  formatById,
} from "./types"

export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
}

function displayText(value: string): string {
  const trimmed = value.trim()
  return trimmed.length > 0 ? value : "\u00A0"
}

function kinetic(text: string, mode: "plain" | "chars" | "words"): string {
  const value = displayText(text)
  if (mode === "plain") return `<span class="line">${escapeHtml(value)}</span>`
  const parts = mode === "words" ? value.split(/(\s+)/) : [...value]
  return parts
    .map((part) => {
      if (part.trim().length === 0) {
        return `<span class="sp">${escapeHtml(part.length > 0 ? part : " ")}</span>`
      }
      return `<span class="ch">${escapeHtml(part)}</span>`
    })
    .join("")
}

function headlineMode(style: StyleId): "plain" | "chars" | "words" {
  switch (style) {
    case "luxe":
      return "plain"
    case "playful":
      return "chars"
    case "bold":
      return "words"
    default: {
      const neverStyle: never = style
      return neverStyle
    }
  }
}

function headlineSize(text: string, format: FormatId): number {
  const base = format === "story" ? 92 : format === "square" ? 64 : 78
  const length = [...text].length
  if (length > 34) return Math.round(base * 0.56)
  if (length > 24) return Math.round(base * 0.7)
  if (length > 16) return Math.round(base * 0.84)
  return base
}

function kicker(style: StyleId): string {
  switch (style) {
    case "luxe":
      return "Studio notes"
    case "playful":
      return "New drop"
    case "bold":
      return "Right now"
    default: {
      const neverStyle: never = style
      return neverStyle
    }
  }
}

function stingSub(style: StyleId): string {
  switch (style) {
    case "luxe":
      return "Digital"
    case "playful":
      return "Digital daily"
    case "bold":
      return "Digital"
    default: {
      const neverStyle: never = style
      return neverStyle
    }
  }
}

function confettiMarkup(): string {
  const colors = ["#fff6ea", "#14110f", "#ffe14a", "#ffffff", "#ffd0e8"]
  const bits = Array.from({ length: 18 }, (_, index) => {
    const left = (index * 53) % 100
    const width = 12 + (index % 4) * 7
    const height = width + (index % 3) * 8
    const color = colors[index % colors.length] ?? "#fff6ea"
    const radius = index % 2 === 0 ? 999 : 3
    return `<i class="bit" style="left:${left}%;width:${width}px;height:${height}px;background:${color};border-radius:${radius}px"></i>`
  })
  return `<div class="confetti" aria-hidden="true">${bits.join("")}</div>`
}

function stickerMarkup(): string {
  return `<div class="sticker sticker-star" aria-hidden="true">★</div><div class="sticker sticker-pill" aria-hidden="true">NEW</div><div class="sticker sticker-heart" aria-hidden="true">♥</div>`
}

function motionScript(style: StyleId, height: number, watermark: boolean): string {
  const mark = watermark
    ? `if (document.getElementById("mark")) { tl.fromTo("#mark", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" }, 2.05); }`
    : ""
  const register = `tl.set({}, {}, ${DURATION_SECONDS}); window.__timelines = window.__timelines || {}; window.__timelines.${COMPOSITION_ID} = tl;`

  switch (style) {
    case "luxe":
      return `const tl = gsap.timeline({ paused: true });
tl.fromTo("#photo-wrap", { scale: 1.14, opacity: 0 }, { scale: 1.03, opacity: 1, duration: 1.6, ease: "power3.out" }, 0.2);
tl.to("#photo-wrap", { scale: 1, duration: 4.3, ease: "none" }, 1.8);
tl.fromTo("#kicker", { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "power2.out" }, 1.0);
tl.fromTo("#rule", { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.95, ease: "power2.inOut" }, 1.15);
tl.fromTo("#headline", { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: "power3.out" }, 1.3);
tl.fromTo("#tagline", { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power2.out" }, 2.15);
${mark}
tl.to("#scene-body", { opacity: 0, y: -18, duration: 0.55, ease: "power2.inOut" }, 6.0);
tl.fromTo("#sting", { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power2.out" }, 6.15);
tl.fromTo(".sting-rule", { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: "power2.inOut" }, 6.35);
tl.fromTo(".sting-word", { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }, 6.4);
tl.fromTo(".sting-sub", { opacity: 0 }, { opacity: 1, duration: 0.45 }, 6.95);
${register}`
    case "playful":
      return `const tl = gsap.timeline({ paused: true });
tl.fromTo("#photo-wrap", { scale: 0.62, rotation: -8, opacity: 0 }, { scale: 1, rotation: -2.5, opacity: 1, duration: 0.75, ease: "back.out(1.7)" }, 0.12);
tl.fromTo("#kicker", { scale: 0.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: "back.out(2)" }, 0.28);
tl.fromTo("#headline .ch, #headline .sp", { y: 72, opacity: 0 }, { y: 0, opacity: 1, duration: 0.48, stagger: 0.028, ease: "back.out(1.8)" }, 0.4);
tl.fromTo(".sticker", { scale: 0 }, { scale: 1, duration: 0.42, stagger: 0.1, ease: "back.out(2.2)" }, 0.85);
tl.fromTo("#tagline", { scale: 0.72, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.42, ease: "back.out(2)" }, 1.7);
tl.fromTo(".bit", { y: -140 }, { y: ${height + 80}, rotation: 220, duration: 2.7, stagger: 0.05, ease: "power1.in" }, 0.15);
tl.to(".bit", { opacity: 0, duration: 0.3 }, 5.35);
tl.to("#photo-wrap", { y: -10, duration: 1.4, yoyo: true, repeat: 1, ease: "sine.inOut" }, 1.5);
${mark}
tl.to("#scene-body", { opacity: 0, duration: 0.25, ease: "power2.in" }, 6.0);
tl.fromTo("#sting", { opacity: 0 }, { opacity: 1, duration: 0.2 }, 6.12);
tl.fromTo(".sting-word", { scale: 0.35, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.55, ease: "back.out(1.9)" }, 6.12);
tl.fromTo(".sting-sub", { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: "power2.out" }, 6.62);
${register}`
    case "bold":
      return `const tl = gsap.timeline({ paused: true });
tl.set("#photo-wrap", { opacity: 1, scale: 1.18 }, 0.16);
tl.to("#photo-wrap", { scale: 1, duration: 0.2, ease: "power4.out" }, 0.16);
tl.fromTo("#panel", { xPercent: -110 }, { xPercent: 0, duration: 0.18, ease: "power4.inOut" }, 1.02);
tl.fromTo("#kicker", { opacity: 0 }, { opacity: 1, duration: 0.12 }, 1.08);
tl.fromTo("#headline .ch, #headline .sp", { y: 36, opacity: 0 }, { y: 0, opacity: 1, duration: 0.2, stagger: 0.05, ease: "power4.out" }, 1.14);
tl.fromTo("#tagline", { x: -28, opacity: 0 }, { x: 0, opacity: 1, duration: 0.16, ease: "power3.out" }, 2.05);
${mark}
tl.set("#flash", { opacity: 1 }, 6.0);
tl.set("#flash", { opacity: 0 }, 6.08);
tl.set("#scene-body", { opacity: 0 }, 6.08);
tl.set("#sting", { opacity: 1 }, 6.08);
tl.fromTo(".sting-bar", { scaleX: 0 }, { scaleX: 1, duration: 0.16, ease: "power4.out" }, 6.14);
tl.fromTo(".sting-word", { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.18, ease: "power3.out" }, 6.18);
tl.fromTo(".sting-sub", { opacity: 0 }, { opacity: 1, duration: 0.14 }, 6.42);
${register}`
    default: {
      const neverStyle: never = style
      return neverStyle
    }
  }
}

function stylesheet(assets: CompositionAssets): string {
  return `
@font-face {
  font-family: "Playfair Display Variable";
  font-style: normal;
  font-weight: 400 900;
  font-display: block;
  src: url("${escapeHtml(assets.playfairUrl)}") format("woff2");
}
@font-face {
  font-family: "Playfair Display Variable";
  font-style: italic;
  font-weight: 400 900;
  font-display: block;
  src: url("${escapeHtml(assets.playfairItalicUrl)}") format("woff2");
}
@font-face {
  font-family: "Geist Variable";
  font-style: normal;
  font-weight: 100 900;
  font-display: block;
  src: url("${escapeHtml(assets.geistUrl)}") format("woff2");
}
html, body { margin: 0; padding: 0; overflow: hidden; }
#stage { position: relative; overflow: hidden; }
.clip { position: absolute; inset: 0; }
#scene-body { position: absolute; inset: 0; }
#photo-slot { position: absolute; z-index: 1; }
#photo-wrap { width: 100%; height: 100%; overflow: hidden; transform-origin: 50% 50%; opacity: 0; }
#photo { width: 100%; height: 100%; object-fit: cover; display: block; }
#panel { position: absolute; z-index: 2; }
#kicker, #rule, #tagline, #sting, #mark, #flash { opacity: 0; }
.look-luxe #headline { opacity: 0; }
.look-playful #headline .ch, .look-playful #headline .sp, .look-bold #headline .ch, .look-bold #headline .sp { opacity: 0; }
#kicker { margin: 0 0 14px; font-family: "Geist Variable", sans-serif; font-weight: 650; letter-spacing: 0.22em; text-transform: uppercase; font-size: 18px; }
#rule { height: 2px; width: 148px; margin: 0 0 22px; background: currentColor; transform-origin: left center; }
#headline { margin: 0; font-weight: 640; letter-spacing: -0.04em; line-height: 0.92; white-space: pre-wrap; }
#headline .ch, #headline .line, #headline .sp { display: inline-block; white-space: pre; }
#tagline { margin: 22px 0 0; font-family: "Geist Variable", sans-serif; font-weight: 520; line-height: 1.25; max-width: 18em; }
#sting { position: absolute; inset: 0; z-index: 4; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 48px; box-sizing: border-box; }
.sting-word { margin: 0; line-height: 0.88; font-weight: 600; }
.sting-sub { margin: 18px 0 0; font-family: "Geist Variable", sans-serif; letter-spacing: 0.28em; text-transform: uppercase; font-weight: 650; }
.sting-rule, .sting-bar { transform-origin: left center; }
#flash { position: absolute; inset: 0; background: #fff; z-index: 5; }
#mark { position: absolute; z-index: 6; display: flex; align-items: center; gap: 10px; padding: 8px 16px 8px 8px; border-radius: 999px; background: rgba(255, 246, 234, 0.94); color: #14110f; }
#mark img { width: 54px; height: 54px; border-radius: 999px; object-fit: cover; display: block; }
#mark span { font-family: "Geist Variable", sans-serif; font-size: 18px; font-weight: 680; letter-spacing: -0.03em; }
.confetti { position: absolute; inset: 0; overflow: hidden; pointer-events: none; z-index: 3; }
.bit { position: absolute; top: -80px; display: block; }
.sticker { position: absolute; z-index: 3; display: grid; place-items: center; font-family: "Geist Variable", sans-serif; font-weight: 800; transform: scale(0); }
.sticker-star { width: 96px; height: 96px; border-radius: 999px; background: #ffe14a; color: #14110f; font-size: 48px; }
.sticker-pill { height: 54px; padding: 0 18px; background: #14110f; color: #fff6ea; border-radius: 999px; font-size: 20px; letter-spacing: 0.16em; }
.sticker-heart { width: 86px; height: 86px; background: #fff6ea; color: #ff3ea5; border-radius: 26px; font-size: 42px; }
.look-luxe { background: #f3eadc; color: #1c140f; }
.look-luxe #photo-wrap { border-radius: 22px; box-shadow: 0 28px 70px rgba(72, 48, 16, 0.18); }
.look-luxe #kicker, .look-luxe #rule { color: #a68445; }
.look-luxe #headline, .look-luxe .sting-word { font-family: "Playfair Display Variable", Georgia, serif; font-style: italic; font-weight: 560; }
.look-luxe #tagline { color: #5c4f44; }
.look-luxe #sting { background: #f3eadc; }
.look-luxe .sting-rule { width: 132px; height: 2px; background: #a68445; margin: 0 0 28px; }
.look-playful { background: #ff3ea5; color: #fff6ea; }
.look-playful #photo-wrap { border-radius: 52px; box-shadow: 0 18px 0 #14110f; }
.look-playful #kicker { color: #fff6ea; }
.look-playful #headline { font-family: "Geist Variable", sans-serif; font-weight: 760; }
.look-playful #tagline { display: inline-block; background: #fff6ea; color: #14110f; border-radius: 999px; padding: 12px 22px; font-weight: 720; }
.look-playful #sting { background: #ff3ea5; }
.look-playful .sting-word { font-family: "Playfair Display Variable", Georgia, serif; font-style: italic; font-weight: 580; color: #fff6ea; }
.look-bold { background: #070707; color: #f4f1ea; }
.look-bold #panel { background: #f4f1ea; color: #111111; box-sizing: border-box; }
.look-bold #kicker { color: #ff3ea5; }
.look-bold #headline { font-family: "Geist Variable", sans-serif; font-weight: 760; text-transform: uppercase; }
.look-bold #tagline { color: #242424; font-weight: 620; }
.look-bold #sting { background: #070707; color: #f4f1ea; }
.look-bold .sting-word { font-family: "Geist Variable", sans-serif; font-weight: 750; letter-spacing: -0.06em; text-transform: uppercase; }
.look-bold .sting-bar { width: 188px; height: 16px; background: #ff3ea5; margin: 0 0 28px; transform-origin: left center; }
.look-bold #mark { background: rgba(7, 7, 7, 0.78); color: #f4f1ea; }
.layout-story #tagline, .layout-story .sting-sub { font-size: 32px; }
.layout-square #tagline, .layout-square .sting-sub { font-size: 26px; }
.layout-wide #tagline, .layout-wide .sting-sub { font-size: 30px; }
.layout-story .sting-word { font-size: 148px; }
.layout-square .sting-word { font-size: 100px; }
.layout-wide .sting-word { font-size: 124px; }
.look-luxe.layout-story #photo-slot { left: 80px; top: 80px; width: 920px; height: 1080px; }
.look-luxe.layout-story #panel { left: 92px; right: 92px; top: 1236px; }
.look-luxe.layout-square #photo-slot { left: 64px; top: 56px; width: 952px; height: 520px; }
.look-luxe.layout-square #panel { left: 72px; right: 72px; top: 612px; }
.look-luxe.layout-wide #photo-slot { left: 980px; top: 72px; width: 860px; height: 936px; }
.look-luxe.layout-wide #panel { left: 88px; top: 0; width: 820px; height: 100%; display: flex; flex-direction: column; justify-content: center; }
.look-playful.layout-story #photo-slot { left: 130px; top: 168px; width: 820px; height: 980px; }
.look-playful.layout-story #panel { left: 72px; right: 72px; top: 1248px; }
.look-playful.layout-square #photo-slot { left: 150px; top: 72px; width: 780px; height: 500px; }
.look-playful.layout-square #panel { left: 72px; right: 72px; top: 620px; }
.look-playful.layout-wide #photo-slot { left: 72px; top: 80px; width: 860px; height: 920px; }
.look-playful.layout-wide #panel { left: 1000px; top: 180px; width: 820px; }
.layout-story .sticker-star { left: 56px; top: 112px; }
.layout-story .sticker-pill { right: 64px; top: 1040px; }
.layout-story .sticker-heart { left: 168px; top: 1020px; }
.layout-square .sticker-star { left: 64px; top: 36px; }
.layout-square .sticker-pill { right: 72px; top: 470px; }
.layout-square .sticker-heart { right: 48px; top: 96px; }
.layout-wide .sticker-star { left: 36px; top: 40px; }
.layout-wide .sticker-pill { left: 760px; top: 120px; }
.layout-wide .sticker-heart { left: 96px; top: 860px; }
.layout-story #mark { left: 64px; bottom: 48px; }
.layout-square #mark { right: 36px; bottom: 32px; }
.layout-wide #mark { right: 48px; bottom: 40px; }
.look-playful.layout-story #mark { left: auto; right: 48px; top: 48px; bottom: auto; }
.look-bold.layout-story #photo-slot { left: 0; top: 0; width: 1080px; height: 1280px; }
.look-bold.layout-story #panel { left: 0; right: 0; bottom: 0; height: 720px; padding: 72px 80px 120px; }
.look-bold.layout-square #photo-slot { left: 500px; top: 0; width: 580px; height: 1080px; }
.look-bold.layout-square #panel { left: 0; top: 0; width: 500px; height: 1080px; padding: 56px; display: flex; flex-direction: column; justify-content: center; }
.look-bold.layout-wide #photo-slot { left: 740px; top: 0; width: 1180px; height: 1080px; }
.look-bold.layout-wide #panel { left: 0; top: 0; width: 740px; height: 1080px; padding: 72px; display: flex; flex-direction: column; justify-content: center; }
`
}

function stingMarkup(style: StyleId): string {
  const rule =
    style === "luxe"
      ? `<div class="sting-rule"></div>`
      : style === "bold"
        ? `<div class="sting-bar"></div>`
        : ""
  return `<div id="sting"><div class="sting-brand">${rule}<p class="sting-word">Dahling</p><p class="sting-sub">${escapeHtml(stingSub(style))}</p></div></div>`
}

export function buildComposition(draft: PromoDraft, assets: CompositionAssets): string {
  const frame = formatById(draft.format)
  const mode = headlineMode(draft.style)
  const size = headlineSize(draft.headline, draft.format)
  const extras =
    draft.style === "playful" ? `${stickerMarkup()}${confettiMarkup()}` : ""
  const flash = draft.style === "bold" ? `<div id="flash"></div>` : ""
  const rule = draft.style === "luxe" ? `<div id="rule"></div>` : ""
  const mark = draft.watermark
    ? `<div id="mark"><img src="${escapeHtml(assets.badgeUrl)}" alt="" /><span>${escapeHtml(TURBO_HANDLE)}</span></div>`
    : ""

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=${frame.width}, height=${frame.height}" />
<title>Dahling promo</title>
<meta data-composition-id="${COMPOSITION_ID}" data-width="${frame.width}" data-height="${frame.height}" />
<script src="${escapeHtml(assets.runtimeUrl)}"></script>
<script src="${escapeHtml(assets.gsapUrl)}"></script>
<style>${stylesheet(assets)}
html, body, #stage { width: ${frame.width}px; height: ${frame.height}px; }
#headline { font-size: ${size}px; }
</style>
</head>
<body>
<div id="stage" class="look-${draft.style} layout-${draft.format}">
  <div id="scene" class="clip" data-start="0" data-duration="${DURATION_SECONDS}" data-track-index="0">
    <div id="scene-body">
      <div id="photo-slot"><div id="photo-wrap"><img id="photo" src="${escapeHtml(draft.photoUrl)}" alt="" /></div></div>
      ${extras}
      <div id="panel">
        <p id="kicker">${escapeHtml(kicker(draft.style))}</p>
        ${rule}
        <h1 id="headline">${kinetic(draft.headline, mode)}</h1>
        <p id="tagline">${kinetic(draft.tagline, "plain")}</p>
      </div>
    </div>
    ${stingMarkup(draft.style)}
    ${flash}
    ${mark}
  </div>
</div>
<script>
${motionScript(draft.style, frame.height, draft.watermark)}
</script>
</body>
</html>`
}
