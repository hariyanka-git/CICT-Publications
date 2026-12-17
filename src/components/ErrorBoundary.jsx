import { Component } from 'react'

// Contains a failure to the part of the page that had it: a crash while rendering,
// or code that failed to download. Shows `fallback` (nothing by default) in its place.
export default class ErrorBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error) {
    console.error(`${this.props.name ?? 'Part of the page'} failed.`, error)
    this.props.onError?.(error)
  }
  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children
  }
}
