import { useEffect, useState, type FormEvent } from 'react';
import {
  Alert, Avatar, Box, Button, Card, CardContent, Chip, Dialog, DialogActions,
  DialogContent, DialogTitle, IconButton, MenuItem, Stack, TextField, Tooltip, Typography,
} from '@mui/material';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import PersonAddAltRoundedIcon from '@mui/icons-material/PersonAddAltRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import EmailRoundedIcon from '@mui/icons-material/EmailRounded';
import { useNavigate } from 'react-router-dom';
import {
  useGetSettingsQuery, useUpdateSettingsMutation,
  useGetUsersQuery, useUpdateUserMutation, useDeleteUserMutation,
  useGetSubscribersQuery,
} from '../../server/client';
import { apiErrorMessage } from '../../server/client';
import type { UserRole } from '../../types/api';
import { ExportCsvButton, ConfirmDialog, EmptyState, PageHeader } from '../../components/admin/AdminUi';

/* ═══════════════════════════════════════════════════════════════
   SITE CONTENT — the single admin screen for everything editable on
   the public site: home counters, contact details, contact topics
   and the availability flag. Saving writes the database and every
   page reading those values updates instantly via cache invalidation.
   ═══════════════════════════════════════════════════════════════ */

export function SiteContentSettings() {
  const settingsQuery = useGetSettingsQuery();
  const [updateSettings, { isLoading: saving, isSuccess, reset: resetSave }] = useUpdateSettingsMutation();
  const navigate = useNavigate();
  const [counters, setCounters] = useState<{ value: string; label: string }[]>([]);
  const [details, setDetails] = useState<{ label: string; value: string }[]>([]);
  const [topicsText, setTopicsText] = useState('');
  const [meta, setMeta] = useState({ email: '', phone: '', hours: '', address: '' });
  const [availability, setAvailability] = useState('');
  const [error, setError] = useState('');
  const [hydrated, setHydrated] = useState(false);

  const settings = settingsQuery.data;
  useEffect(() => {
    if (settings && !hydrated) {
      setCounters(settings.counters.map((counter) => ({ ...counter })));
      setDetails(settings.contactDetails.map((detail) => ({ ...detail })));
      setTopicsText(settings.contactTopics.join(', '));
      setMeta({ ...settings.contactMeta });
      setAvailability(settings.availability);
      setHydrated(true);
    }
  }, [settings, hydrated]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      await updateSettings({
        counters,
        contactDetails: details,
        contactTopics: topicsText.split(',').map((topic) => topic.trim()).filter(Boolean),
        contactMeta: meta,
        availability,
      }).unwrap();
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not save settings.'));
    }
  };

  if (settingsQuery.isLoading) return null;

  return <Stack spacing={3} alignItems="center" sx={{ maxWidth: 860, mx: 'auto', width: '100%' }}>
    <Box sx={{ width: '100%' }}><Button startIcon={<ArrowBackRoundedIcon />} color="inherit" onClick={() => navigate('/')} sx={{ mb: 1 }}>Back to overview</Button><PageHeader eyebrow="CONFIGURATION" title="Site content" description="Everything you change here updates the public site immediately — counters, contact details, topics and availability." /></Box>
    {isSuccess && <Alert severity="success" onClose={resetSave} sx={{ width: '100%' }}>Saved — the public site now shows these values.</Alert>}
    {error && <Alert severity="error" sx={{ width: '100%' }}>{error}</Alert>}
    <Card component="form" onSubmit={submit} sx={{ width: '100%', border: '1px solid rgba(23,134,180, 0.12)' }}>
      <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
        <Stack spacing={4}>
          <Box>
            <Typography fontWeight={850} fontSize={18}>Homepage counters</Typography>
            <Typography variant="body2" color="text.secondary" mt={.5}>The four proof numbers under the hero.</Typography>
            <Stack spacing={2} mt={2}>
              {counters.map((counter, index) => (
                <Stack key={index} direction="row" spacing={2}>
                  <TextField label={`Value ${index + 1}`} placeholder="120+" value={counter.value} onChange={(event) => setCounters(counters.map((item, i) => i === index ? { ...item, value: event.target.value } : item))} sx={{ maxWidth: 140 }} size="small" required />
                  <TextField label={`Label ${index + 1}`} placeholder="Projects delivered" value={counter.label} onChange={(event) => setCounters(counters.map((item, i) => i === index ? { ...item, label: event.target.value } : item))} fullWidth size="small" required />
                </Stack>
              ))}
            </Stack>
          </Box>

          <Box sx={{ borderTop: '1px solid rgba(23,134,180,.08)', pt: 3 }}>
            <Typography fontWeight={850} fontSize={18}>Contact details</Typography>
            <Typography variant="body2" color="text.secondary" mt={.5}>Shown on the contact page cards and the homepage panel.</Typography>
            <Stack spacing={2} mt={2}>
              {details.map((detail, index) => (
                <Stack key={index} direction="row" spacing={2}>
                  <TextField label={`Label ${index + 1}`} value={detail.label} onChange={(event) => setDetails(details.map((item, i) => i === index ? { ...item, label: event.target.value } : item))} sx={{ maxWidth: 190 }} size="small" required />
                  <TextField label={`Value ${index + 1}`} value={detail.value} onChange={(event) => setDetails(details.map((item, i) => i === index ? { ...item, value: event.target.value } : item))} fullWidth size="small" required />
                </Stack>
              ))}
            </Stack>
          </Box>

          <Box sx={{ borderTop: '1px solid rgba(23,134,180,.08)', pt: 3 }}>
            <Typography fontWeight={850} fontSize={18}>Contact form topics</Typography>
            <Typography variant="body2" color="text.secondary" mt={.5}>Comma-separated — these fill the Topic dropdown on the contact form.</Typography>
            <TextField fullWidth multiline minRows={2} value={topicsText} onChange={(event) => setTopicsText(event.target.value)} sx={{ mt: 2 }} size="small" />
          </Box>

          <Box sx={{ borderTop: '1px solid rgba(23,134,180,.08)', pt: 3 }}>
            <Typography fontWeight={850} fontSize={18}>Availability badge</Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mt={2}>
              <TextField label="Homepage email" value={meta.email} onChange={(event) => setMeta({ ...meta, email: event.target.value })} fullWidth size="small" />
              <TextField label="Homepage phone" value={meta.phone} onChange={(event) => setMeta({ ...meta, phone: event.target.value })} fullWidth size="small" />
            </Stack>
            <TextField label="Availability line" value={availability} onChange={(event) => setAvailability(event.target.value)} fullWidth size="small" sx={{ mt: 2 }} helperText="Shown next to the green dot on the homepage." />
          </Box>

          <Stack direction="row" justifyContent="flex-end" spacing={1.5}>
            <Button type="button" color="inherit" onClick={() => navigate('/')}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  </Stack>;
}

/* ═══════════════════════════════════════════════════════════════
   USERS — role and account management with real authorization.
   ═══════════════════════════════════════════════════════════════ */

type EditTarget = { id: number; username: string; email: string; role: UserRole; status: 'Active' | 'Suspended' };

export function UsersList() {
  const usersQuery = useGetUsersQuery();
  const users = usersQuery.data ?? [];
  const [updateUser, { isLoading: saving }] = useUpdateUserMutation();
  const [deleteUser] = useDeleteUserMutation();
  const [editTarget, setEditTarget] = useState<EditTarget | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EditTarget | null>(null);
  const [error, setError] = useState('');

  const openEdit = (user: typeof users[number]) => {
    setError('');
    setEditTarget({ id: user.id, username: user.username, email: user.email, role: user.role, status: user.status });
  };

  const saveEdit = async () => {
    if (!editTarget) return;
    setError('');
    try {
      await updateUser({ id: editTarget.id, username: editTarget.username, role: editTarget.role, status: editTarget.status }).unwrap();
      setEditTarget(null);
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not update the user.'));
    }
  };

  if (usersQuery.isLoading) return null;

  return <Stack spacing={3}>
    <PageHeader eyebrow="ADMINISTRATION" title="People" description="Every account in the system — users and administrators — with live roles and status." />
    {users.length === 0 ? <EmptyState title="No accounts yet" message="Accounts appear here as people sign up." /> : <Stack className="adm-rows" spacing={1.5}>
      {users.map((user) => {
        const accentColor = user.role === 'admin' ? '#0A3C55' : '#1786B4';
        return <Card key={user.id} className="adm-row" sx={{ borderLeft: `3px solid ${accentColor}` }}><CardContent sx={{ py: 2.5, px: 3, '&:last-child': { pb: 2.5 } }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" gap={2}>
            <Stack direction="row" alignItems="center" spacing={2.5} flex={1} minWidth={0}>
              <Avatar sx={{ width: 42, height: 42, bgcolor: `${accentColor}18`, color: accentColor, fontSize: 14, fontWeight: 800 }}>{user.username.slice(0, 1).toUpperCase()}</Avatar>
              <Box minWidth={0}>
                <Typography fontWeight={800} fontSize={15} noWrap>{user.username}{user.role === 'admin' ? ' · Administrator' : ''}</Typography>
                <Typography variant="body2" color="text.secondary" noWrap>{user.email}</Typography>
              </Box>
            </Stack>
            <Stack direction="row" alignItems="center" spacing={1.5} flexShrink={0}>
              <Chip label={user.role === 'admin' ? 'Admin' : 'User'} size="small" sx={{ bgcolor: `${accentColor}18`, color: accentColor, fontWeight: 800 }} />
              <Chip label={user.status} size="small" sx={{ bgcolor: user.status === 'Active' ? 'rgba(52,211,153,.14)' : 'rgba(248,113,113,.14)', color: user.status === 'Active' ? '#0E7A55' : '#C0392B', fontWeight: 800 }} />
              <Tooltip title="Edit account"><IconButton size="small" onClick={() => openEdit(user)} sx={{ color: 'primary.light' }}><EditRoundedIcon fontSize="small" /></IconButton></Tooltip>
              <Tooltip title="Remove account"><IconButton size="small" onClick={() => { setError(''); setDeleteTarget(user); }} sx={{ color: 'error.main' }}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton></Tooltip>
            </Stack>
          </Stack>
        </CardContent></Card>;
      })}
    </Stack>}

    <Dialog open={Boolean(editTarget)} onClose={() => setEditTarget(null)} maxWidth="xs" fullWidth>
      <DialogTitle>Edit account</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField label="Name" value={editTarget?.username ?? ''} onChange={(event) => setEditTarget(editTarget ? { ...editTarget, username: event.target.value } : editTarget)} fullWidth required />
          <TextField label="Email" value={editTarget?.email ?? ''} disabled fullWidth helperText="Email addresses are permanent identifiers." />
          <TextField select label="Role" value={editTarget?.role ?? 'user'} onChange={(event) => setEditTarget(editTarget ? { ...editTarget, role: event.target.value as UserRole } : editTarget)} fullWidth>
            <MenuItem value="user">User</MenuItem>
            <MenuItem value="admin">Administrator</MenuItem>
          </TextField>
          <TextField select label="Status" value={editTarget?.status ?? 'Active'} onChange={(event) => setEditTarget(editTarget ? { ...editTarget, status: event.target.value as 'Active' | 'Suspended' } : editTarget)} fullWidth>
            <MenuItem value="Active">Active</MenuItem>
            <MenuItem value="Suspended">Suspended</MenuItem>
          </TextField>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={() => setEditTarget(null)} color="inherit">Cancel</Button>
        <Button onClick={saveEdit} variant="contained" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</Button>
      </DialogActions>
    </Dialog>

    <ConfirmDialog
      open={Boolean(deleteTarget)}
      title="Remove this account?"
      description={`“${deleteTarget?.username ?? 'This account'}” will lose access immediately.`}
      onCancel={() => setDeleteTarget(null)}
      onConfirm={() => { if (deleteTarget) deleteUser(deleteTarget.id); setDeleteTarget(null); }}
    />
  </Stack>;
}

/* ═══════════════════════════════════════════════════════════════
   SUBSCRIBERS — newsletter list captured by the homepage form.
   ═══════════════════════════════════════════════════════════════ */

export function SubscribersList() {
  const subscribersQuery = useGetSubscribersQuery();
  const subscribers = subscribersQuery.data ?? [];
  if (subscribersQuery.isLoading) return null;

  return <Stack spacing={3}>
    <PageHeader eyebrow="ADMINISTRATION" title="Newsletter subscribers" description="Everyone who subscribed through the homepage form." action={<ExportCsvButton rows={subscribers} filename="subscribers" columns={[{ header: 'Email', value: (s) => s.email }, { header: 'Subscribed on', value: (s) => s.subscribedOn }]} />} />
    {subscribers.length === 0 ? <EmptyState title="No subscribers yet" message="Newsletter signups from the homepage will appear here." /> : <Stack className="adm-rows" spacing={1.5}>
      {subscribers.map((subscriber) => <Card key={subscriber.id} className="adm-row" sx={{ borderLeft: '3px solid #34d399' }}><CardContent sx={{ py: 2, px: 3, '&:last-child': { pb: 2 } }}>
        <Stack direction="row" alignItems="center" spacing={2} justifyContent="space-between">
          <Stack direction="row" alignItems="center" spacing={1.75}>
            <Box sx={{ width: 36, height: 36, borderRadius: 2, bgcolor: 'rgba(52,211,153,.12)', display: 'grid', placeItems: 'center' }}><EmailRoundedIcon sx={{ fontSize: 17, color: '#0E7A55' }} /></Box>
            <Typography fontWeight={700} fontSize={14}>{subscriber.email}</Typography>
          </Stack>
          <Typography variant="caption" color="text.secondary">Joined {new Date(`${subscriber.subscribedOn}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</Typography>
        </Stack>
      </CardContent></Card>)}
    </Stack>}
  </Stack>;
}
