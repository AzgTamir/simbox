import { Box, FormHelperText, Paper, Stack, TextField, Typography } from '@mui/material';
import { type FormEvent, useState } from 'react';
import { useLocation } from 'react-router';
import { type ApiRequestError, toApiError } from '../api/api-error';
import { SchemeSwitch } from '../app/layout/SchemeSwitch';
import { Logo } from '../brand/Logo';
import { ApiErrorAlert } from '../ui/ApiErrorAlert';
import { Button } from '../ui/Button';
import { Callout } from '../ui/layout';
import { type LoginState } from './loginState';
import { useSession } from './SessionProvider';

const loginProblem = (userName: string, password: string): string | null =>
  !userName ? 'Enter your username.' : !password ? 'Enter your password.' : null;

export function LoginPage() {
  const { signIn } = useSession();
  const state = (useLocation().state ?? {}) as LoginState;
  const [problem, setProblem] = useState<string | null>(null);
  const [error, setError] = useState<ApiRequestError | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const userName = String(data.get('userName') ?? '').trim();
    const password = String(data.get('password') ?? '');
    const missing = loginProblem(userName, password);
    setError(null);
    setProblem(missing);
    if (missing) return;
    setBusy(true);
    try {
      await signIn(userName, password, state.from);
    } catch (err) {
      setError(toApiError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box
      id="login"
      sx={{
        flex: 1,
        minHeight: 0,
        overflowY: 'auto',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.default',
        backgroundImage:
          'linear-gradient(color-mix(in oklab, var(--c3) 9%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in oklab, var(--c3) 9%, transparent) 1px, transparent 1px)',
        backgroundSize: '24px 24px',
      }}
    >
      <Box sx={{ position: 'absolute', top: 14, right: 16 }}>
        <SchemeSwitch />
      </Box>
      <Stack alignItems="center" justifyContent="center" gap="14px" sx={{ flex: '1 0 auto', px: 2, pt: 8, pb: 5 }}>
        <Paper
          component="form"
          variant="outlined"
          noValidate
          onSubmit={onSubmit}
          sx={{ width: 'min(400px, 100%)', borderRadius: '12px', boxShadow: 'var(--shadow)', p: '28px 28px 22px' }}
        >
          <Stack gap="12px">
            <Stack direction="row" alignItems="center" gap="12px" mb="6px">
              <Logo size={50} />
              <div>
                <Typography
                  component="b"
                  display="block"
                  sx={{ font: '700 36px/1 var(--f-display)', letterSpacing: '0.02em' }}
                >
                  SimBox
                </Typography>
                <Typography component="span" fontSize={13} color="text.secondary">
                  Racks, ports and power for your lab
                </Typography>
              </div>
            </Stack>
            {state.notice && <Callout>{state.notice}</Callout>}
            <TextField
              name="userName"
              label="Username"
              autoComplete="username"
              size="small"
              fullWidth
              autoFocus
              slotProps={{ htmlInput: { maxLength: 100 } }}
            />
            <TextField
              name="password"
              label="Password"
              type="password"
              autoComplete="current-password"
              size="small"
              fullWidth
              slotProps={{ htmlInput: { maxLength: 200 } }}
            />
            {problem && (
              <FormHelperText error role="alert" sx={{ m: 0, fontSize: 13.5, fontWeight: 600 }}>
                {problem}
              </FormHelperText>
            )}
            {error && <ApiErrorAlert title="Couldn't sign in" error={error} />}
            <Button primary fullWidth type="submit" disabled={busy}>
              Sign in
            </Button>
            <p className="hint">Use your lab account.</p>
          </Stack>
        </Paper>
      </Stack>
    </Box>
  );
}
