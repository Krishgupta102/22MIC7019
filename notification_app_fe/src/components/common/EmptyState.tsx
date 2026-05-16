/**
 * components/common/EmptyState.tsx — Empty list placeholder.
 */

import React from 'react';
import { Box, Typography } from '@mui/material';
import InboxIcon from '@mui/icons-material/Inbox';

interface Props {
  message?: string;
}

export default function EmptyState({ message = 'No notifications found' }: Props): React.JSX.Element {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        py: 10,
        opacity: 0.5,
      }}
    >
      <InboxIcon sx={{ fontSize: 56 }} />
      <Typography variant="body1">{message}</Typography>
    </Box>
  );
}
