import { useContact } from '@/features/contact/state'
import { CONTENT_PROBLEMS } from '@/vfs'
import type { Problem } from '@/vfs/types'

/** Every problem: contact form validation first, then the ones generated from the content. */
export function useProblems(): Problem[] {
  const contactProblems = useContact((state) => state.problems)
  return contactProblems.length
    ? [...contactProblems, ...CONTENT_PROBLEMS]
    : (CONTENT_PROBLEMS as Problem[])
}

export function countBySeverity(problems: readonly Problem[]) {
  return {
    errors: problems.filter((problem) => problem.severity === 'error').length,
    warnings: problems.filter((problem) => problem.severity === 'warning').length,
    infos: problems.filter((problem) => problem.severity === 'info').length,
  }
}
