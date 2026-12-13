import { useOutput } from '@/features/output/state'
import { useLayout } from '@/state/layout'
import { loadFile } from '@/vfs'
import type { ContactData, Problem } from '@/vfs/types'
import { useContact, type ContactMessage } from './state'

export const CONTACT_PATH = 'contact.sh'
const CHANNEL = 'contact.sh'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** contact.sh variable for each form field. */
const FIELD_VARIABLES: Record<string, string> = {
  name: 'NAME',
  email: 'EMAIL',
  topic: 'TOPIC',
  message: 'MESSAGE',
}

export async function loadContactData(): Promise<ContactData> {
  const { preview } = await loadFile(CONTACT_PATH)
  if (preview.view !== 'contact') throw new Error('contact.sh has no contact data')
  return preview.data
}

/** Checks a message. Each problem points at the field's line in contact.sh. */
export function validateMessage(values: ContactMessage, data: ContactData): Problem[] {
  const problems: Problem[] = []
  const add = (field: keyof ContactMessage, message: string) =>
    problems.push({
      path: CONTACT_PATH,
      line: data.fieldLines[FIELD_VARIABLES[field] ?? ''],
      severity: 'error',
      message,
      code: `contact-${field}`,
    })

  if (!values.name.trim()) add('name', 'NAME is empty. Who should Aaron reply to?')
  if (!values.email.trim()) add('email', 'EMAIL is empty. Aaron needs a way to reply.')
  else if (!EMAIL_PATTERN.test(values.email.trim())) {
    add('email', `EMAIL "${values.email.trim()}" doesn't look like an email address.`)
  }
  if (data.topics.length && !data.topics.includes(values.topic)) {
    add('topic', `TOPIC must be one of: ${data.topics.join(', ')}.`)
  }
  if (values.message.trim().length < 10) {
    add('message', 'MESSAGE is too short. Say a little more (10 characters or more).')
  }
  return problems
}

/**
 * Sends a message through the form endpoint in contact.sh, logging each step
 * to the Output panel. Returns whether it was sent.
 */
export async function sendMessage(values: ContactMessage, data: ContactData): Promise<boolean> {
  const log = useOutput.getState().append

  // Bots fill in every field, including the hidden one. Pretend it worked.
  if (values.website) return true

  if (!data.endpoint) {
    log(CHANNEL, 'No ENDPOINT is set in contact.sh, so the message could not be sent.', 'error')
    return false
  }

  log(CHANNEL, `Sending message from ${values.name.trim()} <${values.email.trim()}>…`)
  try {
    const response = await fetch(data.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        name: values.name.trim(),
        email: values.email.trim(),
        topic: values.topic,
        message: values.message.trim(),
        _subject: `Portfolio message from ${values.name.trim()}`,
      }),
    })
    if (response.ok) {
      log(CHANNEL, 'Message sent. Aaron usually replies within a couple of days.', 'success')
      return true
    }
    const body = (await response.json().catch(() => null)) as {
      errors?: { message: string }[]
    } | null
    const reason =
      body?.errors?.map((error) => error.message).join(' ') || `HTTP ${response.status}`
    log(CHANNEL, `The message couldn't be sent: ${reason}`, 'error')
  } catch {
    log(CHANNEL, "The message couldn't be sent. Check your connection and try again.", 'error')
  }
  return false
}

/**
 * "Runs" contact.sh with the form's values: validates, then sends. Problems
 * open the Problems panel; sending opens Output, like running a real script.
 */
export async function runContactScript(): Promise<void> {
  const contact = useContact.getState()
  const layout = useLayout.getState()
  if (contact.status === 'sending') return

  const data = await loadContactData()
  useOutput.getState().append(CHANNEL, '$ ./contact.sh')

  const problems = validateMessage(contact.values, data)
  contact.setProblems(problems)
  if (problems.length) {
    useOutput
      .getState()
      .append(
        CHANNEL,
        `Found ${problems.length} ${problems.length === 1 ? 'problem' : 'problems'}. Fix and run again.`,
        'warning',
      )
    layout.openPanelTab('problems')
    return
  }

  layout.openPanelTab('output')
  contact.setStatus('sending')
  const sent = await sendMessage(contact.values, data)
  contact.setStatus(sent ? 'sent' : 'failed')
  if (sent) contact.reset()
}
