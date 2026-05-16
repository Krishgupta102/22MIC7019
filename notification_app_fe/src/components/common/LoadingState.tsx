/**
 * components/common/LoadingState.tsx — Skeleton loading placeholder.
 */

import React from 'react';
import { Box, Skeleton, Stack } from '@mui/material';

interface Props {
  count?: number;
}

export default function LoadingState({ count = 5 }: Props): React.JSX.Element {
  return (
    <Stack spacing={1.5}>
      {Array.from({ length: count }).map((_, i) => (
        <Box
          key={i}
          sx={{
            p: 2,
            bgcolor: 'background.paper',
            borderRadius: 2,
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', mb: 1 }}>
            <Skeleton variant="rounded" width={60} height={20} />
            <Skeleton variant="rounded" width={60} height={20} sx={{ ml: 'auto' }} />
          </Box>
          <Skeleton variant="text" width="70%" height={22} />
          <Skeleton variant="text" width="90%" height={18} />
          <Skeleton variant="text" width="55%" height={18} />
        </Box>
      ))}
    </Stack>
  );
}
