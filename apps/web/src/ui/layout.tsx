import { Paper, type PaperProps, Stack, type StackProps } from '@mui/material';
import { type ElementType, type ReactNode } from 'react';

export function Panel({ component = 'div', sx, ...rest }: PaperProps & { component?: ElementType }) {
  return (
    <Paper
      component={component}
      variant="outlined"
      sx={[
        { p: '14px 16px', display: 'flex', flexDirection: 'column', gap: '10px', minWidth: 0 },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...rest}
    />
  );
}

/** A quiet note. Not an alert: screen readers do not announce it. */
export function Callout({ children }: { children: ReactNode }) {
  return (
    <Paper variant="outlined" sx={{ p: '10px 12px', fontSize: 13.5, bgcolor: 'var(--surface-2)' }}>
      {children}
    </Paper>
  );
}

export function FormActions({ children }: { children: ReactNode }) {
  return (
    <Stack direction="row" flexWrap="wrap" justifyContent="flex-end" gap={1} mt="4px">
      {children}
    </Stack>
  );
}

export function Tools({ component = 'div', ...rest }: StackProps & { component?: ElementType }) {
  return <Stack component={component} direction="row" flexWrap="wrap" gap={1} alignItems="center" {...rest} />;
}
