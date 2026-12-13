import { chordLabels, type KeyChord } from '@/lib/keys'

/** Shows a shortcut as key caps, in the visitor's platform style (⇧⌘P or Ctrl+Shift+P). */
export function Kbd({ chord }: { chord: KeyChord }) {
  return (
    <span className="inline-flex items-center gap-1">
      {chordLabels(chord).map((label, index) => (
        <kbd
          key={index}
          className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-b-2 border-line-strong bg-hover px-1 font-sans text-2xs text-fg-muted"
        >
          {label}
        </kbd>
      ))}
    </span>
  )
}
