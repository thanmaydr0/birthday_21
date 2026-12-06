import { MotionConfig } from 'framer-motion';
import { ErrorBoundary } from '@/app/ErrorBoundary';
import { AppRouter } from '@/app/Router';
import { ToastProvider } from '@/components/ui';

/**
 * Root application providers, global error boundary, film grain, and router shell.
 */
export function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <div aria-hidden="true" className="film-grain-overlay" />
          <AppRouter />
        </ToastProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
