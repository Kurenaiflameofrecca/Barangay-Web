import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  onGoHome?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Portal view error:', error, info.componentStack);
  }

  private handleResetAndHome = () => {
    this.setState({ hasError: false });
    this.props.onGoHome?.();
  };

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          <div className="rounded-2xl border border-[#005B3B]/20 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-[#11221C]">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#003D2B]/10 text-[#003D2B] dark:bg-[#E8BD35]/15 dark:text-[#E8BD35]">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h2 className="font-display text-xl font-extrabold text-[#003D2B] dark:text-white">
              Something went wrong on this page
            </h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
              Please reload the portal or return to the homepage to continue using Barangay
              Casibarag Norte online services.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center gap-2 rounded-lg bg-[#003D2B] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#005B3B]"
              >
                <RefreshCw className="h-4 w-4 text-[#E8BD35]" />
                <span>Reload Page</span>
              </button>
              <button
                type="button"
                onClick={this.handleResetAndHome}
                className="inline-flex items-center gap-2 rounded-lg border border-[#003D2B]/25 bg-white px-5 py-2.5 text-xs font-bold text-[#003D2B] transition hover:bg-[#F5F7F4] dark:border-white/15 dark:bg-transparent dark:text-[#E8BD35] dark:hover:bg-white/5"
              >
                <Home className="h-4 w-4" />
                <span>Back to Home</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
