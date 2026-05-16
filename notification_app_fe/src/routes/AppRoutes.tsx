/**
 * routes/AppRoutes.tsx — React Router v6 route configuration.
 */

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AppShell from '../components/layout/AppShell';
import AllNotificationsPage from '../pages/AllNotificationsPage';
import PriorityInboxPage from '../pages/PriorityInboxPage';

export default function AppRoutes(): React.JSX.Element {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<AllNotificationsPage />} />
        <Route path="priority" element={<PriorityInboxPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
