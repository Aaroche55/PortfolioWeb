import { Icon } from '@/components/Icon'
import { cx } from '@/lib/cx'
import type { SkillLevel, SkillsData } from '@/vfs/types'
import { PreviewFrame } from './PreviewFrame'
import { Badge, Eyebrow, SectionHeading, TagList, Title } from './ui'

const LEVELS: readonly SkillLevel[] = ['familiar', 'proficient', 'advanced']

/** package.json, shown like a package's registry page. */
export function SkillsPreview({ path, data }: { path: string; data: SkillsData }) {
  return (
    <PreviewFrame scrollKey={`${path}:preview`}>
      <header className="border-b border-line pb-7">
        <Eyebrow>Skills</Eyebrow>
        <div className="flex flex-wrap items-center gap-3">
          <Title>
            <span className="font-mono text-[26px]">{data.name}</span>
          </Title>
          <Badge tone="accent">v{data.version}</Badge>
          <Badge tone="success">
            <Icon name="check" size={12} className="mr-1" />
            {data.license}
          </Badge>
        </div>
        <p className="mt-2.5 text-[15px] text-fg-muted">{data.description}</p>
        <div className="mt-5">
          <TagList tags={data.keywords} />
        </div>
      </header>

      {data.groups.map((group) => (
        <section key={group.field}>
          <SectionHeading detail={group.field}>{group.title}</SectionHeading>
          <ul className="grid gap-2 sm:grid-cols-2">
            {group.skills.map((skill) => (
              <li
                key={skill.name}
                className="flex items-center justify-between gap-4 rounded-lg border border-line bg-hover/40 px-3.5 py-2.5"
              >
                <span className="font-mono text-[13px] text-fg">{skill.name}</span>
                <LevelMeter level={skill.level} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </PreviewFrame>
  )
}

function LevelMeter({ level }: { level: SkillLevel }) {
  const rank = LEVELS.indexOf(level)
  return (
    <span className="flex items-center gap-2.5">
      <span className="text-[11.5px] text-fg-subtle capitalize">{level}</span>
      <span className="flex gap-0.5" aria-hidden>
        {LEVELS.map((step, index) => (
          <span
            key={step}
            className={cx('h-1.5 w-4 rounded-full', index <= rank ? 'bg-accent' : 'bg-line-strong')}
          />
        ))}
      </span>
    </span>
  )
}
