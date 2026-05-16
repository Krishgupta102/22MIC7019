/**
 * hooks/usePriorityNotifications.ts — Hook for priority inbox data.
 *
 * Isolated from the main notification context because priority notifications
 * have their own filter (topN) and are fetched independently.
 */

import { useCallback, useEffect, useReducer } from 'react';
import { Log, Stack, LogLevel, FrontendPackage } from 'logging_middleware';
import { fetchPriorityNotifications } from '../api/notificationApi';
import { PrioritizedNotification } from '../types';

interface PriorityState {
  notifications: PrioritizedNotification[];
  algorithm: string;
  complexity: string;
  topN: number;
  isLoading: boolean;
  error: string | null;
}

type Action =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; payload: { notifications: PrioritizedNotification[]; algorithm: string; complexity: string } }
  | { type: 'FETCH_ERROR'; payload: string }
  | { type: 'SET_TOP_N'; payload: number };

function reducer(state: PriorityState, action: Action): PriorityState {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, isLoading: true, error: null };
    case 'FETCH_SUCCESS':
      return { ...state, isLoading: false, ...action.payload };
    case 'FETCH_ERROR':
      return { ...state, isLoading: false, error: action.payload };
    case 'SET_TOP_N':
      return { ...state, topN: action.payload };
    default:
      return state;
  }
}

export function usePriorityNotifications() {
  const [state, dispatch] = useReducer(reducer, {
    notifications: [],
    algorithm: '',
    complexity: '',
    topN: 10,
    isLoading: false,
    error: null,
  });

  const load = useCallback(async () => {
    dispatch({ type: 'FETCH_START' });
    Log(Stack.Frontend, LogLevel.Info, FrontendPackage.Hook, 'Fetching priority notifications', {
      topN: state.topN,
    });

    try {
      const response = await fetchPriorityNotifications({ topN: state.topN });

      if (!response.success || !response.data) {
        throw new Error(response.error?.message ?? 'Failed to load priority inbox');
      }

      dispatch({
        type: 'FETCH_SUCCESS',
        payload: {
          notifications: response.data.notifications,
          algorithm: response.data.algorithm,
          complexity: response.data.complexity,
        },
      });

      Log(Stack.Frontend, LogLevel.Info, FrontendPackage.Hook, 'Priority notifications loaded', {
        count: response.data.notifications.length,
        algorithm: response.data.algorithm,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      Log(Stack.Frontend, LogLevel.Error, FrontendPackage.Hook, 'Failed to load priority inbox', {
        error: message,
      });
      dispatch({ type: 'FETCH_ERROR', payload: message });
    }
  }, [state.topN]);

  const setTopN = useCallback((n: number) => {
    dispatch({ type: 'SET_TOP_N', payload: n });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, load, setTopN };
}
