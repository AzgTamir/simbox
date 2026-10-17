import { Typography } from '@mui/material';
import { type ApiRequestError } from '../api/api-error';
import { Button } from './Button';
import { ErrorDetails } from './ErrorDetails';
import { Icon } from './icons';
import { Panel, Tools } from './layout';

/** Shown in place of a page that couldn't load. Its h1 is the page's only heading. */
export function ErrorPanel({ title, error, onRetry }: { title: string; error: ApiRequestError; onRetry: () => void }) {
  return (
    <Panel
      role="alert"
      sx={{
        width: 'min(520px, 100%)',
        mx: 'auto',
        mt: '6vh',
        textAlign: 'center',
        alignItems: 'center',
        borderTop: '4px solid var(--bad)',
        borderRadius: '10px',
        p: '26px 22px',
        '& > .ic': { width: 38, height: 38, color: 'error.main' },
        '& .err-details': { textAlign: 'left', width: '100%' },
      }}
    >
      <Icon name="alert" />
      <Typography variant="h1" fontSize={28}>
        Couldn&apos;t load {title}
      </Typography>
      <Typography color="text.secondary">{error.message}</Typography>
      <Tools>
        <Button primary onClick={onRetry}>
          Try again
        </Button>
      </Tools>
      <ErrorDetails error={error} />
    </Panel>
  );
}
