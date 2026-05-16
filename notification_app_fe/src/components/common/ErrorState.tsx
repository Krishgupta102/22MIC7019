/**
 * components/common/ErrorState.tsx — Friendly error display with retry action.
 */

import React from 'react';
import { Box, Button, Typography } from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlined';

interface Props {
  message: string;
  onRetry?: () => void;
}

export default function ErrorState({ message, onRetry }: Props): React.JSX.Element {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        py: 8,
        px: 3,
        textAlign: 'center',
      }}
    >
      <ErrorOutlineIcon sx={{ fontSize: 48, color: 'error.main', opacity: 0.7 }} />
      <Typography variant="h6" sx={{ opacity: 0.8 }}>
        Something went wrong
      </Typography>
      <Typography variant="body2" sx={{ opacity: 0.5, maxWidth: 340 }}>
        {message}
      </Typography>
      {onRetry && (
        <Button variant="outlined" color="primary" onClick={onRetry} size="small">
          Try Again
        </Button>
      )}
    </Box>
  );
}
