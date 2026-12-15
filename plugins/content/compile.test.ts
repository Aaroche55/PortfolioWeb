import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { compileContent } from './compile.ts'

const CONTENT = resolve('src/content')

// Each test compiles a fresh copy of the real content, so a test can break one
// file and check that the build stops with a useful message.
let root: string

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'content-'))
  await cp(CONTENT, root, { recursive: true })
})

afterEach(async () => {
  await rm(root, { recursive: true, force: true })
})

/** Rewrites one content file in the copy. */
async function edit(path: string, change: (text: string) => string) {
  const file = join(root, path)
  await writeFile(file, change(await readFile(file, 'utf8')))
}

describe('compileContent', () => {
  it('compiles the real content', async () => {
    const content = await compileContent(root)
    const routes = content.files.map(({ file }) => file.route)

    expect(routes).toContain('/')
    expect(routes).toContain('/about')
    expect(routes).toContain('/skills')
    expect(routes).toContain('/projects/portfolio')
    expect(new Set(routes).size).toBe(routes.length)

    // Folder URLs open the folder's first file.
    expect(content.redirects['/experience']).toMatch(/^experience\/.+\.md$/)
    expect(content.redirects['/projects']).toMatch(/^projects\/.+\.md$/)

    // Folders come before files in the tree.
    const types = content.tree.map((node) => node.type)
    expect(types.indexOf('file')).toBeGreaterThan(types.lastIndexOf('folder'))
  })

  it('reads titles and metadata from frontmatter', async () => {
    const { files } = await compileContent(root)
    const portfolio = files.find(({ file }) => file.path === 'projects/portfolio.md')?.file
    expect(portfolio?.title).toBe('This Portfolio')
    expect(portfolio?.meta).toMatchObject({ type: 'project', status: 'Completed' })
    expect(portfolio?.description).not.toBe('')
  })

  it('rejects a project with an unknown status', async () => {
    await edit('projects/portfolio.md', (text) => text.replace(/^status: .*$/m, 'status: Finished'))
    await expect(compileContent(root)).rejects.toThrow(
      /src\/content\/projects\/portfolio\.md[\s\S]*status/,
    )
  })

  it('rejects a role with a badly formatted date', async () => {
    await edit('experience/dell.md', (text) => text.replace(/^start: .*$/m, 'start: Feb 2026'))
    await expect(compileContent(root)).rejects.toThrow('Use the format YYYY-MM')
  })

  it('rejects a misspelt frontmatter field', async () => {
    await edit('projects/portfolio.md', (text) => text.replace(/^title:/m, 'titel:'))
    await expect(compileContent(root)).rejects.toThrow('projects/portfolio.md')
  })

  it('rejects invalid JSON, naming the file', async () => {
    await edit('education.json', (text) => text.replace('{', '{,'))
    await expect(compileContent(root)).rejects.toThrow('Invalid JSON in src/content/education.json')
  })

  it('rejects a skill with an unknown level', async () => {
    await edit('package.json', (text) => text.replace('"advanced"', '"expert"'))
    await expect(compileContent(root)).rejects.toThrow('src/content/package.json')
  })

  it('rejects file types it cannot show', async () => {
    await writeFile(join(root, 'notes.txt'), 'hello')
    await expect(compileContent(root)).rejects.toThrow(
      'Unsupported content file type: src/content/notes.txt',
    )
  })

  it('rejects two files with the same URL', async () => {
    await writeFile(join(root, 'about.json'), '{}')
    await expect(compileContent(root)).rejects.toThrow('share the URL /about')
  })

  it('ignores hidden files', async () => {
    await writeFile(join(root, '.notes.txt'), 'hidden')
    const { files } = await compileContent(root)
    expect(files.some(({ file }) => file.name.startsWith('.'))).toBe(false)
  })
})
