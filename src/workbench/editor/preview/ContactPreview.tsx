import play from '@vscode/codicons/src/icons/play.svg?codicon'
import type { KeyboardEvent, ReactNode } from 'react'
import { BrandIcon } from '@/components/BrandIcon'
import { FileIcon } from '@/components/FileIcon'
import { Icon } from '@/components/Icon'
import { runContactScript } from '@/features/contact/send'
import { useContact, type ContactMessage, type ContactStatus } from '@/features/contact/state'
import { cx } from '@/lib/cx'
import { formatChord } from '@/lib/keys'
import type { ContactData } from '@/vfs/types'
import { PreviewFrame } from './PreviewFrame'
import { Eyebrow, MetaItem, Title } from './ui'

const RUN_CHORD = 'mod+enter'

/**
 * contact.sh as a runnable script: the variables are form fields, and Run
 * validates and sends the message. Problems show up inline and in the
 * Problems panel; progress is logged to Output.
 */
export function ContactPreview({ path, data }: { path: string; data: ContactData }) {
  const values = useContact((state) => state.values)
  const status = useContact((state) => state.status)
  const problems = useContact((state) => state.problems)
  const setField = useContact((state) => state.setField)

  const errorFor = (field: keyof ContactMessage) =>
    problems.find((problem) => problem.code === `contact-${field}`)?.message

  function run() {
    void runContactScript()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault()
      run()
    }
  }

  return (
    <PreviewFrame path={path}>
      <header className="mb-8">
        <Eyebrow>Contact</Eyebrow>
        <Title>Get in touch</Title>
        <p className="mt-2.5 text-[15px] text-fg-muted">
          Fill in the script and run it. Your message goes straight to Aaron's inbox.
        </p>
        {data.location && (
          <div className="mt-4 text-[12.5px] text-fg-muted">
            <MetaItem icon="location">{data.location}</MetaItem>
          </div>
        )}
      </header>

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          run()
        }}
        onKeyDown={handleKeyDown}
        aria-label="Contact form"
        className="overflow-hidden rounded-xl border border-line bg-sidebar"
      >
        <div className="flex h-10 items-center justify-between border-b border-line bg-tabs pr-2 pl-3.5">
          <span className="flex items-center gap-2 text-[12.5px] text-fg-muted">
            <FileIcon name="contact.sh" />
            contact.sh
          </span>
          <button
            type="submit"
            disabled={status === 'sending'}
            title={`Run contact.sh (${formatChord(RUN_CHORD)})`}
            className="inline-flex items-center gap-1.5 rounded-md bg-accent px-2.5 py-1 text-[12.5px] font-medium text-on-accent transition-colors duration-100 hover:bg-accent-strong disabled:opacity-60"
          >
            <Icon name={play} size={14} />
            {status === 'sending' ? 'Running…' : 'Run'}
          </button>
        </div>

        <div className="space-y-0.5 px-4 py-4 font-mono text-[13px] leading-[26px] [font-variant-ligatures:none]">
          <Comment>#!/usr/bin/env bash</Comment>
          <Comment># contact.sh: get in touch with Aaron.</Comment>
          <Comment># Fill in the fields, then press Run ({formatChord(RUN_CHORD)}).</Comment>
          <div className="h-[26px]" />

          <Field variable="NAME" error={errorFor('name')}>
            <input
              value={values.name}
              onChange={(event) => setField('name', event.target.value)}
              autoComplete="name"
              placeholder="Your name"
              aria-label="Name"
              aria-invalid={!!errorFor('name')}
              className={inputClass(!!errorFor('name'))}
            />
          </Field>
          <Field variable="EMAIL" error={errorFor('email')}>
            <input
              type="email"
              value={values.email}
              onChange={(event) => setField('email', event.target.value)}
              autoComplete="email"
              placeholder="you@example.com"
              aria-label="Email"
              aria-invalid={!!errorFor('email')}
              className={inputClass(!!errorFor('email'))}
            />
          </Field>
          <Field
            variable="TOPIC"
            error={errorFor('topic')}
            comment={data.topics.length ? data.topics.join(' | ') : undefined}
          >
            <select
              value={values.topic}
              onChange={(event) => setField('topic', event.target.value)}
              aria-label="Topic"
              className={cx(inputClass(!!errorFor('topic')), 'pr-1')}
            >
              {data.topics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </Field>
          <Field variable="MESSAGE" error={errorFor('message')} multiline>
            <textarea
              value={values.message}
              onChange={(event) => setField('message', event.target.value)}
              rows={5}
              placeholder="Hi Aaron, …"
              aria-label="Message"
              aria-invalid={!!errorFor('message')}
              className={cx(
                inputClass(!!errorFor('message')),
                'block w-full resize-y py-1 leading-6',
              )}
            />
          </Field>

          {/* Hidden from people; bots fill it in, and their messages are dropped. */}
          <input
            value={values.website}
            onChange={(event) => setField('website', event.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden
            className="hidden"
          />

          <div className="h-[26px]" />
          <div className="whitespace-pre-wrap">
            <span className="tk-3">send_message</span>{' '}
            <span className="tk-2">"$NAME" "$EMAIL" "$TOPIC" "$MESSAGE"</span>
          </div>
        </div>

        <StatusLine status={status} />
      </form>

      {data.links.length > 0 && (
        <>
          <p className="mt-10 mb-3 text-[13px] font-semibold tracking-[0.08em] text-accent-text uppercase">
            Or find me on
          </p>
          <ul className="grid gap-3 sm:grid-cols-2">
            {data.links.map((link) => (
              <li key={link.label}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-line bg-hover/30 p-4 transition-colors duration-100 hover:border-line-strong hover:bg-hover"
                >
                  <span className="flex size-9 items-center justify-center rounded-lg bg-accent/15 text-accent-text">
                    <BrandIcon label={link.label} size={18} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[14px] font-medium text-fg">{link.label}</span>
                    <span className="block truncate text-[12px] text-fg-subtle">
                      {link.url.replace(/^https?:\/\/(www\.)?/, '')}
                    </span>
                  </span>
                  <Icon
                    name="link-external"
                    size={13}
                    className="ml-auto shrink-0 text-fg-subtle"
                  />
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </PreviewFrame>
  )
}

function inputClass(invalid: boolean): string {
  return cx(
    'min-w-0 rounded-[4px] bg-hover/70 px-1.5 text-(--shiki-token-string) outline-none placeholder:text-fg-subtle placeholder:italic',
    'focus:bg-hover focus:ring-1 focus:ring-focus',
    invalid && 'ring-1 ring-error',
  )
}

function Comment({ children }: { children: ReactNode }) {
  return <div className="tk-6 tk-i whitespace-pre-wrap">{children}</div>
}

interface FieldProps {
  variable: string
  error?: string
  comment?: string
  multiline?: boolean
  children: ReactNode
}

/** `NAME="…"`, with the value as an input, and any problem shown underneath. */
function Field({ variable, error, comment, multiline, children }: FieldProps) {
  const opening = (
    <span className="shrink-0 whitespace-pre">
      <span className="tk-5">{variable}</span>
      <span className="tk-1">=</span>
      <span className="tk-2">"</span>
    </span>
  )
  return (
    <div>
      {multiline ? (
        <div>
          {opening}
          <div className="my-1 pl-4">{children}</div>
          <span className="tk-2">"</span>
        </div>
      ) : (
        <div className="flex items-center">
          {opening}
          <span className="flex min-w-0 flex-1 [&>*]:w-full">{children}</span>
          <span className="tk-2">"</span>
          {comment && <span className="tk-6 tk-i ml-3 hidden shrink-0 sm:inline"># {comment}</span>}
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-1.5 font-sans text-[12.5px] leading-6 text-error"
        >
          <Icon name="error" size={14} className="shrink-0" />
          {error}
        </div>
      )}
    </div>
  )
}

const STATUS_CONTENT: Record<
  Exclude<ContactStatus, 'idle'>,
  { text: string; className: string }
> = {
  sending: { text: 'Sending…', className: 'text-fg-muted' },
  sent: { text: 'Message sent. Thanks! Aaron will be in touch.', className: 'text-success' },
  failed: { text: "Couldn't send the message. See the Output panel.", className: 'text-error' },
}

function StatusLine({ status }: { status: ContactStatus }) {
  if (status === 'idle') return null
  const content = STATUS_CONTENT[status]
  return (
    <div
      role="status"
      className={cx(
        'flex items-center gap-2 border-t border-line px-4 py-2.5 text-[13px]',
        content.className,
      )}
    >
      {status === 'sending' ? (
        <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        <Icon name={status === 'sent' ? 'check' : 'error'} size={14} />
      )}
      {content.text}
    </div>
  )
}
