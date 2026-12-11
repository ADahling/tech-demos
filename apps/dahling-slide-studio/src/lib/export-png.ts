import { toPng } from "html-to-image"

import type { Deck } from "@/lib/types"
import { pad2, slugify, stageSize } from "@/lib/types"
import { zipStore } from "@/lib/zip"

function dataUrlToBytes(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(",")[1] ?? ""
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

function downloadBytes(bytes: Uint8Array, filename: string, mime: string) {
  const buffer = new ArrayBuffer(bytes.byteLength)
  new Uint8Array(buffer).set(bytes)
  const blob = new Blob([buffer], { type: mime })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

async function slideToPng(slide: HTMLElement, width: number, height: number): Promise<Uint8Array> {
  await document.fonts.ready
  const dataUrl = await toPng(slide, {
    pixelRatio: 1,
    cacheBust: false,
    width,
    height,
    canvasWidth: width,
    canvasHeight: height,
    style: { transform: "none", margin: "0" },
  })
  return dataUrlToBytes(dataUrl)
}

export async function downloadSlidePng(slide: HTMLElement, deck: Deck, index: number) {
  const { w, h } = stageSize(deck.aspect)
  const bytes = await slideToPng(slide, w, h)
  downloadBytes(bytes, `${slugify(deck.name)}-${pad2(index + 1)}.png`, "image/png")
}

export async function downloadAllPngs(
  slides: HTMLElement[],
  deck: Deck,
  onProgress: (done: number, total: number) => void,
) {
  const { w, h } = stageSize(deck.aspect)
  const files: { name: string; data: Uint8Array }[] = []
  for (let i = 0; i < slides.length; i++) {
    const slide = slides[i]
    if (!slide) continue
    onProgress(i + 1, slides.length)
    const data = await slideToPng(slide, w, h)
    files.push({ name: `${pad2(i + 1)}-${slugify(deck.slides[i]?.title || "slide")}.png`, data })
  }
  const archive = zipStore(files)
  downloadBytes(archive, `${slugify(deck.name)}-slides.zip`, "application/zip")
}
