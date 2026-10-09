import { useLocation } from 'react-router';
import { z } from 'zod';
import { SchemeSwitch } from '../app/layout/SchemeSwitch';
import { Logo } from '../brand/Logo';
import { TextField } from '../ui/fields';
import { firstFieldError, FormMessage } from '../ui/FormMessage';
import { useSubmit } from '../ui/useSubmit';
import { text, useZodForm } from '../ui/useZodForm';
import { type LoginState, useSession } from './SessionProvider';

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
    <div id="login">
      <div className="login-scheme">
        <SchemeSwitch />
      </div>
      <div className="login-wrap">
        <form className="login-card form" noValidate onSubmit={form.handleSubmit(onValid)}>
          <div className="login-brand">
            <Logo />
            <div>
              <b>SimBox</b>
              <span>Racks, ports and power for your lab</span>
            </div>
          </div>
          {state.notice && <p className="callout">{state.notice}</p>}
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
          <button className="btn primary login-btn" type="submit" disabled={submit.busy}>
            Sign in
          </button>
          <p className="hint">Use your lab account.</p>
        </form>
      </div>
    </div>
  );
}
