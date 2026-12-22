import { Component, type ReactNode } from 'react'

/** If the 3D intro throws (old GPU, driver bug), show the fallback instead of a blank page. */
export class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    console.error('Intro failed, showing the fallback:', error)
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
