import { z } from 'zod'

/**
 * Content is validated at build time, so a typo in a content file fails the
 * build with a clear message instead of breaking the site.
 */

const text = z.string().trim().min(1)
const yearMonth = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use the format YYYY-MM, e.g. 2026-02')

export const experienceFrontmatter = z.strictObject({
  role: text,
  company: text,
  location: text,
  type: text,
  start: yearMonth,
  end: z.union([yearMonth, z.literal('present')]),
  tags: z.array(text).default([]),
})

export const projectFrontmatter = z.strictObject({
  title: text,
  year: z.int().min(2000).max(2100),
  status: z.enum(['Completed', 'In progress', 'Planned']),
  category: text,
  tags: z.array(text).default([]),
  github: z.url().optional(),
  demo: z.url().optional(),
})

export const pageFrontmatter = z.strictObject({
  title: text.optional(),
  description: text.optional(),
})

export const education = z.strictObject({
  degrees: z.array(
    z.strictObject({
      degree: text,
      institution: text,
      location: text,
      start: z.int(),
      end: z.int(),
      status: text,
      qca: text.optional(),
      coursework: z.array(text).default([]),
      achievements: z.array(text).default([]),
    }),
  ),
})

/** package.json fields that hold skills, and the heading each one gets. */
export const SKILL_GROUPS = {
  dependencies: 'Languages',
  mlDependencies: 'AI & Machine Learning',
  roboticsDependencies: 'Robotics',
  devDependencies: 'Tooling & DevOps',
} as const

const skillLevels = z.record(text, z.enum(['familiar', 'proficient', 'advanced']))

export const skillsPackage = z.strictObject({
  name: text,
  version: text,
  description: text,
  author: text,
  license: text,
  homepage: z.url().optional(),
  repository: text.optional(),
  keywords: z.array(text).default([]),
  dependencies: skillLevels.optional(),
  mlDependencies: skillLevels.optional(),
  roboticsDependencies: skillLevels.optional(),
  devDependencies: skillLevels.optional(),
})

export const publication = z.object({
  title: text,
  year: z.coerce.number().int(),
  month: z.coerce.number().int().min(1).max(12).optional(),
  url: z.url().optional(),
})

/** Parses with a schema, or throws an error naming the file and the problem. */
export function parseWith<T extends z.ZodType>(
  schema: T,
  data: unknown,
  file: string,
): z.output<T> {
  const result = schema.safeParse(data)
  if (!result.success) {
    throw new Error(`Invalid content in src/content/${file}:\n${z.prettifyError(result.error)}`)
  }
  return result.data
}
