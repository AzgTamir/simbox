import { Box } from '@mui/material';
import { type ReactNode } from 'react';

export function WidgetGrid({ children }: { children: ReactNode }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '14px' }}>
      {children}
    </Box>
  );
}
