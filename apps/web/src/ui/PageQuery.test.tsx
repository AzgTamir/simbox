import { type UseQueryResult } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { ToastProvider } from './toasts/ToastProvider';
import { PageQuery } from './PageQuery';

const q = (over: Partial<UseQueryResult<unknown>>) =>
  ({ data: undefined, isError: false, ...over }) as UseQueryResult<unknown>;

const show = (queries: UseQueryResult<unknown>[], fallback?: React.ReactNode) =>
  render(
    <ToastProvider>
      <PageQuery title="the thing" queries={queries} fallback={fallback}>
        {() => <p>loaded</p>}
      </PageQuery>
    </ToastProvider>,
  );

describe('PageQuery', () => {
  it('shows one loading status (a skeleton) until every query has data', () => {
    show([q({ data: 1 }), q({})]);
    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
    expect(screen.queryByText('loaded')).not.toBeInTheDocument();
  });

  it('shows the given skeleton instead when the page has its own shape', () => {
    show([q({})], <p>custom skeleton</p>);
    expect(screen.getByText('custom skeleton')).toBeInTheDocument();
  });

  it('shows the page once there is data, even if a later reload failed', () => {
    show([q({ data: 1, isError: true })]);
    expect(screen.getByText('loaded')).toBeInTheDocument();
  });

  it('keeps the old page and says the refresh failed, then drops the notice once a retry works', () => {
    const failedRefresh = q({
      data: 1,
      isError: true,
      isFetching: false,
      dataUpdatedAt: Date.now(),
      errorUpdatedAt: Date.now(),
    });
    const view = show([failedRefresh]);
    expect(screen.getByText('loaded')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent("Couldn't refresh this.");

    view.rerender(
      <ToastProvider>
        <PageQuery title="the thing" queries={[q({ data: 2, dataUpdatedAt: Date.now() })]}>
          {() => <p>loaded</p>}
        </PageQuery>
      </ToastProvider>,
    );
    expect(screen.getByText('loaded')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
