/**
 * pages/AllNotificationsPage.tsx — The main notification feed page.
 *
 * Features: type filter, read/unread filter, sort, pagination, loading states,
 * error handling, and click-to-mark-read.
 */

import React, { useEffect } from 'react';
import { Box, Typography, Divider } from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import { Log, Stack, LogLevel, FrontendPackage } from 'logging_middleware';
import { useNotifications } from '../context/NotificationContext';
import NotificationFiltersBar from '../components/notifications/NotificationFiltersBar';
import NotificationCard from '../components/notifications/NotificationCard';
import PaginationControls from '../components/notifications/PaginationControls';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import { NotificationFilters } from '../types';

export default function AllNotificationsPage(): React.JSX.Element {
  const { state, markAsRead, setFilters, setPage, loadNotifications } = useNotifications();
  const { notifications, paginationMeta, filters, isLoading, isMarkingRead, error } = state;

  useEffect(() => {
    Log(Stack.Frontend, LogLevel.Info, FrontendPackage.Page, 'AllNotificationsPage mounted');
  }, []);

  const handleFilterChange = (partial: Partial<NotificationFilters>): void => {
    Log(Stack.Frontend, LogLevel.Debug, FrontendPackage.Page, 'Filter changed', partial);
    setFilters(partial);
  };

  return (
    <Box>
      {/* Page header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 2,
            bgcolor: 'rgba(108,99,255,0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <NotificationsIcon sx={{ color: 'primary.main', fontSize: 22 }} />
        </Box>
        <Box>
          <Typography variant="h5">All Notifications</Typography>
          <Typography variant="caption" sx={{ opacity: 0.45 }}>
            Browse, filter, and manage your campus notifications
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ mb: 2.5 }} />

      {/* Filters */}
      <NotificationFiltersBar
        filters={filters}
        onChange={handleFilterChange}
        totalCount={paginationMeta?.total ?? 0}
      />

      {/* Content */}
      {isLoading ? (
        <LoadingState count={filters.limit} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadNotifications} />
      ) : notifications.length === 0 ? (
        <EmptyState message="No notifications match your current filters." />
      ) : (
        <>
          {notifications.map((notification) => (
            <NotificationCard
              key={notification.id}
              notification={notification}
              onMarkRead={markAsRead}
              isMarkingRead={isMarkingRead === notification.id}
            />
          ))}

          {paginationMeta && paginationMeta.totalPages > 1 && (
            <PaginationControls
              page={filters.page}
              totalPages={paginationMeta.totalPages}
              limit={filters.limit}
              onPageChange={setPage}
              onLimitChange={(limit) => setFilters({ limit })}
            />
          )}
        </>
      )}
    </Box>
  );
}
