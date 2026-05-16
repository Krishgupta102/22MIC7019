/**
 * context/NotificationContext.tsx — Global notification state via React Context API.
 *
 * Provides:
 * - Paginated notification list with filters
 * - Unread count (real-time badge)
 * - markAsRead action
 * - Loading and error states
 *
 * All state lives here — pages only dispatch actions and read state.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useRef,
} from 'react';
import { Log, Stack, LogLevel, FrontendPackage } from 'logging_middleware';
import {
  fetchNotifications,
  fetchUnreadCount,
  markNotificationRead,
} from '../api/notificationApi';
import { Notification, NotificationFilters, PaginationMeta } from '../types';

// ──────────────────────────────────────────────
// State Shape
// ──────────────────────────────────────────────

interface NotificationState {
  notifications: Notification[];
  paginationMeta: PaginationMeta | null;
  unreadCount: number;
  filters: NotificationFilters;
  isLoading: boolean;
  isMarkingRead: string | null; // ID of notification being marked
  error: string | null;
}

// ──────────────────────────────────────────────
// Actions
// ──────────────────────────────────────────────

type Action =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; payload: { notifications: Notification[]; meta: PaginationMeta } }
  | { type: 'FETCH_ERROR'; payload: string }
  | { type: 'SET_UNREAD_COUNT'; payload: number }
  | { type: 'SET_FILTERS'; payload: Partial<NotificationFilters> }
  | { type: 'MARK_READ_START'; payload: string }
  | { type: 'MARK_READ_SUCCESS'; payload: string }
  | { type: 'MARK_READ_ERROR' };

// ──────────────────────────────────────────────
// Reducer
// ──────────────────────────────────────────────

const DEFAULT_FILTERS: NotificationFilters = {
  page: 1,
  limit: 10,
  notification_type: 'all',
  is_read: 'all',
  sort: 'desc',
};

function reducer(state: NotificationState, action: Action): NotificationState {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, isLoading: true, error: null };

    case 'FETCH_SUCCESS':
      return {
        ...state,
        isLoading: false,
        notifications: action.payload.notifications,
        paginationMeta: action.payload.meta,
      };

    case 'FETCH_ERROR':
      return { ...state, isLoading: false, error: action.payload };

    case 'SET_UNREAD_COUNT':
      return { ...state, unreadCount: action.payload };

    case 'SET_FILTERS':
      return {
        ...state,
        filters: { ...state.filters, ...action.payload, page: 1 },
      };

    case 'MARK_READ_START':
      return { ...state, isMarkingRead: action.payload };

    case 'MARK_READ_SUCCESS':
      return {
        ...state,
        isMarkingRead: null,
        unreadCount: Math.max(0, state.unreadCount - 1),
        notifications: state.notifications.map((n) =>
          n.id === action.payload ? { ...n, isRead: true } : n
        ),
      };

    case 'MARK_READ_ERROR':
      return { ...state, isMarkingRead: null };

    default:
      return state;
  }
}

// ──────────────────────────────────────────────
// Context
// ──────────────────────────────────────────────

interface NotificationContextValue {
  state: NotificationState;
  loadNotifications: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  setFilters: (filters: Partial<NotificationFilters>) => void;
  setPage: (page: number) => void;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

// ──────────────────────────────────────────────
// Provider
// ──────────────────────────────────────────────

export function NotificationProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const [state, dispatch] = useReducer(reducer, {
    notifications: [],
    paginationMeta: null,
    unreadCount: 0,
    filters: DEFAULT_FILTERS,
    isLoading: false,
    isMarkingRead: null,
    error: null,
  });

  // Request deduplication ref — prevents double-firing
  const pendingFetchRef = useRef<AbortController | null>(null);

  const loadNotifications = useCallback(async () => {
    // Cancel any in-flight request
    if (pendingFetchRef.current) pendingFetchRef.current.abort();
    pendingFetchRef.current = new AbortController();

    dispatch({ type: 'FETCH_START' });
    Log(Stack.Frontend, LogLevel.Info, FrontendPackage.State, 'Loading notifications', {
      filters: state.filters,
    });

    try {
      const response = await fetchNotifications(state.filters);

      if (!response.success || !response.data) {
        throw new Error(response.error?.message ?? 'Failed to load notifications');
      }

      const meta = response.meta as PaginationMeta;
      dispatch({
        type: 'FETCH_SUCCESS',
        payload: { notifications: response.data, meta },
      });

      Log(Stack.Frontend, LogLevel.Info, FrontendPackage.State, 'Notifications loaded', {
        count: response.data.length,
        total: meta.total,
      });
    } catch (err: unknown) {
      if ((err as Error).name === 'CanceledError') return;
      const message = err instanceof Error ? err.message : 'Unknown error';
      Log(Stack.Frontend, LogLevel.Error, FrontendPackage.State, 'Failed to load notifications', {
        error: message,
      });
      dispatch({ type: 'FETCH_ERROR', payload: message });
    }
  }, [state.filters]);

  const loadUnreadCount = useCallback(async () => {
    try {
      const response = await fetchUnreadCount();
      if (response.success && response.data) {
        dispatch({ type: 'SET_UNREAD_COUNT', payload: response.data.unreadCount });
      }
    } catch {
      Log(Stack.Frontend, LogLevel.Warn, FrontendPackage.State, 'Failed to fetch unread count');
    }
  }, []);

  const markAsRead = useCallback(async (id: string) => {
    dispatch({ type: 'MARK_READ_START', payload: id });
    Log(Stack.Frontend, LogLevel.Info, FrontendPackage.State, 'Marking notification as read', { id });

    try {
      await markNotificationRead(id);
      dispatch({ type: 'MARK_READ_SUCCESS', payload: id });
      Log(Stack.Frontend, LogLevel.Info, FrontendPackage.State, 'Notification marked as read', { id });
    } catch {
      Log(Stack.Frontend, LogLevel.Error, FrontendPackage.State, 'Failed to mark notification as read', { id });
      dispatch({ type: 'MARK_READ_ERROR' });
    }
  }, []);

  const setFilters = useCallback((filters: Partial<NotificationFilters>) => {
    dispatch({ type: 'SET_FILTERS', payload: filters });
  }, []);

  const setPage = useCallback((page: number) => {
    dispatch({ type: 'SET_FILTERS', payload: { page } });
  }, []);

  // Auto-load when filters change
  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  // Load unread count on mount
  useEffect(() => {
    loadUnreadCount();
  }, [loadUnreadCount]);

  return (
    <NotificationContext.Provider
      value={{ state, loadNotifications, markAsRead, setFilters, setPage }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

// ──────────────────────────────────────────────
// Hook
// ──────────────────────────────────────────────

export function useNotifications(): NotificationContextValue {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return ctx;
}
