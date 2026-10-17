import { type UseQueryResult } from '@tanstack/react-query';
import { createContext } from 'react';

/**
 * The queries a dialog's form shows data from. `DialogQuery` sets it; `AppDialog` reads it to show a
 * `RefreshFailedNotice` inside the dialog without the form knowing about it (so nothing typed is touched).
 */
export const DialogQueriesContext = createContext<UseQueryResult<unknown>[]>([]);
