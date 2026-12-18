import { useEffect, useState, type FormEvent } from 'react';
import { Alert, Avatar, Box, Button, Card, CardContent, Checkbox, Chip, Divider, FormControlLabel, Grid, IconButton, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';
import { useNavigate } from 'react-router-dom';
import { StatusBadge } from '../components/admin/AdminUi';
import { AdminShell } from '../components/admin/AdminShell';
import { ThemeProvider } from '@mui/material';
import { adminDarkTheme } from '../styles/adminTheme';
import { AuthLayout } from '../components/AuthLayout';
import { WaveBackground } from '../components/WaveBackground';
import { adminSignOut, apiUrl, ADMIN_SESSION_EXPIRED_EVENT } from '../server/client';
import { cacheAuthUser, clearAuthUser, currentAdmin } from '../server/session';
import { useAdminSignInMutation, useAdminChangePasswordMutation, useGetEmployeesQuery, useGetJobsQuery, useGetApplicationsQuery, useGetMessagesQuery, useGetActivitiesQuery, useGetLogQuery, apiErrorMessage } from '../server/client';



/* Admin auth now runs through the API layer with database-backed
   sessions — the credential pair lives in the users table, hashed. */
const ADMIN_SESSION_EVENT = 'astron-admin-auth-changed';

export function Admin() {
  const [authenticated, setAuthenticated] = useState(() => Boolean(currentAdmin()));

  /* The cached profile is only a hint — confirm the httpOnly session with
     the server, and fall back to sign-in whenever the API reports 401. */
  useEffect(() => {
    let cancelled = false;
    fetch(apiUrl('/api/admin/auth/me'), { credentials: 'include' })
      .then((response) => response.ok ? response.json() : null)
      .then((me) => {
        if (cancelled) return;
        if (me && typeof me.id === 'number') {
          cacheAuthUser('admin', me, Boolean(localStorage.getItem('astron-session-admin')));
          setAuthenticated(true);
        } else {
          clearAuthUser('admin');
          setAuthenticated(false);
        }
      })
      .catch(() => undefined);
    const expired = () => setAuthenticated(false);
    window.addEventListener(ADMIN_SESSION_EXPIRED_EVENT, expired);
    return () => { cancelled = true; window.removeEventListener(ADMIN_SESSION_EXPIRED_EVENT, expired); };
  }, []);

  const signIn = () => {
    setAuthenticated(true);
    window.dispatchEvent(new Event(ADMIN_SESSION_EVENT));
  };

  const signOut = () => {
    adminSignOut();
    setAuthenticated(false);
  };

  return authenticated ? <AdminShell onSignOut={signOut} /> : <ThemeProvider theme={adminDarkTheme}><AdminAuth onSignIn={signIn} /></ThemeProvider>;
}

function AdminAuth({ onSignIn }: { onSignIn: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [logIn, { isLoading: loggingIn }] = useAdminSignInMutation();

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    try {
      await logIn({ email, password, remember }).unwrap();
      onSignIn();
    } catch (err) {
      setError(apiErrorMessage(err, 'Invalid email or password.'));
    }
  };

  return (
    <AuthLayout variant="admin" backdrop={<WaveBackground />} title="Welcome back." description="Sign in with your administrator account.">
      <Stack component="form" className="auth-form-stack" onSubmit={submit} spacing={2.5} sx={{ mt: 2 }}>
        {error && <Alert className="auth-error-pop" severity="error">{error}</Alert>}
        <TextField label="Admin email address" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} fullWidth required autoComplete="username" />
        <TextField label="Password" type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => { setPassword(e.target.value); setError(''); }} fullWidth required autoComplete="current-password" slotProps={{ input: { endAdornment: <InputAdornment position="end"><IconButton aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((visible) => !visible)} edge="end">{showPassword ? <VisibilityOffRoundedIcon /> : <VisibilityRoundedIcon />}</IconButton></InputAdornment> } }} />
        <FormControlLabel control={<Checkbox checked={remember} onChange={(e) => setRemember(e.target.checked)} size="small" />} label={<Typography variant="body2" color="text.secondary">Keep me signed in on this device</Typography>} />
        <Button className="auth-submit" type="submit" variant="contained" size="large" disabled={loggingIn} fullWidth>
          {loggingIn ? 'Signing in…' : 'Sign in'}
        </Button>
        <Typography variant="caption" color="text.secondary" textAlign="center">Forgot your password? Ask a system administrator to reset it.</Typography>
      </Stack>
    </AuthLayout>
  );
}

export function AccountSettings() {
  const admin = currentAdmin();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [changePassword, { isLoading }] = useAdminChangePasswordMutation();

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) { setError('The passwords do not match.'); return; }
    try {
      await changePassword({ currentPassword, password: newPassword, confirmPassword }).unwrap();
      /* Every session for this account was revoked — sign in again. */
      clearAuthUser('admin');
      window.dispatchEvent(new Event(ADMIN_SESSION_EXPIRED_EVENT));
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not update the password.'));
    }
  };

  const adornment = { input: { endAdornment: <InputAdornment position="end"><IconButton aria-label={show ? 'Hide passwords' : 'Show passwords'} onClick={() => setShow((v) => !v)} edge="end">{show ? <VisibilityOffRoundedIcon /> : <VisibilityRoundedIcon />}</IconButton></InputAdornment> } };

  return <Stack spacing={3} sx={{ maxWidth: 720 }}>
    <Box><Typography variant="overline" color="primary" fontWeight={800} letterSpacing=".12em">ADMINISTRATION</Typography><Typography variant="h4" fontWeight={850} letterSpacing="-.035em">My account</Typography><Typography color="text.secondary" mt={.65}>Your administrator profile and password.</Typography></Box>
    <Card><CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
      <Stack direction="row" alignItems="center" spacing={2}><Avatar sx={{ width: 48, height: 48, bgcolor: '#E1F2FA', color: '#0F5E83', fontWeight: 800 }}>{(admin?.username ?? 'A').slice(0, 1).toUpperCase()}</Avatar><Box><Typography fontWeight={850} fontSize={18}>{admin?.username ?? 'Administrator'}</Typography><Typography variant="body2" color="text.secondary">{admin?.email}</Typography></Box><Chip label="Admin" size="small" sx={{ ml: 'auto !important', bgcolor: '#E1F2FA', color: '#0F5E83', fontWeight: 800 }} /></Stack>
    </CardContent></Card>
    <Card><CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
      <Typography fontWeight={850}>Change password</Typography>
      <Typography color="text.secondary" variant="body2" mt={.75}>At least 8 characters with one uppercase letter, one number and one special character. You will be signed out everywhere afterwards.</Typography>
      <Stack component="form" onSubmit={submit} spacing={2.25} mt={2.5}>
        {error && <Alert severity="error">{error}</Alert>}
        <TextField label="Current password" type={show ? 'text' : 'password'} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required fullWidth autoComplete="current-password" slotProps={adornment} />
        <TextField label="New password" type={show ? 'text' : 'password'} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required fullWidth autoComplete="new-password" />
        <TextField label="Confirm new password" type={show ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required fullWidth autoComplete="new-password" />
        <Box><Button type="submit" variant="contained" disabled={isLoading}>{isLoading ? 'Updating…' : 'Update password'}</Button></Box>
      </Stack>
    </CardContent></Card>
  </Stack>;
}

export function AdminOverview() {
  const jobsQuery = useGetJobsQuery();
  const applicationsQuery = useGetApplicationsQuery();
  const messagesQuery = useGetMessagesQuery();
  const activitiesQuery = useGetActivitiesQuery();
  const logQuery = useGetLogQuery(8);
  const employeesQuery = useGetEmployeesQuery();
  const employees = employeesQuery.data ?? [];
  const navigate = useNavigate();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = (currentAdmin()?.username ?? 'Admin').split(' ')[0];
  const jobs = jobsQuery.data ?? [];
  const applications = applicationsQuery.data ?? [];
  const messages = messagesQuery.data ?? [];
  const activities = activitiesQuery.data ?? [];
  const recentLog = logQuery.data ?? [];
  const unreadMessages = messages.filter((message) => message.status === 'Unread').length;
  const latestApplications = applications.slice(0, 3);
  const statCards = [
    { label: 'Open jobs', value: jobs.filter((job) => job.status !== 'Draft').length, color: '#0F5E83', to: '/jobs' },
    { label: 'Applications', value: applications.length, color: '#1786B4', to: '/applications' },
    { label: 'Unread messages', value: unreadMessages, color: '#0A3C55', to: '/contact-messages' },
    { label: 'Employees', value: employees.filter((employee) => employee.status !== 'Exited').length, color: '#1786B4', to: '/employees' },
    { label: 'Activities', value: activities.length, color: '#0F5E83', to: '/activities' }
  ];
  const teamCounts = jobs.reduce<Record<string, number>>((counts, job) => { counts[job.team] = (counts[job.team] ?? 0) + 1; return counts; }, {});
  const teamEntries = Object.entries(teamCounts);
  const totalJobs = jobs.length || 1;
  const pieColors = ['#0F5E83', '#1786B4', '#4FB3DA', '#0A3C55', '#98D5EE', '#071D36'];
  const pieRadius = 52;
  const pieCircumference = 2 * Math.PI * pieRadius;
  const newApplications = applications.filter((application) => application.status === 'New').length;
  const reviewedApplications = applications.filter((application) => application.status === 'Review').length;
  let pieOffset = 0;
  const pieSegments = teamEntries.map(([team, count], i) => {
    const pct = count / totalJobs;
    const dash = pct * pieCircumference;
    const offset = -pieOffset;
    pieOffset += dash;
    return { team, count, color: pieColors[i % pieColors.length], dash, offset, pct };
  });

  return <Stack className="adm-stagger" spacing={3}><Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} gap={2}><Box><Typography variant="h4" fontWeight={600} letterSpacing="-.035em">{greeting}, {firstName}.</Typography><Typography color="text.secondary" mt={1}>Here’s a quick view of the work waiting for you.</Typography></Box><Button variant="outlined" startIcon={<AddRoundedIcon />} onClick={() => navigate('/jobs/add')}>Create job</Button></Stack><Grid container spacing={2}>{statCards.map(({ label, value, color, to }) => <Grid key={label} size={{ xs: 6, sm: 4, md: 2.4 }}><Card className="adm-stat-card" role="link" tabIndex={0} onClick={() => navigate(to)} onKeyDown={(e) => { if (e.key === 'Enter') navigate(to); }} sx={{ height: '100%', position: 'relative', overflow: 'hidden', '--adm-accent': color, '--adm-accent-glow': color + '26', '&::before': { content: '""', position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${color}, transparent)` } }}><CardContent sx={{ p: { xs: 2, md: 2.5 } }}><Typography color="text.secondary" variant="body2">{label}</Typography><Typography variant="h3" fontWeight={700} mt={.75} sx={{ color }}>{jobsQuery.isLoading || applicationsQuery.isLoading ? '–' : value}</Typography><Stack direction="row" spacing={.5} alignItems="center" mt={1}><TrendingUpRoundedIcon sx={{ fontSize: 16, color: 'primary.light' }} /><Typography variant="caption" color="text.secondary">From the database</Typography></Stack></CardContent></Card></Grid>)}</Grid><Grid container spacing={3}><Grid size={{ xs: 12, md: 7 }}><Card sx={{ height: '100%' }}><CardContent sx={{ p: { xs: 2.5, md: 3 } }}><Stack direction="row" justifyContent="space-between" alignItems="center"><Box><Typography variant="h6" fontWeight={600}>Hiring pipeline</Typography><Typography variant="body2" color="text.secondary" mt={.5}>Candidate movement across current roles</Typography></Box><Chip label={`${applications.length} total`} size="small" /></Stack><Stack spacing={2.25} mt={3}>{[['New', newApplications, '#1786B4'], ['In review', reviewedApplications, '#9A5B00'], ['Shortlisted', applications.filter((application) => application.status === 'Shortlisted').length, '#0E7A55'], ['Rejected', applications.filter((application) => application.status === 'Rejected').length, '#C0392B']].map(([label, value, color]) => <Box key={String(label)}><Stack direction="row" justifyContent="space-between" mb={.75}><Typography variant="body2" fontWeight={750}>{label}</Typography><Typography variant="body2" color="text.secondary">{value}</Typography></Stack><Box className="adm-bar-track"><Box className="adm-bar-fill adm-bar-shine" sx={{ width: applications.length ? `${Number(value) / applications.length * 100}%` : '0%', bgcolor: color }} /></Box></Box>)}</Stack><Button endIcon={<ArrowForwardRoundedIcon />} onClick={() => navigate('/applications')} sx={{ mt: 3, px: 0 }}>Review applications</Button></CardContent></Card></Grid><Grid size={{ xs: 12, md: 5 }}><Card sx={{ height: '100%' }}><CardContent sx={{ p: { xs: 2.5, md: 3 } }}><Stack direction="row" justifyContent="space-between" alignItems="center"><Box><Typography variant="h6" fontWeight={600}>Job openings</Typography><Typography variant="body2" color="text.secondary" mt={.5}>Published and draft openings</Typography></Box><Chip label={`${totalJobs} total`} size="small" /></Stack><Stack direction="row" alignItems="center" spacing={3} mt={3}><Box component="svg" className="adm-donut-spin" width={120} height={120} viewBox="0 0 120 120"><circle cx={60} cy={60} r={pieRadius} fill="none" stroke="#E1F2FA" strokeWidth={16} />{pieSegments.map(({ team, color, dash, offset }) => <circle key={team} className="adm-donut-seg" cx={60} cy={60} r={pieRadius} fill="none" stroke={color} strokeWidth={16} strokeDasharray={`${dash} ${pieCircumference}`} strokeDashoffset={offset} strokeLinecap="round" transform="rotate(-90 60 60)" />)}<text x={60} y={56} textAnchor="middle" fill="#071D36" fontWeight="800" fontSize="18" fontFamily="'DM Sans', sans-serif">{totalJobs}</text><text x={60} y={72} textAnchor="middle" fill="#3A5A70" fontSize="10" fontFamily="'DM Sans', sans-serif">roles</text></Box><Stack spacing={1.5} flex={1}>{pieSegments.map(({ team, count, color, pct }) => <Stack key={team} direction="row" alignItems="center" gap={1.25}><Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: color, flexShrink: 0 }} /><Box flex={1}><Stack direction="row" justifyContent="space-between" mb={0.25}><Typography variant="body2" fontWeight={750}>{team}</Typography><Typography variant="body2" color="text.secondary">{count}</Typography></Stack><Box className="adm-bar-track"><Box className="adm-bar-fill" sx={{ width: `${pct * 100}%`, bgcolor: color }} /></Box></Box></Stack>)}</Stack></Stack><Button endIcon={<ArrowForwardRoundedIcon />} onClick={() => navigate('/jobs')} sx={{ mt: 3, px: 0 }}>Manage roles</Button></CardContent></Card></Grid></Grid><Grid container spacing={3}><Grid size={{ xs: 12, md: 7 }}><Card><CardContent sx={{ p: { xs: 2.5, md: 3 } }}><Stack direction="row" justifyContent="space-between" alignItems="center"><Typography variant="h6" fontWeight={600}>Recent applications</Typography><Button size="small" onClick={() => navigate('/applications')}>View all</Button></Stack><Divider sx={{ my: 2 }} /><Stack className="adm-rows" spacing={0.5}>{latestApplications.length === 0 && <Typography variant="body2" color="text.secondary">No applications yet.</Typography>}{latestApplications.map((application) => <Stack key={application.id} className="adm-row" sx={{ px: 1.5, mx: -1.5, border: '1px solid transparent', borderRadius: 2 }} direction="row" justifyContent="space-between" gap={2} alignItems="center" py={1.1}><Stack direction="row" alignItems="center" gap={1.5}><Avatar className="adm-row-avatar" sx={{ width: 34, height: 34, bgcolor: 'rgba(23,134,180,.14)', color: 'primary.light', fontSize: 13, fontWeight: 800 }}>{application.candidateName.split(' ').map((part) => part[0]).join('')}</Avatar><Box><Typography fontWeight={750}>{application.candidateName}</Typography><Typography variant="body2" color="text.secondary">{application.jobTitle}</Typography></Box></Stack><StatusBadge status={application.status} /></Stack>)}</Stack></CardContent></Card></Grid><Grid size={{ xs: 12, md: 5 }}><Card><CardContent sx={{ p: { xs: 2.5, md: 3 } }}><Stack direction="row" justifyContent="space-between" alignItems="center"><Typography variant="h6" fontWeight={600}>Recent activity</Typography><Button size="small" onClick={() => navigate('/audit-log')}>View all</Button></Stack><Typography variant="body2" color="text.secondary" mt={.5}>Everything happening across the site</Typography><Divider sx={{ my: 2 }} /><Stack spacing={1.25}>{recentLog.length === 0 && <Typography variant="body2" color="text.secondary">No activity yet.</Typography>}{recentLog.map((entry) => <Stack key={entry.id} direction="row" justifyContent="space-between" gap={2} alignItems="baseline"><Typography variant="body2" sx={{ minWidth: 0, flex: 1 }}><Box component="strong" sx={{ fontWeight: 750 }}>{entry.actor}</Box> <Box component="span" color="text.secondary">{entry.action.toLowerCase()}</Box></Typography><Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0 }}>{new Date(entry.at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</Typography></Stack>)}</Stack></CardContent></Card></Grid></Grid></Stack>;
}