import { Paper, type PaperProps, Stack, type StackProps } from '@mui/material';
import { type ElementType } from 'react';

/** A bordered card: dashboard widgets, office switch cards, the error panel. Its children are stacked. */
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

/** A quiet note inside a form or a card. Not an alert: screen readers do not announce it. */
export function Callout({ children }: { children: React.ReactNode }) {
  return (
    <Paper variant="outlined" sx={{ p: '10px 12px', fontSize: 13.5, bgcolor: 'var(--surface-2)' }}>
      {children}
    </Paper>
  );
}

/** The body of a dialog form: fields stacked with a gap. */
export function FormBody(props: StackProps<'form'>) {
  return <Stack component="form" gap="12px" {...props} />;
}

/** Cancel and the form's action, aligned right. */
export function FormActions({ children }: { children: React.ReactNode }) {
  return (
    <Stack direction="row" flexWrap="wrap" justifyContent="flex-end" gap={1} mt="4px">
      {children}
    </Stack>
  );
}

/** A row of buttons or small controls that wraps on narrow screens. */
export function Tools({ component = 'div', ...rest }: StackProps & { component?: ElementType }) {
  return <Stack component={component} direction="row" flexWrap="wrap" gap={1} alignItems="center" {...rest} />;
}
