import React, { Suspense, ComponentType, Component, ErrorInfo, ReactNode, lazy } from 'react';
import { RefreshCw, AlertTriangle, Home } from 'lucide-react';
import { Button } from './ui';

// ============================================================================
// 1. Sleek Route Fallback Progress Loader
// ============================================================================
export const RouteProgressLoader: React.FC = () => (
  <div
    className="w-full min-h-[50vh] flex flex-col items-center justify-center p-8 gap-4 animate-in fade-in duration-150"
    role="status"
    aria-live="polite"
    aria-label="Loading workspace module"
  >
    {/* Clinical progress bar track */}
    <div className="w-48 h-1.5 bg-surface-container-highest rounded-full overflow-hidden relative shadow-inner">
      <div className="h-full bg-gradient-to-r from-secondary via-primary to-secondary rounded-full w-24 animate-shimmer" />
    </div>
    <span className="text-[11px] font-mono text-outline uppercase tracking-wider font-semibold">
      Loading Workspace Module...
    </span>
  </div>
);

// ============================================================================
// 2. Resilient Error Boundary with Auto-Recovery for Deployed Chunks
// ============================================================================
interface ChunkErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
}

interface ChunkErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ChunkErrorBoundary extends Component<ChunkErrorBoundaryProps, ChunkErrorBoundaryState> {
  state: ChunkErrorBoundaryState = {
    hasError: false,
    error: null,
  };

  static getDerivedStateFromError(error: Error): ChunkErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[Loadable Chunk Failure]:', error, errorInfo);

    // Auto-reload once if a dynamically imported chunk failed due to a new deployment
    const isChunkFailure =
      error?.name === 'ChunkLoadError' ||
      error?.message?.includes('Failed to fetch dynamically imported module') ||
      error?.message?.includes('Importing a module script failed');

    if (isChunkFailure && typeof window !== 'undefined') {
      const reloadKey = 'curalink_chunk_reloaded';
      const lastReload = sessionStorage.getItem(reloadKey);
      const now = Date.now();

      // Prevent infinite reload loop: only auto-reload once within 10 seconds
      if (!lastReload || now - parseInt(lastReload, 10) > 10000) {
        sessionStorage.setItem(reloadKey, now.toString());
        window.location.reload();
      }
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full min-h-[50vh] flex flex-col items-center justify-center p-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-error/10 text-error flex items-center justify-center mb-4">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <h2 className="font-headline font-bold text-lg text-on-surface">
            {this.props.fallbackTitle || 'Module Loading Failed'}
          </h2>
          <p className="text-on-surface-variant text-xs mt-1 max-w-md font-mono bg-surface-container-high p-3 rounded-xl border border-surface-container-highest my-3 text-left overflow-x-auto">
            {this.state.error?.message || 'An unexpected error occurred while loading this view.'}
          </p>
          <div className="flex items-center gap-3 mt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => this.setState({ hasError: false, error: null })}
              className="gap-2"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Try Again
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={() => (window.location.href = '/')}
              className="gap-2"
            >
              <Home className="w-3.5 h-3.5" />
              Return Home
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// ============================================================================
// 3. Master Loadable HOC Wrapper (ErrorBoundary -> Suspense -> LazyComponent)
// ============================================================================
export function Loadable<P extends object>(
  Component: ComponentType<P>,
  fallbackTitle?: string
): React.FC<P> {
  const Wrapped: React.FC<P> = (props) => (
    <ChunkErrorBoundary fallbackTitle={fallbackTitle}>
      <Suspense fallback={<RouteProgressLoader />}>
        <Component {...props} />
      </Suspense>
    </ChunkErrorBoundary>
  );

  Wrapped.displayName = `Loadable(${Component.displayName || Component.name || 'Component'})`;
  return Wrapped;
}

// ============================================================================
// 4. Safe Lazy Import Helper (Supports both default and named exports)
// ============================================================================
export const lazyNamed = <T extends ComponentType<any>>(
  importFn: () => Promise<any>,
  name?: string
) => {
  return lazy(async () => {
    const module = await importFn();
    const component = (name ? module[name] : null) || module.default || module;
    return { default: component as T };
  });
};
