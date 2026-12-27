import { Component, type ReactNode } from 'react';
import { toApiError } from '../api/api-error';
import { ErrorPanel } from './ErrorPanel';

interface Props {
  /** As in "Couldn't load this site". */
  title: string;
  /** A new value (a new route) makes the boundary try its children again. */
  resetKey: string;
  /** Runs before every retry, e.g. to forget failed lazy imports. */
  onReset?: () => void;
  children: ReactNode;
}

/** A page that crashes while drawing shows the error panel instead of blanking the whole shell. */
export class ErrorBoundary extends Component<Props, { error: unknown }> {
  override state: { error: unknown } = { error: null };

  static getDerivedStateFromError(error: unknown) {
    return { error: error ?? new Error('Unknown error') };
  }

  override componentDidUpdate(prev: Props) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.retry();
  }

  private retry() {
    this.props.onReset?.();
    this.setState({ error: null });
  }

  override render() {
    if (!this.state.error) return this.props.children;
    return <ErrorPanel title={this.props.title} error={toApiError(this.state.error)} onRetry={() => this.retry()} />;
  }
}
