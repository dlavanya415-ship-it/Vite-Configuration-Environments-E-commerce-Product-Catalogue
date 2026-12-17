import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  safeMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    safeMessage: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const isExpectedValidation =
      error.name === 'ConfigValidationError' ||
      error.name === 'ConfigSecurityError' ||
      error.name === 'InputValidationError';

    return {
      hasError: true,
      safeMessage: isExpectedValidation
        ? error.message
        : 'Something went wrong while loading the catalog. Please reload or reset filters.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error('[CatalogErrorBoundary]', error.name, info.componentStack);
    }
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, safeMessage: '' });
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="mx-auto my-12 max-w-xl rounded-lg border border-[#D6D3CD] bg-white p-8 text-[#18181B]"
        >
          <p className="text-xs font-medium tracking-wide text-[#78716C]">
            Catalog Notice
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold text-[#18181B]">
            {this.props.fallbackTitle ?? 'Unable to display catalog view'}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
            {this.state.safeMessage}
          </p>
          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={this.handleReset}
              className="rounded-md bg-[#18181B] px-4 py-2 text-sm font-medium text-[#F7F6F2] transition-colors hover:bg-[#27272A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18181B]"
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
