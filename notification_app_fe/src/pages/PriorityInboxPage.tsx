/**
 * pages/PriorityInboxPage.tsx — Top-N priority notifications using O(N log K) algorithm.
 *
 * Features: topN selector, algorithm metadata display, ranked notification cards,
 * loading skeleton, and error handling.
 */

import React, { useEffect } from 'react';
import {
  Box,
  Chip,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  SelectChangeEvent,
  Typography,
} from '@mui/material';
import StarIcon from '@mui/icons-material/Star';
import SpeedIcon from '@mui/icons-material/Speed';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import { Log, Stack, LogLevel, FrontendPackage } from 'logging_middleware';
import { usePriorityNotifications } from '../hooks/usePriorityNotifications';
import PriorityNotificationCard from '../components/notifications/PriorityNotificationCard';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';

const TOP_N_OPTIONS = [3, 5, 10, 15, 20];

export default function PriorityInboxPage(): React.JSX.Element {
  const { notifications, algorithm, complexity, topN, isLoading, error, load, setTopN } =
    usePriorityNotifications();

  useEffect(() => {
    Log(Stack.Frontend, LogLevel.Info, FrontendPackage.Page, 'PriorityInboxPage mounted');
  }, []);

  const handleTopNChange = (e: SelectChangeEvent<number>): void => {
    const n = Number(e.target.value);
    Log(Stack.Frontend, LogLevel.Debug, FrontendPackage.Page, 'topN changed', { topN: n });
    setTopN(n);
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
          <StarIcon sx={{ color: 'primary.main', fontSize: 22 }} />
        </Box>
        <Box>
          <Typography variant="h5">Priority Inbox</Typography>
          <Typography variant="caption" sx={{ opacity: 0.45 }}>
            Smart ranking: Placement &gt; Result &gt; Event, weighted by recency
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ mb: 2.5 }} />

      {/* Controls + Algorithm info */}
      <Box
        sx={{
          display: 'flex',
          gap: 2,
          flexWrap: 'wrap',
          alignItems: 'center',
          mb: 2.5,
          p: 2,
          bgcolor: 'background.paper',
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        {/* topN selector */}
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel>Show Top-N</InputLabel>
          <Select value={topN} label="Show Top-N" onChange={handleTopNChange}>
            {TOP_N_OPTIONS.map((n) => (
              <MenuItem key={n} value={n}>
                Top {n}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Box sx={{ flexGrow: 1 }} />

        {/* Algorithm metadata badges */}
        {algorithm && (
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Chip
              icon={<AccountTreeIcon sx={{ fontSize: '14px !important' }} />}
              label={algorithm}
              size="small"
              variant="outlined"
              color="primary"
              sx={{ fontSize: '0.68rem' }}
            />
            <Chip
              icon={<SpeedIcon sx={{ fontSize: '14px !important' }} />}
              label={complexity}
              size="small"
              variant="outlined"
              color="success"
              sx={{ fontSize: '0.68rem' }}
            />
          </Box>
        )}
      </Box>

      {/* Priority legend */}
      <Paper
        elevation={0}
        sx={{
          mb: 2.5,
          p: 1.5,
          display: 'flex',
          gap: 2,
          flexWrap: 'wrap',
          bgcolor: 'rgba(108,99,255,0.06)',
          border: '1px solid rgba(108,99,255,0.2)',
          borderRadius: 2,
        }}
      >
        <Typography variant="caption" sx={{ opacity: 0.6, display: 'flex', alignItems: 'center', gap: 0.5 }}>
          Scoring:
        </Typography>
        {[
          { label: 'Placement', weight: '10 + recency', color: '#6C63FF' },
          { label: 'Result', weight: '6 + recency', color: '#00D4AA' },
          { label: 'Event', weight: '3 + recency', color: '#FFB74D' },
        ].map((item) => (
          <Box key={item.label} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: item.color }} />
            <Typography variant="caption" sx={{ opacity: 0.7 }}>
              {item.label}: {item.weight}
            </Typography>
          </Box>
        ))}
      </Paper>

      {/* Content */}
      {isLoading ? (
        <LoadingState count={topN} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : notifications.length === 0 ? (
        <EmptyState message="No priority notifications available." />
      ) : (
        notifications.map((n) => <PriorityNotificationCard key={n.id} notification={n} />)
      )}
    </Box>
  );
}
