import { Component, type ReactNode } from 'react';
import { toApiError } from '../api/api-error';
import { ErrorPanel } from './ErrorPanel';
import { resetFailedPages } from './failedLazyPages';

interface Props {
  /** "this site", as in "Couldn't load this site". */
  title: string;
  /** When this changes (a new route), the boundary tries its children again. */
  resetKey: string;
  children: ReactNode;
}

/**
 * Catches a crash while drawing a page (or while its code downloads) and shows the same panel a failed load shows,
 * so one broken page doesn't blank the shell. The menu and the top bar stay usable.
 */
export class ErrorBoundary extends Component<Props, { error: unknown }> {
  override state: { error: unknown } = { error: null };

  static getDerivedStateFromError(error: unknown) {
    return { error: error ?? new Error('Unknown error') };
  }

  override componentDidUpdate(prev: Props) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.retry();
  }

  private retry() {
    resetFailedPages();
    this.setState({ error: null });
  }

  override render() {
    if (!this.state.error) return this.props.children;
    return <ErrorPanel title={this.props.title} error={toApiError(this.state.error)} onRetry={() => this.retry()} />;
  }
}
