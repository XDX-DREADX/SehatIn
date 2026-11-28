import { Component } from 'react';

/**
 * ErrorBoundary — Catches unexpected React render errors so the user
 * never sees a silent blank screen and can reload cleanly.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 text-center shadow-sm">
            <h2 className="font-serif text-lg font-semibold text-neutral-900">
              Terjadi Gangguan Tampilan
            </h2>
            <p className="mt-2 rounded-xl bg-red-50 p-3 font-mono text-xs text-red-700 break-words">
              {this.state.error.message || 'Unknown render error'}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-xl bg-sage-500 px-5 py-2 text-xs font-semibold text-white hover:bg-sage-600"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
