import { isMac } from './platform'

/**
 * A keyboard shortcut written like `mod+shift+p`. Modifiers are `ctrl`,
 * `meta`, `alt`, `shift` and `mod`, which means ⌘ on macOS and Ctrl elsewhere.
 * The key comes last.
 */
export type KeyChord = string

interface Chord {
  key: string
  ctrl: boolean
  meta: boolean
  alt: boolean
  shift: boolean
}

export function parseChord(chord: KeyChord): Chord {
  const parts = chord.toLowerCase().split('+')
  const key = parts.pop() ?? ''
  const has = (modifier: string) => parts.includes(modifier)
  return {
    key,
    ctrl: has('ctrl') || (has('mod') && !isMac),
    meta: has('meta') || (has('mod') && isMac),
    alt: has('alt'),
    shift: has('shift'),
  }
}

/** A canonical string for a chord, used as a lookup key. */
export function chordKey({ key, ctrl, meta, alt, shift }: Chord): string {
  return `${ctrl ? 'C' : ''}${meta ? 'M' : ''}${alt ? 'A' : ''}${shift ? 'S' : ''}:${key}`
}

/** The lookup key for a keyboard event, comparable with `chordKey`. */
export function eventChordKey(event: KeyboardEvent): string {
  return chordKey({
    key: eventKey(event),
    ctrl: event.ctrlKey,
    meta: event.metaKey,
    alt: event.altKey,
    shift: event.shiftKey,
  })
}

/**
 * Uses the physical key for letters, digits, backtick and brackets so that Alt or
 * Option combinations (e.g. ⌥W → "∑") and keyboard layouts still match.
 */
function eventKey({ code, key }: KeyboardEvent): string {
  if (code.startsWith('Key')) return code.slice(3).toLowerCase()
  if (code.startsWith('Digit')) return code.slice(5)
  if (code === 'Backquote') return '`'
  if (code === 'BracketLeft') return '['
  if (code === 'BracketRight') return ']'
  return key.toLowerCase()
}

const KEY_LABELS: Record<string, string> = {
  escape: 'Esc',
  enter: 'Enter',
  tab: 'Tab',
  arrowup: '↑',
  arrowdown: '↓',
  arrowleft: '←',
  arrowright: '→',
}

/** The keys of a chord as they should be shown to the user, in platform order. */
export function chordLabels(chord: KeyChord): string[] {
  const { key, ctrl, meta, alt, shift } = parseChord(chord)
  const keyLabel = KEY_LABELS[key] ?? key.toUpperCase()
  if (isMac) {
    return [ctrl && '⌃', alt && '⌥', shift && '⇧', meta && '⌘', keyLabel].filter(isLabel)
  }
  return [ctrl && 'Ctrl', alt && 'Alt', shift && 'Shift', keyLabel].filter(isLabel)
}

export function formatChord(chord: KeyChord): string {
  return chordLabels(chord).join(isMac ? '' : '+')
}

function isLabel(label: string | false): label is string {
  return label !== false
}
