import { useState } from 'react'
import starEmpty from '@vscode/codicons/src/icons/star-empty.svg?codicon'
import starFull from '@vscode/codicons/src/icons/star-full.svg?codicon'
import verifiedFilled from '@vscode/codicons/src/icons/verified-filled.svg?codicon'
import skillGroups from 'virtual:content/skills'
import { FileIcon } from '@/components/FileIcon'
import { Icon } from '@/components/Icon'
import { cx } from '@/lib/cx'
import { getFile } from '@/vfs'
import type { SkillEntry, SkillLevel } from '@/vfs/types'
import { openPath } from '../../editor/navigation'
import { ViewHeader } from '../ViewHeader'
import { ViewSection } from '../ViewSection'

const SKILLS_FILE = 'package.json'

/** Tile colours per package.json field. */
const GROUP_TONES: Record<string, string> = {
  dependencies: 'bg-accent/15 text-accent-text',
  mlDependencies: 'bg-info/15 text-info',
  roboticsDependencies: 'bg-success/15 text-success',
  devDependencies: 'bg-warning/15 text-warning',
}

const STARS: Record<SkillLevel, number> = { familiar: 1, proficient: 2, advanced: 3 }

/** Skills as installed extensions. Expanding one lists where it was used. */
export function ExtensionsView() {
  const [filter, setFilter] = useState('')
  const [expanded, setExpanded] = useState<string | null>(null)

  const needle = filter.trim().toLowerCase()
  const groups = skillGroups
    .map((group) => ({
      ...group,
      skills: group.skills.filter(
        (skill) =>
          !needle || skill.name.toLowerCase().includes(needle) || skill.id.includes(needle),
      ),
    }))
    .filter((group) => group.skills.length > 0)

  return (
    <>
      <ViewHeader title="Extensions" />
      <div className="shrink-0 px-3 pb-2">
        <input
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          onKeyDown={(event) => event.key === 'Escape' && setFilter('')}
          placeholder="Search Extensions in Marketplace"
          aria-label="Filter skills"
          spellCheck={false}
          className="h-[26px] w-full rounded-md border border-line bg-input px-2 text-fg outline-none placeholder:text-fg-subtle focus:border-focus"
        />
      </div>

      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto pb-3">
        {groups.length === 0 && (
          <p className="px-5 pt-2 text-[12px] text-fg-subtle">No extensions found.</p>
        )}
        {groups.map((group) => (
          <ViewSection key={group.field} title={group.title} count={group.skills.length}>
            <ul className="pb-1">
              {group.skills.map((skill) => (
                <ExtensionRow
                  key={skill.id}
                  skill={skill}
                  tone={GROUP_TONES[group.field] ?? 'bg-hover text-fg-muted'}
                  expanded={expanded === skill.id}
                  onToggle={() => setExpanded(expanded === skill.id ? null : skill.id)}
                />
              ))}
            </ul>
          </ViewSection>
        ))}
      </div>
    </>
  )
}

interface ExtensionRowProps {
  skill: SkillEntry
  tone: string
  expanded: boolean
  onToggle: () => void
}

function ExtensionRow({ skill, tone, expanded, onToggle }: ExtensionRowProps) {
  const roles = skill.usedIn.filter((path) => path.startsWith('experience/')).length
  const projects = skill.usedIn.length - roles
  const usage = [
    roles && `${roles} ${roles === 1 ? 'role' : 'roles'}`,
    projects && `${projects} ${projects === 1 ? 'project' : 'projects'}`,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <li className={cx(expanded && 'bg-hover/60')}>
      <button
        type="button"
        aria-expanded={expanded}
        onClick={onToggle}
        className="flex w-full gap-3 px-4 py-2 text-left hover:bg-hover"
      >
        <span
          className={cx(
            'flex size-9 shrink-0 items-center justify-center rounded-lg font-mono text-[12.5px] font-semibold',
            tone,
          )}
          aria-hidden
        >
          {initials(skill.name)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate font-medium text-fg">{skill.name}</span>
            <Stars level={skill.level} />
          </span>
          {usage ? (
            <span className="block truncate text-[12px] text-fg-muted">Used in {usage}</span>
          ) : (
            <code className="block truncate font-mono text-[11.5px] text-fg-muted">
              "{skill.id}": "{skill.level}"
            </code>
          )}
          <span className="flex items-center gap-1 text-[11.5px] text-fg-subtle">
            <Icon name={verifiedFilled} size={12} className="text-accent-text" />
            aaron-roche
            <span className="ml-auto capitalize">{skill.level}</span>
          </span>
        </span>
      </button>

      {expanded && (
        <div className="pr-4 pb-2.5 pl-[64px] text-[12px]">
          {skill.usedIn.length > 0 && (
            <ul className="mb-1.5">
              {skill.usedIn.map((path) => {
                const file = getFile(path)
                if (!file) return null
                return (
                  <li key={path}>
                    <button
                      type="button"
                      onClick={() => openPath(path)}
                      className="flex w-full items-center gap-1.5 rounded px-1.5 py-0.5 text-left text-fg-muted hover:bg-hover hover:text-fg"
                    >
                      <FileIcon name={file.name} className="size-3.5" />
                      <span className="truncate">{file.title}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
          <button
            type="button"
            onClick={() => openPath(SKILLS_FILE)}
            className="px-1.5 text-accent-text hover:underline"
          >
            View in package.json
          </button>
        </div>
      )}
    </li>
  )
}

function Stars({ level }: { level: SkillLevel }) {
  const filled = STARS[level]
  return (
    <span className="ml-auto flex shrink-0 text-warning" role="img" aria-label={`${filled} of 3`}>
      {[1, 2, 3].map((star) => (
        <Icon key={star} name={star <= filled ? starFull : starEmpty} size={11} />
      ))}
    </span>
  )
}

/** A short monogram for the tile: "C++", "TS" (TypeScript), "RL" (Reinforcement Learning), "Py". */
function initials(name: string): string {
  if (name.length <= 3) return name
  const words = name.split(/\s+/)
  if (words.length > 1)
    return words
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join('')
  const capitals = name.match(/[A-Z]/g)
  if (capitals && capitals.length >= 2) return capitals.slice(0, 2).join('')
  return name.slice(0, 2)
}
