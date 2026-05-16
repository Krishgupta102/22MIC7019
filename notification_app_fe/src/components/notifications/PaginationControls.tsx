/**
 * components/notifications/PaginationControls.tsx — Page navigation component.
 */

import React from 'react';
import { Box, Pagination, FormControl, InputLabel, MenuItem, Select, SelectChangeEvent } from '@mui/material';

interface Props {
  page: number;
  totalPages: number;
  limit: number;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

export default function PaginationControls({
  page,
  totalPages,
  limit,
  onPageChange,
  onLimitChange,
}: Props): React.JSX.Element {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 2,
        mt: 2,
      }}
    >
      <FormControl size="small" sx={{ minWidth: 110 }}>
        <InputLabel>Per page</InputLabel>
        <Select
          value={limit}
          label="Per page"
          onChange={(e: SelectChangeEvent<number>) => onLimitChange(Number(e.target.value))}
        >
          {[5, 10, 20, 50].map((n) => (
            <MenuItem key={n} value={n}>{n}</MenuItem>
          ))}
        </Select>
      </FormControl>

      <Pagination
        page={page}
        count={totalPages}
        onChange={(_e, p) => onPageChange(p)}
        color="primary"
        shape="rounded"
        size="small"
      />
    </Box>
  );
}
