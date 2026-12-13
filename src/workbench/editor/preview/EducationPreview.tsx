import { Icon } from '@/components/Icon'
import type { EducationData } from '@/vfs/types'
import { PreviewFrame } from './PreviewFrame'
import { Badge, Eyebrow, MetaItem, SectionHeading, Title } from './ui'

export function EducationPreview({ path, data }: { path: string; data: EducationData }) {
  return (
    <PreviewFrame scrollKey={`${path}:preview`}>
      {data.degrees.map((degree) => (
        <section key={`${degree.institution}-${degree.start}`} className="mb-14 last:mb-0">
          <header className="border-b border-line pb-7">
            <Eyebrow>Education</Eyebrow>
            <Title>{degree.degree}</Title>
            <p className="mt-1.5 text-[16px] text-fg-muted">{degree.institution}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[12.5px] text-fg-muted">
              <Badge tone={degree.status === 'Completed' ? 'success' : 'info'}>
                {degree.status}
              </Badge>
              <MetaItem icon="calendar">
                {degree.start} – {degree.end}
              </MetaItem>
              <MetaItem icon="location">{degree.location}</MetaItem>
              {degree.gpa && <MetaItem icon="mortar-board">GPA {degree.gpa}</MetaItem>}
            </div>
          </header>

          {degree.achievements.length > 0 && (
            <>
              <SectionHeading>Achievements</SectionHeading>
              <ul className="space-y-2 text-[14.5px]">
                {degree.achievements.map((achievement) => (
                  <li key={achievement} className="flex gap-2.5">
                    <Icon name="verified" className="mt-[3px] shrink-0 text-accent-text" />
                    {achievement}
                  </li>
                ))}
              </ul>
            </>
          )}

          {degree.coursework.length > 0 && (
            <>
              <SectionHeading detail={`${degree.coursework.length} modules`}>
                Coursework
              </SectionHeading>
              <ul className="grid gap-x-6 gap-y-1.5 text-[14px] text-fg-muted sm:grid-cols-2">
                {degree.coursework.map((course) => (
                  <li key={course} className="flex items-center gap-2.5">
                    <span className="size-1.5 shrink-0 rounded-[1px] bg-accent/70" aria-hidden />
                    {course}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      ))}
    </PreviewFrame>
  )
}
