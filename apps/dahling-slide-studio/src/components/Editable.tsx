type EditableProps = {
  value: string
  placeholder?: string
  className?: string
  multiline?: boolean
  onChange: (value: string) => void
}

export function Editable({ value, placeholder, className, multiline = false, onChange }: EditableProps) {
  return (
    <div
      ref={(node) => {
        if (node && document.activeElement !== node && node.textContent !== value) {
          node.textContent = value
        }
      }}
      className={className}
      contentEditable
      suppressContentEditableWarning
      role="textbox"
      aria-multiline={multiline}
      aria-label={placeholder}
      data-placeholder={placeholder}
      spellCheck
      onBlur={(event) => {
        const next = event.currentTarget.innerText.replace(/\n$/, "")
        if (next !== value) onChange(next)
      }}
      onKeyDown={(event) => {
        event.stopPropagation()
        if (!multiline && event.key === "Enter") {
          event.preventDefault()
          event.currentTarget.blur()
        }
      }}
      onPointerDown={(event) => event.stopPropagation()}
    />
  )
}
