import { Component, type ReactNode } from 'react'

interface ErrorBoundaryProps {
  children: ReactNode
  fallback: (error: unknown, reset: () => void) => ReactNode
}

interface ErrorBoundaryState {
  error: unknown
  hasError: boolean
}

/** Catches render errors (including failed lazy loads) in part of the UI. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null, hasError: false }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { error, hasError: true }
  }

  reset = () => this.setState({ error: null, hasError: false })

  render() {
    return this.state.hasError
      ? this.props.fallback(this.state.error, this.reset)
      : this.props.children
  }
}
