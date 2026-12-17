import { Component, type ErrorInfo, type ReactNode } from 'react'

// This fork has no Next.js App Router error.tsx convention to lean on —
// just a plain Vite SPA — so crash resilience here means a real React
// error boundary (must be a class component; React has no hook equivalent
// for getDerivedStateFromError/componentDidCatch) wrapping <App/> in
// main.tsx. Mirrors app/'s error.tsx/global-error.tsx in intent: a crash
// anywhere below shows a friendly fallback instead of a blank white screen,
// with a way back to the profile picker in case corrupted profile state is
// the cause.
type Props = { children: ReactNode }
type State = { error: Error | null }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App crashed:', error, info.componentStack)
  }

  render() {
    if (this.state.error) {
      return (
        <main className="max-w-lg mx-auto mt-12 px-4 text-center space-y-4">
          <h1 className="text-xl font-semibold">Something went wrong</h1>
          <p className="text-neutral-500">
            The app hit an unexpected error. Your progress is saved on this device as you go, so trying again or switching profiles is safe.
          </p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => this.setState({ error: null })} className="px-4 py-2 rounded-md bg-neutral-900 text-white text-sm">
              Try again
            </button>
            <button onClick={() => { this.setState({ error: null }); window.location.hash = '#/profiles' }} className="px-4 py-2 rounded-md border text-sm">
              Switch profile
            </button>
          </div>
        </main>
      )
    }
    return this.props.children
  }
}
