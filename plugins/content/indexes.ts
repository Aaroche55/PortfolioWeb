import type {
  ContactData,
  Problem,
  EducationData,
  Profile,
  SearchIndexEntry,
  SkillIndexGroup,
  SkillsData,
  Timeline,
  TimelineChange,
  TimelineCommit,
  VfsFile,
} from '../../src/vfs/types.ts'

/** Raw text of every text file, split into lines. */
export function buildSearchIndex(files: VfsFile[], texts: Map<string, string>): SearchIndexEntry[] {
  return files.flatMap((file) => {
    const text = texts.get(file.path)
    return text === undefined
      ? []
      : [{ path: file.path, lines: text.replace(/\n$/, '').split('\n') }]
  })
}

/**
 * The career as a git history: roles and projects are commits, the start of
 * the degree is the initial commit, and work in progress shows up as
 * uncommitted changes.
 */
export function buildTimeline(files: VfsFile[], education: EducationData | undefined): Timeline {
  const commits: TimelineCommit[] = []

  for (const file of files) {
    const meta = file.meta
    if (meta?.type === 'experience') {
      const scope = file.name.replace(/\.md$/, '')
      commits.push({
        hash: shortHash(file.path),
        path: file.path,
        kind: 'experience',
        message: `feat(${scope}): join ${meta.company} as ${meta.role}`,
        date: meta.start,
        dateLabel: meta.period,
      })
    } else if (meta?.type === 'project') {
      const inProgress = meta.status !== 'Completed'
      commits.push({
        hash: shortHash(file.path),
        path: file.path,
        kind: 'project',
        message: inProgress
          ? `wip(projects): build ${meta.title}`
          : `feat(projects): ship ${meta.title}`,
        // Projects only record a year. Treat them as shipped at the end of it.
        date: `${meta.year}-12`,
        dateLabel: String(meta.year),
      })
    }
  }

  const educationFile = files.find((file) => file.view === 'education')
  const changes: TimelineChange[] = []

  for (const degree of education?.degrees ?? []) {
    if (!educationFile) break
    // Month 00 sorts before every real month, so the degree is the root commit of its year.
    commits.push({
      hash: shortHash(`${degree.institution}:start`),
      path: educationFile.path,
      kind: 'education',
      message: `init: start ${degree.degree} at ${degree.institution}`,
      date: `${degree.start}-00`,
      dateLabel: String(degree.start),
    })
    if (degree.status === 'Completed') {
      commits.push({
        hash: shortHash(`${degree.institution}:end`),
        path: educationFile.path,
        kind: 'education',
        message: `merge: graduate from ${degree.degree}`,
        date: `${degree.end}-12`,
        dateLabel: String(degree.end),
      })
    } else {
      changes.push({
        status: 'M',
        path: educationFile.path,
        label: educationFile.name,
        detail: `Finishing my degree, ${degree.end}`,
      })
    }
  }

  const contactFile = files.find((file) => file.view === 'contact')
  if (contactFile) {
    changes.push({
      status: 'A',
      path: contactFile.path,
      label: 'next-role.md',
      detail: 'Open to new opportunities',
    })
  }

  // Newest first. Work in progress sorts to the top of its month, so it is HEAD.
  const inProgress = (commit: TimelineCommit) => (commit.message.startsWith('wip') ? 0 : 1)
  commits.sort(
    (a, b) =>
      b.date.localeCompare(a.date) || inProgress(a) - inProgress(b) || a.path.localeCompare(b.path),
  )
  return { commits, changes }
}

/** Skills with display names, and the roles and projects tagged with each. */
export function buildSkills(skills: SkillsData | undefined, files: VfsFile[]): SkillIndexGroup[] {
  if (!skills) return []

  const tagged = files.flatMap((file) => {
    const tags = file.meta?.tags ?? []
    return tags.length ? [{ path: file.path, tags: new Set(tags.map(normaliseTag)) }] : []
  })

  return skills.groups.map((group) => ({
    field: group.field,
    title: group.title,
    skills: group.skills.map(({ name: id, level }) => {
      const name = displayName(id)
      const keys = [normaliseTag(id), normaliseTag(name)]
      const usedIn = tagged
        .filter(({ tags }) => keys.some((key) => tags.has(key)))
        .map(({ path }) => path)
      return { id, name, level, usedIn }
    }),
  }))
}

/** "CI/CD", "ci-cd" and "Ci Cd" all become "cicd". `+` is kept so C and C++ differ. */
function normaliseTag(tag: string): string {
  return tag.toLowerCase().replace(/[^a-z0-9+]/g, '')
}

const DISPLAY_WORDS: Record<string, string> = {
  ai: 'AI',
  c: 'C',
  'c++': 'C++',
  ci: 'CI',
  cd: 'CD',
  github: 'GitHub',
  javascript: 'JavaScript',
  ml: 'ML',
  nvidia: 'NVIDIA',
  r: 'R',
  ros: 'ROS',
  typescript: 'TypeScript',
}

const DISPLAY_NAMES: Record<string, string> = {
  'ci-cd': 'CI/CD',
}

/** `nvidia-isaac-lab` → "NVIDIA Isaac Lab". */
function displayName(id: string): string {
  return (
    DISPLAY_NAMES[id] ??
    id
      .split('-')
      .map((word) => DISPLAY_WORDS[word] ?? word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
  )
}

/** A stable, git-like 7-character hash (FNV-1a). */
function shortHash(input: string): string {
  let hash = 0x811c9dc5
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return (hash >>> 0).toString(16).padStart(8, '0').slice(0, 7)
}

/** Facts about Aaron that the UI shows in several places, gathered from the content. */
export function buildProfile(
  files: VfsFile[],
  education: EducationData | undefined,
  contact: ContactData | undefined,
  skills: SkillsData | undefined,
): Profile {
  const readme = files.find((file) => file.path === 'README.md')
  const degree = education?.degrees[0]
  return {
    name: readme?.title ?? 'Aaron Roche',
    tagline: readme?.description ?? '',
    location: contact?.location,
    links: contact?.links ?? [],
    education: degree && {
      degree: degree.degree,
      institution: degree.institution,
      start: degree.start,
      end: degree.end,
      status: degree.status,
    },
    keywords: skills?.keywords ?? [],
  }
}

/**
 * The Problems panel's contents: honest, light-hearted "warnings" generated
 * from the content, each pointing at the line it's about.
 */
export function buildProblems(
  files: VfsFile[],
  texts: Map<string, string>,
  education: EducationData | undefined,
  skills: SkillsData | undefined,
): Problem[] {
  const problems: Problem[] = []
  const lineOf = (path: string | undefined, needle: string): number | undefined => {
    const text = path ? texts.get(path) : undefined
    const index = text?.split('\n').findIndex((line) => line.includes(needle)) ?? -1
    return index === -1 ? undefined : index + 1
  }

  const educationFile = files.find((file) => file.view === 'education')
  for (const degree of education?.degrees ?? []) {
    if (degree.status === 'Completed') continue
    problems.push({
      path: educationFile?.path,
      line: lineOf(educationFile?.path, '"status"'),
      severity: 'warning',
      message: `TODO: graduate (expected ${degree.end})`,
      code: 'degree-in-progress',
    })
  }

  if (!files.some((file) => file.name === 'cv.pdf')) {
    problems.push({
      severity: 'warning',
      message: 'cv.pdf not found. A fresh CV is on its way.',
      code: 'missing-cv',
    })
  }

  const skillsFile = files.find((file) => file.view === 'skills')
  for (const group of skills?.groups ?? []) {
    for (const skill of group.skills) {
      if (skill.level !== 'familiar') continue
      problems.push({
        path: skillsFile?.path,
        line: lineOf(skillsFile?.path, `"${skill.name}"`),
        severity: 'info',
        message: `"${skill.name}" is at "familiar". An upgrade is in progress.`,
        code: 'skill-outdated',
      })
    }
  }

  const readme = files.find((file) => file.path === 'README.md')
  const openToWork = lineOf(readme?.path, 'Open to')
  if (openToWork) {
    problems.push({
      path: readme?.path,
      line: openToWork,
      severity: 'info',
      message: 'Open to work. This will resolve itself once Aaron is hired.',
      code: 'open-to-work',
    })
  }

  return problems
}
