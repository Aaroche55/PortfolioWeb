import { create } from 'zustand'
import type { Problem } from '@/vfs/types'

export interface ContactMessage {
  name: string
  email: string
  topic: string
  message: string
  /** A honeypot: hidden from people, filled in by spam bots. */
  website: string
}

export type ContactStatus = 'idle' | 'sending' | 'sent' | 'failed'

const EMPTY: ContactMessage = { name: '', email: '', topic: 'general', message: '', website: '' }

interface ContactState {
  values: ContactMessage
  status: ContactStatus
  /** Validation problems from the last run, shown in the form and the Problems panel. */
  problems: Problem[]
  setField: (field: keyof ContactMessage, value: string) => void
  setStatus: (status: ContactStatus) => void
  setProblems: (problems: Problem[]) => void
  reset: () => void
}

/** The contact form's draft. Kept in memory, so switching tabs doesn't lose it. */
export const useContact = create<ContactState>()((set) => ({
  values: EMPTY,
  status: 'idle',
  problems: [],
  setField: (field, value) =>
    set((state) => ({
      values: { ...state.values, [field]: value },
      // Editing clears that field's problem, and a finished send.
      problems: state.problems.filter((problem) => problem.code !== `contact-${field}`),
      status: state.status === 'sent' || state.status === 'failed' ? 'idle' : state.status,
    })),
  setStatus: (status) => set({ status }),
  setProblems: (problems) => set({ problems }),
  reset: () => set({ values: EMPTY, problems: [] }),
}))
