// Download the live diagram as a .svg or as one self-contained .html file —
// the same shape cathrynlavery/diagram-design (MIT) produces: eyebrow, serif
// title, inline SVG, optional Google Fonts link, nothing else.

import type { Skin } from "@/lib/tokens"

const ATTRIBUTION = `
  Made with Diagram Studio, a demo of the visual language of
  Diagram Design by Cathryn Lavery (MIT).
  https://github.com/cathrynlavery/diagram-design
`

function slugify(s: string): string {
  return (
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "diagram"
  )
}

function serializeSvg(svg: SVGSVGElement, skin: Skin): string {
  const clone = svg.cloneNode(true) as SVGSVGElement
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg")
  if (skin.googleHref) {
    const style = document.createElementNS("http://www.w3.org/2000/svg", "style")
    style.textContent = `@import url('${skin.googleHref}');`
    clone.insertBefore(style, clone.firstChild)
  }
  return `<!-- ${ATTRIBUTION} -->\n${new XMLSerializer().serializeToString(clone)}`
}

function download(filename: string, mime: string, content: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function downloadSvg(svg: SVGSVGElement, title: string, skin: Skin) {
  download(`${slugify(title)}.svg`, "image/svg+xml", serializeSvg(svg, skin))
}

export function downloadHtml(svg: SVGSVGElement, title: string, eyebrow: string, skin: Skin) {
  const clone = svg.cloneNode(true) as SVGSVGElement
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg")
  const fontLink = skin.googleHref ? `<link href="${skin.googleHref}" rel="stylesheet">\n  ` : ""
  const html = `<!DOCTYPE html>
<!-- ${ATTRIBUTION} -->
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  ${fontLink}<style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    :root {
      --color-paper:  ${skin.paper};
      --color-ink:    ${skin.ink};
      --color-muted:  ${skin.muted};
      --color-accent: ${skin.accent};
      --font-sans:    ${skin.sans};
      --font-serif:   ${skin.serif};
      --font-mono:    ${skin.mono};
    }
    body {
      font-family: var(--font-sans);
      background: var(--color-paper);
      color: var(--color-ink);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 3rem 2rem;
    }
    .frame { max-width: 1200px; width: 100%; }
    .diagram-container { width: 100%; overflow-x: auto; }
    .eyebrow {
      font-family: var(--font-mono);
      font-size: 0.66rem;
      font-weight: 500;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: var(--color-muted);
      margin-bottom: 0.5rem;
    }
    h1 {
      font-family: var(--font-serif);
      font-size: clamp(1.5rem, 2.4vw + 0.75rem, 2rem);
      font-weight: 400;
      letter-spacing: -0.02em;
      line-height: 1.15;
      color: var(--color-ink);
      margin-bottom: 1.5rem;
    }
    svg { width: 100%; min-width: 900px; display: block; }
    @media print {
      .diagram-container { overflow-x: visible; }
      svg { min-width: 0; }
    }
  </style>
</head>
<body>
  <div class="frame">
    <p class="eyebrow">${escapeHtml(eyebrow)}</p>
    <h1>${escapeHtml(title)}</h1>
    <div class="diagram-container">
      ${new XMLSerializer().serializeToString(clone)}
    </div>
  </div>
</body>
</html>
`
  download(`${slugify(title)}.html`, "text/html", html)
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
}
