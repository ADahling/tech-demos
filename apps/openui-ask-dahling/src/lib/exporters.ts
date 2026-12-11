import { toPng } from 'html-to-image'

export async function copyText(text: string): Promise<void> {
  await navigator.clipboard.writeText(text)
}

/** Serialize every rendered <table> in the container to one CSV string. */
export function tablesToCsv(container: HTMLElement): string | null {
  const tables = Array.from(container.querySelectorAll('table'))
  if (tables.length === 0) return null
  const escape = (v: string) => {
    const s = v.replace(/\s+/g, ' ').trim()
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const blocks = tables.map((table) =>
    Array.from(table.querySelectorAll('tr'))
      .map((tr) =>
        Array.from(tr.querySelectorAll('th,td'))
          .map((cell) => escape((cell as HTMLElement).innerText))
          .join(','),
      )
      .join('\n'),
  )
  return blocks.join('\n\n')
}

export function downloadFile(contents: string, filename: string, mime: string): void {
  const blob = new Blob([contents], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export async function downloadPng(el: HTMLElement, filename: string, background: string): Promise<void> {
  const dataUrl = await toPng(el, {
    pixelRatio: 2,
    backgroundColor: background,
    style: { margin: '0' },
  })
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = filename
  a.click()
}
