/**
 * components/notifications/NotificationFiltersBar.tsx — Filter toolbar.
 */

import React from 'react';
import {
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { NotificationFilters } from '../../types';

interface Props {
  filters: NotificationFilters;
  onChange: (partial: Partial<NotificationFilters>) => void;
  totalCount: number;
}

const TYPE_OPTIONS = [
  { value: 'all', label: 'All Types' },
  { value: 'Placement', label: 'Placement' },
  { value: 'Result', label: 'Result' },
  { value: 'Event', label: 'Event' },
];

const READ_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'false', label: 'Unread' },
  { value: 'true', label: 'Read' },
];

export default function NotificationFiltersBar({ filters, onChange, totalCount }: Props): React.JSX.Element {
  return (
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
      {/* Type filter */}
      <FormControl size="small" sx={{ minWidth: 150 }}>
        <InputLabel>Type</InputLabel>
        <Select
          value={filters.notification_type}
          label="Type"
          onChange={(e: SelectChangeEvent) =>
            onChange({ notification_type: e.target.value as NotificationFilters['notification_type'] })
          }
        >
          {TYPE_OPTIONS.map((o) => (
            <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
          ))}
        </Select>
      </FormControl>

      {/* Sort direction */}
      <FormControl size="small" sx={{ minWidth: 130 }}>
        <InputLabel>Sort</InputLabel>
        <Select
          value={filters.sort}
          label="Sort"
          onChange={(e: SelectChangeEvent) =>
            onChange({ sort: e.target.value as 'asc' | 'desc' })
          }
        >
          <MenuItem value="desc">Newest first</MenuItem>
          <MenuItem value="asc">Oldest first</MenuItem>
        </Select>
      </FormControl>

      {/* Read status toggle */}
      <ToggleButtonGroup
        value={filters.is_read}
        exclusive
        size="small"
        onChange={(_e, val) => val && onChange({ is_read: val })}
      >
        {READ_OPTIONS.map((o) => (
          <ToggleButton key={o.value} value={o.value} sx={{ px: 2, fontSize: '0.75rem' }}>
            {o.label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>

      <Box sx={{ flexGrow: 1 }} />

      <Typography variant="caption" sx={{ opacity: 0.45 }}>
        {totalCount} notification{totalCount !== 1 ? 's' : ''}
      </Typography>
    </Box>
  );
}
