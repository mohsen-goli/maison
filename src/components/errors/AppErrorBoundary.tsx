import React from 'react';

interface AppErrorBoundaryProps {
  children: React.ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

export class AppErrorBoundary extends React.Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <main
          role="alert"
          className="min-h-screen bg-[#F5F1EA] text-[#211B18] flex items-center justify-center px-6 py-16"
        >
          <div className="max-w-md text-center">
            <p className="text-xs uppercase tracking-[0.24em] text-[#765D4B] mb-4">
              MAISON · Atelier
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl mb-4">
              A moment of pause.
            </h1>
            <p className="text-sm leading-7 text-[#211B18]/70 mb-8">
              Something unexpected interrupted this experience. Please reload
              the page to continue exploring MAISON.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center min-h-11 px-6 rounded-full bg-[#211B18] text-[#FAF9F6] text-xs uppercase tracking-[0.16em] hover:bg-[#765D4B] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#211B18]"
            >
              Reload experience
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
