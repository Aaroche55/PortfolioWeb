import { useTerminal } from './state'

let pendingAnswer: ((answer: string | null) => void) | null = null

/**
 * Asks the visitor a question and waits for the line they type. Resolves to
 * null if they cancel with Ctrl+C. Answers are never saved to history.
 */
export function ask(question: string): Promise<string | null> {
  const store = useTerminal.getState()
  return new Promise((resolve) => {
    pendingAnswer = resolve
    store.setQuestion(question)
    store.setBusy(false)
  })
}

/** Ctrl+C while a question is waiting. Returns whether there was one. */
export function cancelQuestion(): boolean {
  const resolve = pendingAnswer
  if (!resolve) return false
  pendingAnswer = null
  const store = useTerminal.getState()
  store.echo('^C')
  store.setQuestion(null)
  store.setBusy(true)
  resolve(null)
  return true
}

/** Hands a typed line to the waiting question, if there is one. Returns whether there was. */
export function answerQuestion(line: string): boolean {
  const resolve = pendingAnswer
  if (!resolve) return false
  pendingAnswer = null
  const store = useTerminal.getState()
  store.setQuestion(null)
  store.setBusy(true)
  resolve(line)
  return true
}
