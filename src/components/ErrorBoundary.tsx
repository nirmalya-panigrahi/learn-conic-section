import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  resetKey?: string;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: Props) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Keep console error minimal without exposing UI telemetry
    console.error('Visualizer error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full min-h-[320px] flex-col items-center justify-center bg-white p-8 text-center">
          <p className="text-sm font-medium text-slate-900">
            Unable to render this diagram
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Reset the view or move to another concept to continue.
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="mt-4 min-h-[40px] cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:border-slate-300"
          >
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
