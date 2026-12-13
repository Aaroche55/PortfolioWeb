import { BrandIcon } from '@/components/BrandIcon'
import { Icon } from '@/components/Icon'
import type { ContactData } from '@/vfs/types'
import { PreviewFrame } from './PreviewFrame'
import { Eyebrow, MetaItem, Title } from './ui'

// The runnable contact form replaces the placeholder below in Phase 5.
export function ContactPreview({ path, data }: { path: string; data: ContactData }) {
  return (
    <PreviewFrame scrollKey={`${path}:preview`}>
      <header className="mb-8 border-b border-line pb-7">
        <Eyebrow>Contact</Eyebrow>
        <Title>Get in touch</Title>
        <p className="mt-2.5 text-[15px] text-fg-muted">
          I'm always happy to talk about new opportunities, collaborations and interesting projects.
        </p>
        {data.location && (
          <div className="mt-4 text-[12.5px] text-fg-muted">
            <MetaItem icon="location">{data.location}</MetaItem>
          </div>
        )}
      </header>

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
              <Icon name="link-external" size={13} className="ml-auto shrink-0 text-fg-subtle" />
            </a>
          </li>
        ))}
      </ul>

      <div className="mt-8 flex items-center gap-2.5 rounded-xl border border-dashed border-line-strong p-4 text-[13px] text-fg-subtle">
        <Icon name="terminal-bash" className="shrink-0" />
        The runnable contact form arrives in Phase 5.
      </div>
    </PreviewFrame>
  )
}
