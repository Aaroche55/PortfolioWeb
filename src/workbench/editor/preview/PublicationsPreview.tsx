import { Icon } from '@/components/Icon'
import type { Publication } from '@/vfs/types'
import { PreviewFrame } from './PreviewFrame'
import { Badge, Eyebrow, Title } from './ui'

export function PublicationsPreview({ path, entries }: { path: string; entries: Publication[] }) {
  return (
    <PreviewFrame scrollKey={`${path}:preview`}>
      <header className="mb-8 border-b border-line pb-7">
        <Eyebrow>Publications</Eyebrow>
        <Title>Press & media</Title>
        <p className="mt-2.5 text-[15px] text-fg-muted">
          Coverage of my research and residency work.
        </p>
      </header>

      <ol className="space-y-4">
        {entries.map((entry) => (
          <li key={entry.key}>
            <article className="group rounded-xl border border-line bg-hover/30 p-5 transition-colors duration-100 hover:border-line-strong">
              <div className="mb-2.5 flex flex-wrap items-center gap-2.5 text-[12px] text-fg-subtle">
                <Badge tone="accent">{entry.kind}</Badge>
                <span>{entry.date}</span>
              </div>
              <h2 className="text-[16.5px] leading-snug font-semibold text-fg">
                {entry.url ? (
                  <a
                    href={entry.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="decoration-accent-text/50 underline-offset-4 hover:underline"
                  >
                    {entry.title}
                    <Icon
                      name="link-external"
                      size={13}
                      className="ml-1.5 inline align-[-1px] text-fg-subtle"
                    />
                  </a>
                ) : (
                  entry.title
                )}
              </h2>
              <p className="mt-1 text-[13px] text-fg-muted">
                {entry.venue}
                {entry.authors.length > 0 && <> · {entry.authors.join(', ')}</>}
              </p>
              {entry.abstract && (
                <p className="mt-3 text-[14px] leading-relaxed text-fg-muted">{entry.abstract}</p>
              )}
              <p className="mt-3 font-mono text-[11px] text-fg-subtle">@{entry.key}</p>
            </article>
          </li>
        ))}
      </ol>
    </PreviewFrame>
  )
}
