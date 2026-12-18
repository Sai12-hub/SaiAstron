import { useState, type FormEvent, type ReactNode } from 'react';
import { useSignInMutation, useSignUpMutation, useResetUserPasswordMutation, apiErrorMessage } from '../server/client';
import { currentUser } from '../server/session';
import { signOutUser } from '../server/client';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import AdminPanelSettingsRoundedIcon from '@mui/icons-material/AdminPanelSettingsRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import { Link, useNavigate } from 'react-router-dom';
import { AstronLogo } from '../components/AstronLogo';
import { WaveBackground } from '../components/WaveBackground';

/* Auth now runs through the API layer — sessions live in storage and
   resolve against the database, so a refresh keeps you signed in. */
const AUTH_CHANGED_EVENT = 'astron-user-auth-changed';
const PASSWORD_RULE = /^(?=.*[A-Z])(?=.*[^A-Za-z0-9\s]).{8,}$/;

export type UserAccount = { username: string; email: string; password: string; role: 'user' };

export function getSignedInUser(): { username: string; email: string; role?: string } | null {
  return currentUser();
}

export { signOutUser, AUTH_CHANGED_EVENT as USER_AUTH_CHANGED_EVENT };

/* ============================================================
   Split-screen auth shell — animated brand panel on the left,
   staggered form entrance on the right (Silber easing).
   ============================================================ */

function BrandPanel({ eyebrow, lines, copy }: { eyebrow: string; lines: string[]; copy: string }) {
  return (
    <Box className="auth-brand">
      <span className="auth-orb o1" />
      <span className="auth-orb o2" />
      <span className="auth-orb o3" />

      {/* Orbit system with glowing core — shield for admin, A for user */}
      <Box className="auth-orbit-wrap">
        <span className="auth-ring" />
        <span className="auth-ring r2" />
        <span className="auth-ring r3" />
        <span className="auth-ring-spin"><i className="auth-sat" /></span>
        <span className="auth-ring-spin rev"><i className="auth-sat s2" /></span>
        <Box className="auth-core">
          <span className="auth-core-mark">
            <AstronLogo size={58} />
          </span>
        </Box>
      </Box>

      {/* Tagline — masked line reveal */}
      <Box className="auth-tagline">
        <Typography variant="overline" sx={{ color: '#4fb3da', fontWeight: 700, letterSpacing: '.3em' }}>
          {eyebrow}
        </Typography>
        <Box className="auth-headline" component="h2">
          {lines.map((line, index) => (
            <span key={line} style={{ animationDelay: `${0.25 + index * 0.14}s` }}>{line}</span>
          ))}
        </Box>
        <Typography className="auth-copy">{copy}</Typography>
        <Link to="/" className="auth-story">
          {`Back to the site `}
          <ArrowForwardRoundedIcon sx={{ fontSize: 15 }} />
        </Link>
      </Box>
    </Box>
  );
}

export function AuthLayout({
  title,
  description,
  onClose,
  children,
  variant = 'user',
  backdrop,
}: {
  title: ReactNode;
  description: ReactNode;
  onClose?: () => void;
  children: ReactNode;
  variant?: 'user' | 'admin';
  backdrop?: ReactNode;
}) {
  const admin = variant === 'admin';
  return (
    <Box className={`auth-screen blueprint${admin ? ' auth-admin' : ''}${backdrop ? ' has-backdrop' : ''}`}>
      {backdrop}
      <BrandPanel
        eyebrow={admin ? 'Administrator Access' : 'AstronUp'}
        lines={admin ? ['Control', 'center.'] : ['Whoa, new', 'look.']}
        copy={admin
          ? 'Restricted area. Manage jobs, applications, messages and site content — everything that powers the Astron website.'
          : "Our fresh look is inspired by you — the people who build what's next. One account for careers, updates and everything Astron."}
      />
      <Box className="auth-form-side">
        {onClose && (
          <IconButton className="auth-close" onClick={onClose} aria-label="Close">
            <CloseRoundedIcon />
          </IconButton>
        )}
        <Box className="auth-form-card">
          {/* Role pill — instantly shows which side you are on */}
          <Stack direction="row" justifyContent="center" sx={{ mb: 1.25 }}>
            <Stack
              direction="row"
              alignItems="center"
              spacing={1}
              className={`auth-role-pill${admin ? ' admin' : ''}`}
            >
              {admin
                ? <AdminPanelSettingsRoundedIcon sx={{ fontSize: 15 }} />
                : <PersonRoundedIcon sx={{ fontSize: 15 }} />}
              <Typography component="span" sx={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '.22em' }}>
                {admin ? 'ADMIN PORTAL' : 'USER PORTAL'}
              </Typography>
            </Stack>
          </Stack>
          <Typography className="auth-title" variant="h4">{title}</Typography>
          <Typography className="auth-sub">{description}</Typography>
          {children}
        </Box>
      </Box>
    </Box>
  );
}

function PasswordField({ label, value, onChange, autoComplete, helperText }: { label: string; value: string; onChange: (value: string) => void; autoComplete: string; helperText?: string }) {
  const [show, setShow] = useState(false);
  return (
    <TextField
      label={label}
      type={show ? 'text' : 'password'}
      value={value}
      onChange={event => onChange(event.target.value)}
      required
      fullWidth
      autoComplete={autoComplete}
      helperText={helperText}
      slotProps={{ input: { endAdornment: (
        <InputAdornment position="end">
          <IconButton aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(visible => !visible)} edge="end">
            {show ? <VisibilityOffRoundedIcon /> : <VisibilityRoundedIcon />}
          </IconButton>
        </InputAdornment>
      ) } }}
    />
  );
}

function strengthLevel(password: string): 0 | 1 | 2 | 3 {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9\s]/.test(password) && password.length >= 11) score += 1;
  return Math.min(3, score) as 0 | 1 | 2 | 3;
}

function StrengthMeter({ password }: { password: string }) {
  const level = strengthLevel(password);
  if (!password) return null;
  return (
    <Stack className={`auth-strength s${level}`} aria-label="Password strength">
      <i /><i /><i />
    </Stack>
  );
}

function ErrorAlert({ message }: { message: string }) {
  if (!message) return null;
  return (
    <Alert key={message} className="auth-error-pop" severity="error">
      {message}
    </Alert>
  );
}

export function UserSignIn() {
  const navigate = useNavigate();
  const [signIn, { isLoading }] = useSignInMutation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [remember, setRemember] = useState(true);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      await signIn({ email, password, remember }).unwrap();
      window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
      navigate('/');
    } catch (err) {
      setError(apiErrorMessage(err, 'Invalid user email or password.'));
    }
  };
  return (
    <AuthLayout
      backdrop={<WaveBackground />}
      title="Welcome back."
      description={<>New to Astron? <Link to="/user/sign-up" style={{ color: '#4fb3da', fontWeight: 700 }}>Sign up</Link></>}
      onClose={() => navigate('/')}
    >
      <Stack component="form" className="auth-form-stack" spacing={2.5} onSubmit={submit}>
        <ErrorAlert message={error} />
        <TextField label="Your email address" type="email" value={email} onChange={event => { setEmail(event.target.value); setError(''); }} required fullWidth autoComplete="email" />
        <PasswordField label="Your password" value={password} onChange={value => { setPassword(value); setError(''); }} autoComplete="current-password" />
        <Button className="auth-submit" type="submit" variant="contained" size="large" disabled={isLoading}>{isLoading ? 'Logging in…' : 'Log in'}</Button>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <FormControlLabel
            control={<Checkbox checked={remember} onChange={event => setRemember(event.target.checked)} size="small" sx={{ color: '#4fb3da', '&.Mui-checked': { color: '#4fb3da' } }} />}
            label={<Typography variant="body2" color="text.secondary">Remember me</Typography>}
          />
          <Link to="/user/forgot-password" className="auth-inline-link" style={{ fontSize: 13 }}>
            Trouble logging in?
          </Link>
        </Stack>
      </Stack>
    </AuthLayout>
  );
}

export function UserSignUp() {
  const navigate = useNavigate();
  const [signUp, { isLoading }] = useSignUpMutation();
  const [form, setForm] = useState({ firstName: '', middleName: '', lastName: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (!PASSWORD_RULE.test(form.password)) { setError('Password must be at least 8 characters and include one uppercase letter and one special symbol.'); return; }
    if (form.password !== form.confirmPassword) { setError('The passwords do not match.'); return; }
    try {
      await signUp({
        firstName: form.firstName.trim(),
        middleName: form.middleName.trim() || undefined,
        lastName: form.lastName.trim(),
        email: form.email,
        password: form.password,
        confirmPassword: form.confirmPassword,
      }).unwrap();
      navigate('/user/sign-in');
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not create the account. Please try again.'));
    }
  };
  return (
    <AuthLayout
      backdrop={<WaveBackground />}
      title="Create your account."
      description={<>Already registered? <Link to="/user/sign-in" style={{ color: '#4fb3da', fontWeight: 700 }}>Log in</Link></>}
      onClose={() => navigate('/')}
    >
      <Stack component="form" className="auth-form-stack" spacing={2.5} onSubmit={submit}>
        <ErrorAlert message={error} />
        <TextField label="First name" value={form.firstName} onChange={event => setForm({ ...form, firstName: event.target.value })} required fullWidth autoComplete="given-name" />
        <TextField label="Middle name" value={form.middleName} onChange={event => setForm({ ...form, middleName: event.target.value })} fullWidth autoComplete="additional-name" helperText="Optional" />
        <TextField label="Last name" value={form.lastName} onChange={event => setForm({ ...form, lastName: event.target.value })} required fullWidth autoComplete="family-name" />
        <TextField label="Email address" type="email" value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} required fullWidth autoComplete="email" />
        <Box>
          <PasswordField label="Create password" value={form.password} onChange={value => setForm({ ...form, password: value })} autoComplete="new-password" helperText="At least 8 characters, one uppercase letter, and one special symbol." />
          <StrengthMeter password={form.password} />
        </Box>
        <PasswordField label="Confirm password" value={form.confirmPassword} onChange={value => setForm({ ...form, confirmPassword: value })} autoComplete="new-password" />
        <Button className="auth-submit" type="submit" variant="contained" size="large" disabled={isLoading}>{isLoading ? 'Creating account…' : 'Create account'}</Button>
        <Link to="/user/sign-in" className="auth-inline-link" style={{ fontSize: 13 }}>
          Back to sign in
        </Link>
      </Stack>
    </AuthLayout>
  );
}

export function UserForgotPassword() {
  const navigate = useNavigate();
  const [resetPassword, { isLoading }] = useResetUserPasswordMutation();
  const [form, setForm] = useState({ email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (!PASSWORD_RULE.test(form.password)) { setError('Password must be at least 8 characters and include one uppercase letter and one special symbol.'); return; }
    if (form.password !== form.confirmPassword) { setError('The passwords do not match.'); return; }
    try {
      await resetPassword(form).unwrap();
      navigate('/user/sign-in');
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not update the password. Please try again.'));
    }
  };
  return (
    <AuthLayout
      backdrop={<WaveBackground />}
      title="Reset your password."
      description={<>Remembered it? <Link to="/user/sign-in" style={{ color: '#4fb3da', fontWeight: 700 }}>Back to log in</Link></>}
      onClose={() => navigate('/')}
    >
      <Stack component="form" className="auth-form-stack" spacing={2.5} onSubmit={submit}>
        <ErrorAlert message={error} />
        <TextField label="Email address" type="email" value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} required fullWidth autoComplete="email" />
        <Box>
          <PasswordField label="New password" value={form.password} onChange={value => setForm({ ...form, password: value })} autoComplete="new-password" helperText="At least 8 characters, one uppercase letter, and one special symbol." />
          <StrengthMeter password={form.password} />
        </Box>
        <PasswordField label="Confirm password" value={form.confirmPassword} onChange={value => setForm({ ...form, confirmPassword: value })} autoComplete="new-password" />
        <Button className="auth-submit" type="submit" variant="contained" size="large" disabled={isLoading}>{isLoading ? 'Updating…' : 'Update password'}</Button>
        <Link to="/user/sign-in" className="auth-inline-link" style={{ fontSize: 13 }}>
          Back to sign in
        </Link>
      </Stack>
    </AuthLayout>
  );
}
