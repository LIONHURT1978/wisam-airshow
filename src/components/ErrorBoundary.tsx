import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Museum UI ErrorBoundary:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#050914] text-[#F1F5F9] flex items-center justify-center p-6">
          <div className="max-w-lg w-full border border-slate-700/60 bg-[#0A1224] p-8 space-y-4">
            <h1 className="text-xl font-semibold">WISAM AVIATION MUSEUM</h1>
            <p className="text-sm text-slate-300 leading-relaxed break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-medium bg-slate-100 text-[#050914] hover:bg-white museum-transition"
            >
              Reload / إعادة التحميل
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
