import { Box, Paper, Stack, Typography } from '@mui/material';
import { useLocation } from 'react-router';
import { z } from 'zod';
import { SchemeSwitch } from '../app/layout/SchemeSwitch';
import { Logo } from '../brand/Logo';
import { TextField } from '../ui/fields';
import { firstFieldError, FormMessage } from '../ui/FormMessage';
import { useSubmit } from '../ui/useSubmit';
import { text, useZodForm } from '../ui/useZodForm';
import { type LoginState, useSession } from './SessionProvider';
import { Button } from '../ui/Button';
import { Callout } from '../ui/layout';

const schema = z.object({
  userName: text.required('Enter your username.'),
  password: z.string().min(1, 'Enter your password.'),
});

/** Your API's login: the same JWT your system already uses. */
export function LoginPage() {
  const { signIn } = useSession();
  const state = (useLocation().state ?? {}) as LoginState;
  const form = useZodForm(schema, { userName: '', password: '' });
  const submit = useSubmit("Couldn't sign in");
  const problem = firstFieldError(form.formState.errors) ?? submit.problem;

  const onValid = (v: z.output<typeof schema>) => submit.run(() => signIn(v.userName, v.password, state.from));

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
          onSubmit={form.handleSubmit(onValid)}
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
              label="Username"
              autoComplete="username"
              maxLength={100}
              autoFocus
              {...form.register('userName')}
            />
            <TextField
              label="Password"
              type="password"
              autoComplete="current-password"
              maxLength={200}
              {...form.register('password')}
            />
            <FormMessage problem={problem} error={submit.error?.error} errorTitle={submit.error?.title} />
            <Button primary fullWidth type="submit" disabled={submit.busy}>
              Sign in
            </Button>
            <p className="hint">Use your lab account.</p>
          </Stack>
        </Paper>
      </Stack>
    </Box>
  );
}
