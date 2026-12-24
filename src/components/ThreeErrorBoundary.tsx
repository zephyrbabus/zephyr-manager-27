import React from 'react';

interface ThreeErrorBoundaryProps {
  children: React.ReactNode;
  fallback: React.ReactNode;
  onError?: (error: Error) => void;
  resetKey?: string | number;
}

interface ThreeErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/**
 * Yerel 3D hata sınırı: Bir 3D/WebGL sahnesi hata verirse yalnızca o paneli 2D görünüme düşürür;
 * global hata ekranını tetiklemez ve oyunun geri kalanını kesintisiz çalıştırır.
 */
export class ThreeErrorBoundary extends React.Component<
  ThreeErrorBoundaryProps,
  ThreeErrorBoundaryState
> {
  state: ThreeErrorBoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): ThreeErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error): void {
    console.warn('3D sahne 2D moda geçirildi:', error.message);
    this.props.onError?.(error);
  }

  componentDidUpdate(prevProps: ThreeErrorBoundaryProps): void {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: null });
    }
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}
