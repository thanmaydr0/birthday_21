import { RefreshCw } from 'lucide-react';
import { Component, type ErrorInfo, type ReactNode } from 'react';
import { UNIVERSE_COPY } from '@/content/universe';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Global React error boundary providing a gentle starry reload screen if anything throws.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[ErrorBoundary]', error, info);
  }

  public render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const { eyebrow, title, message, reloadCta } = UNIVERSE_COPY.errorBoundary;

    return (
      <main className="min-h-dvh-safe flex items-center justify-center bg-midnight px-5 py-12 text-center">
        <div className="w-full max-w-md rounded-panel border border-champagne/20 bg-deep-plum/75 p-7 shadow-glass backdrop-blur-xl sm:p-9">
          <p className="text-xs tracking-[0.22em] text-warm-gold uppercase">
            {eyebrow}
          </p>
          <h1 className="font-display mt-3 text-4xl font-semibold text-champagne italic">
            {title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            {message}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-7 inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-warm-gold via-champagne to-rose-gold px-6 py-3 text-sm font-semibold text-midnight shadow-glow-gold transition-transform active:scale-95"
          >
            <RefreshCw className="h-4 w-4" />
            <span>{reloadCta}</span>
          </button>
        </div>
      </main>
    );
  }
}
