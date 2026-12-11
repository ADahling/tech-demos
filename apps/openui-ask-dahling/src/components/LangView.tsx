import { Fragment } from 'react'

// string | @Function | $variable | Component( | number | leading identifier
const TOKEN = /("(?:[^"\\]|\\.)*")|(@[A-Za-z]\w*)|(\$[A-Za-z]\w*)|\b([A-Z]\w*)(?=\s*\()|(-?\d+(?:\.\d+)?)/g

function highlightLine(line: string, key: number) {
  const parts: React.ReactNode[] = []
  const eq = line.indexOf('= ')
  let rest = line
  if (eq > 0 && /^[a-zA-Z_]\w*\s*$/.test(line.slice(0, eq))) {
    parts.push(
      <span key="lhs" className="text-[var(--oad-lang-ident)]">
        {line.slice(0, eq)}
      </span>,
      <span key="eq" className="opacity-50">
        ={' '}
      </span>,
    )
    rest = line.slice(eq + 2)
  }
  let last = 0
  let i = 0
  for (const m of rest.matchAll(TOKEN)) {
    const idx = m.index
    if (idx > last) parts.push(<Fragment key={`t${i++}`}>{rest.slice(last, idx)}</Fragment>)
    const [, str, fn, dollar, comp, num] = m
    const cls = str
      ? 'text-[var(--oad-lang-string)]'
      : fn
        ? 'text-[var(--oad-lang-fn)] font-medium'
        : dollar
          ? 'text-[var(--oad-lang-var)] font-medium'
          : comp
            ? 'text-[var(--oad-lang-comp)] font-semibold'
            : num
              ? 'text-[var(--oad-lang-num)]'
              : ''
    parts.push(
      <span key={`h${i++}`} className={cls}>
        {m[0]}
      </span>,
    )
    last = idx + m[0].length
  }
  if (last < rest.length) parts.push(<Fragment key="tail">{rest.slice(last)}</Fragment>)
  return <div key={key}>{parts.length > 0 ? parts : '\u00a0'}</div>
}

/** Read-only OpenUI Lang source view with lightweight syntax highlighting. */
export function LangView({ lang }: { lang: string }) {
  return (
    <pre className="h-full max-h-[32rem] overflow-auto rounded-xl border border-border bg-black/40 p-4 font-mono text-[11.5px] leading-[1.7] whitespace-pre-wrap break-words dark:bg-black/40 [html:not(.dark)_&]:bg-stone-950/90 [html:not(.dark)_&]:text-stone-200">
      <code>{lang.split('\n').map((line, i) => highlightLine(line, i))}</code>
    </pre>
  )
}
