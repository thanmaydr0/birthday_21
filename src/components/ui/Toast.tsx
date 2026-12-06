import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import { APP_SHELL_COPY } from '@/content/config';
import { useReducedMotion } from '@/hooks';
import { cn } from '@/lib/cn';
import { Sparkle } from './Sparkle';

export type ToastTone = 'star' | 'rose' | 'info';

export interface ToastInput {
  title: string;
  description?: string;
  tone?: ToastTone;
  durationMs?: number;
}

interface ToastItem extends Required<Pick<ToastInput, 'title' | 'tone'>> {
  id: string;
  description?: string;
}

interface ToastContextValue {
  pushToast: (input: ToastInput) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TONE_CLASSES: Record<ToastTone, string> = {
  star: 'border-warm-gold/40 bg-deep-plum/90 shadow-glow-gold',
  rose: 'border-rose-gold/40 bg-deep-plum/90 shadow-glow-rose',
  info: 'border-soft-lavender/35 bg-deep-plum/90 shadow-glass',
};

/**
 * Provides celestial toast notifications and renders an accessible live region.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());
  const reducedMotion = useReducedMotion();

  const dismissToast = useCallback((id: string) => {
    const existing = timersRef.current.get(id);
    if (existing) {
      window.clearTimeout(existing);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    ({ title, description, tone = 'star', durationMs = 3600 }: ToastInput) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, description, tone }]);
      const timer = window.setTimeout(() => {
        dismissToast(id);
      }, durationMs);
      timersRef.current.set(id, timer);
    },
    [dismissToast],
  );

  const value = useMemo(() => ({ pushToast, dismissToast }), [pushToast, dismissToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed inset-x-0 bottom-[calc(1.25rem+var(--safe-bottom))] z-50 flex flex-col items-center gap-2.5 px-4"
      >
        <AnimatePresence>
          {toasts.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: reducedMotion ? 0.01 : 0.34, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border px-4 py-3 backdrop-blur-xl',
                TONE_CLASSES[item.tone],
              )}
            >
              <Sparkle
                size="sm"
                tone={item.tone === 'rose' ? 'blush' : item.tone === 'info' ? 'lavender' : 'gold'}
                className="mt-0.5"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-champagne">{item.title}</p>
                {item.description ? (
                  <p className="mt-0.5 text-xs text-ink-secondary">{item.description}</p>
                ) : null}
              </div>
              <button
                type="button"
                aria-label={APP_SHELL_COPY.aria.dismissNotification}
                onClick={() => dismissToast(item.id)}
                className="cursor-pointer rounded-full p-1 text-ink-muted transition-colors hover:bg-champagne/10 hover:text-champagne"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

/**
 * Returns toast controls (`pushToast`, `dismissToast`) from ToastProvider.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
