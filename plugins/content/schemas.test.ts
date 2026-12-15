import { describe, expect, it } from 'vitest'
import { experienceFrontmatter, parseWith, projectFrontmatter, publication } from './schemas.ts'

const project = {
  title: 'This Portfolio',
  year: 2026,
  status: 'Completed',
  category: 'Web Development',
}

const role = {
  role: 'Intern',
  company: 'Example Ltd',
  location: 'Dublin, Ireland',
  type: 'Internship',
  start: '2026-02',
  end: 'present',
}

describe('parseWith', () => {
  it('returns the parsed data, with defaults filled in', () => {
    expect(parseWith(projectFrontmatter, project, 'projects/a.md')).toEqual({
      ...project,
      tags: [],
    })
  })

  it('names the file and the field in its error', () => {
    const parse = () =>
      parseWith(projectFrontmatter, { ...project, status: 'Done' }, 'projects/a.md')
    expect(parse).toThrow('Invalid content in src/content/projects/a.md')
    expect(parse).toThrow('status')
  })
})

describe('project frontmatter', () => {
  it('requires every field except tags and links', () => {
    for (const field of Object.keys(project)) {
      const data: Record<string, unknown> = { ...project }
      delete data[field]
      expect(projectFrontmatter.safeParse(data).success, field).toBe(false)
    }
  })

  it('rejects unknown fields, so typos are caught', () => {
    expect(projectFrontmatter.safeParse({ ...project, titel: 'Typo' }).success).toBe(false)
  })

  it('rejects blank text', () => {
    expect(projectFrontmatter.safeParse({ ...project, title: '   ' }).success).toBe(false)
  })

  it('only accepts known statuses', () => {
    for (const status of ['Completed', 'In progress', 'Planned']) {
      expect(projectFrontmatter.safeParse({ ...project, status }).success).toBe(true)
    }
    expect(projectFrontmatter.safeParse({ ...project, status: 'done' }).success).toBe(false)
  })

  it('checks the year and links', () => {
    expect(projectFrontmatter.safeParse({ ...project, year: 1999 }).success).toBe(false)
    expect(projectFrontmatter.safeParse({ ...project, year: 2026.5 }).success).toBe(false)
    expect(projectFrontmatter.safeParse({ ...project, github: 'not a url' }).success).toBe(false)
    expect(projectFrontmatter.safeParse({ ...project, demo: 'https://example.com' }).success).toBe(
      true,
    )
  })
})

describe('experience frontmatter', () => {
  it('accepts YYYY-MM dates and "present"', () => {
    expect(experienceFrontmatter.safeParse(role).success).toBe(true)
    expect(experienceFrontmatter.safeParse({ ...role, end: '2026-08' }).success).toBe(true)
  })

  it('rejects other date formats with a helpful message', () => {
    for (const start of ['2026-2', '2026-13', '02-2026', 'Feb 2026']) {
      const result = experienceFrontmatter.safeParse({ ...role, start })
      expect(result.success, start).toBe(false)
      expect(result.error?.issues[0]?.message).toBe('Use the format YYYY-MM, e.g. 2026-02')
    }
  })
})

describe('publication fields', () => {
  it('turns BibTeX strings into numbers', () => {
    expect(publication.parse({ title: 'A', year: '2024', month: '10' })).toEqual({
      title: 'A',
      year: 2024,
      month: 10,
    })
  })

  it('rejects an impossible month', () => {
    expect(publication.safeParse({ title: 'A', year: '2024', month: '13' }).success).toBe(false)
  })
})
