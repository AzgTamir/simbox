import { type UseQueryResult } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import { useFakeTimers } from '../test/fakeTimers';
import { formatClockTime } from './format';
import { RefreshFailedNotice } from './RefreshFailedNotice';

const NOW_MS = new Date(2026, 9, 18, 14, 30, 0).getTime();
const DATA_FROM_MS = NOW_MS - 5 * 60_000;

interface FakeQuery {
  data?: unknown;
  isError?: boolean;
  isFetching?: boolean;
  dataUpdatedAt?: number;
  errorUpdatedAt?: number;
}

const query = (over: FakeQuery) =>
  ({
    data: 1,
    isError: false,
    isFetching: false,
    dataUpdatedAt: DATA_FROM_MS,
    errorUpdatedAt: 0,
    ...over,
  }) as unknown as UseQueryResult<unknown>;

const failedRefresh = (over: FakeQuery = {}) => query({ isError: true, errorUpdatedAt: NOW_MS - 10_000, ...over });

describe('RefreshFailedNotice', () => {
  beforeEach(() => {
    useFakeTimers({ now: NOW_MS });
  });

  it('says nothing while every refresh works', () => {
    render(<RefreshFailedNotice queries={[query({}), query({})]} />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('says nothing about a first load that failed (the page shows its own error)', () => {
    render(<RefreshFailedNotice queries={[query({ data: undefined, isError: true })]} />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('says the refresh failed, since when the data is from, and when the next try comes', () => {
    render(<RefreshFailedNotice queries={[query({}), failedRefresh()]} />);
    expect(screen.getByRole('status')).toHaveTextContent(
      `Couldn't refresh this. Showing the last data from ${formatClockTime(DATA_FROM_MS)}. Trying again in 20 s.`,
    );
  });

  it('counts down, then says it is trying again', async () => {
    render(<RefreshFailedNotice queries={[failedRefresh()]} />);
    await act(() => jest.advanceTimersByTimeAsync(5000));
    expect(screen.getByRole('status')).toHaveTextContent('Trying again in 15 s.');
    await act(() => jest.advanceTimersByTimeAsync(20_000));
    expect(screen.getByRole('status')).toHaveTextContent('Trying again…');
  });

  it('says it is trying again while the retry is running', () => {
    render(<RefreshFailedNotice queries={[failedRefresh({ isFetching: true })]} />);
    expect(screen.getByRole('status')).toHaveTextContent('Trying again…');
  });

  it('keeps the countdown out of the screen reader announcement', () => {
    render(<RefreshFailedNotice queries={[failedRefresh()]} />);
    expect(screen.getByText(/Trying again in/)).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');
  });

  it('goes away by itself once a retry works', () => {
    const view = render(<RefreshFailedNotice queries={[failedRefresh()]} />);
    expect(screen.getByRole('status')).toBeInTheDocument();
    view.rerender(<RefreshFailedNotice queries={[query({ dataUpdatedAt: NOW_MS })]} />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
