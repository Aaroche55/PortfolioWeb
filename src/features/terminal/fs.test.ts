import { describe, expect, it } from 'vitest'
import { childrenOf, displayPath, getNode, resolvePath } from './fs'

describe('resolvePath', () => {
  it('resolves relative paths against the current folder', () => {
    expect(resolvePath('', 'projects')).toBe('projects')
    expect(resolvePath('projects', 'portfolio.md')).toBe('projects/portfolio.md')
  })

  it('handles . and ..', () => {
    expect(resolvePath('projects', '.')).toBe('projects')
    expect(resolvePath('projects', '..')).toBe('')
    expect(resolvePath('projects', '../experience/./dell.md')).toBe('experience/dell.md')
  })

  it('treats ~ and / as the root', () => {
    expect(resolvePath('projects', '~')).toBe('')
    expect(resolvePath('projects', '~/experience')).toBe('experience')
    expect(resolvePath('projects', '/experience')).toBe('experience')
  })

  it('ignores repeated and trailing slashes', () => {
    expect(resolvePath('', 'projects//portfolio.md')).toBe('projects/portfolio.md')
    expect(resolvePath('', 'projects/')).toBe('projects')
  })

  it('stays put with no input', () => {
    expect(resolvePath('projects')).toBe('projects')
  })

  it('returns null when climbing above the root', () => {
    expect(resolvePath('', '..')).toBeNull()
    expect(resolvePath('projects', '../..')).toBeNull()
  })
})

describe('the file system', () => {
  it('finds files and folders from the real content', () => {
    expect(getNode('')?.type).toBe('folder')
    expect(getNode('projects')?.type).toBe('folder')
    expect(getNode('projects/portfolio.md')?.type).toBe('file')
    expect(getNode('projects/missing.md')).toBeUndefined()
  })

  it('lists a folder and returns nothing for a file', () => {
    expect(childrenOf('projects').map((node) => node.name)).toContain('portfolio.md')
    expect(childrenOf('about.md')).toEqual([])
  })

  it('shows paths from ~', () => {
    expect(displayPath('')).toBe('~')
    expect(displayPath('projects')).toBe('~/projects')
  })
})
