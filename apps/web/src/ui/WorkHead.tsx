import { Stack, Typography } from '@mui/material';
import { type ReactNode } from 'react';
import { Tools } from './layout';

/** The top of every page: a small eyebrow, the page's one h1, and its buttons. */
export function WorkHead({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <Stack direction="row" flexWrap="wrap" alignItems="flex-end" justifyContent="space-between" gap="12px">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <Typography variant="h1" fontSize={34} lineHeight={1.1}>
          {title}
        </Typography>
      </div>
      {children && <Tools>{children}</Tools>}
    </Stack>
  );
}
