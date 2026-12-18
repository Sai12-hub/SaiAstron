import { useEffect, useMemo, useState } from 'react';
import { Alert, Avatar, Box, Button, Card, CardContent, Chip, Divider, Grid, InputAdornment, MenuItem, Skeleton, Snackbar, Stack, TextField, Typography } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import { useNavigate, useParams } from 'react-router-dom';
import { useGetMessagesQuery, useMarkMessageReadMutation, useReplyToMessageMutation, useDeleteMessageMutation } from '../../server/client';
import { ExportCsvButton, ConfirmDialog, EmptyState, PageHeader, TablePagination, PAGE_SIZE as INITIAL_PAGE_SIZE } from '../../components/admin/AdminUi';

const formattedDate = (date: string) => { const d = date.includes('T') ? new Date(date) : new Date(`${date}T00:00:00`); return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(d); };export function MessagesList() {
  const messagesQuery = useGetMessagesQuery();
  const messages = messagesQuery.data ?? [];
  const loaded = !messagesQuery.isLoading;
  const [deleteMessageMutation] = useDeleteMessageMutation();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(INITIAL_PAGE_SIZE);
  const filtered = useMemo(() => messages.filter((message) => `${message.name} ${message.email} ${message.subject}`.toLowerCase().includes(search.toLowerCase()) && (status === 'All' || message.status === status)), [messages, search, status]);
  const target = messages.find((message) => message.id === deleteTarget);
  const paginated = filtered.slice(page * rowsPerPage, (page + 1) * rowsPerPage);
  if (!loaded) return <Stack spacing={3} sx={{ pt: 6 }}><Skeleton variant="rectangular" width="100%" height={200} sx={{ borderRadius: 3 }} /><Skeleton variant="rectangular" width="60%" height={200} sx={{ borderRadius: 3 }} /><Skeleton variant="rectangular" width="40%" height={200} sx={{ borderRadius: 3 }} /></Stack>;
  return <Stack spacing={3}>
    <PageHeader eyebrow="CONTACT" title="Messages" description="Keep track of incoming conversations and enquiries." action={<ExportCsvButton rows={filtered} filename="messages" columns={[{ header: 'Name', value: (m) => m.name }, { header: 'Email', value: (m) => m.email }, { header: 'Phone', value: (m) => m.phone }, { header: 'Company', value: (m) => m.company }, { header: 'Subject', value: (m) => m.subject }, { header: 'Status', value: (m) => m.status }, { header: 'Received on', value: (m) => m.receivedOn }, { header: 'Message', value: (m) => m.message }]} />} />
    <Card><CardContent sx={{ p: { xs: 2, sm: 3 } }}><Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} justifyContent="space-between"><TextField value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email or subject" size="small" sx={{ minWidth: { md: 330 } }} slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchRoundedIcon fontSize="small" /></InputAdornment> } }} /><TextField select label="Status" value={status} onChange={(event) => setStatus(event.target.value)} size="small" sx={{ minWidth: { md: 150 } }}><MenuItem value="All">All messages</MenuItem><MenuItem value="Unread">Unread</MenuItem><MenuItem value="Read">Read</MenuItem></TextField></Stack></CardContent></Card>
    {filtered.length === 0 ? <EmptyState title="No messages found" message="Try clearing the search or choose another message status." /> : <Box><Stack className="adm-rows" spacing={1.5}>{paginated.map((message) => {
      const isUnread = message.status === 'Unread';
      const accentColor = isUnread ? '#1786B4' : '#4A6A80';
      const initials = message.name.split(' ').map((p) => p[0]).join('');
      return <Card key={message.id} className="adm-row" style={{ '--adm-row-accent': accentColor } as React.CSSProperties} onClick={() => navigate(`/contact-messages/${message.id}`)} sx={{ cursor: 'pointer', position: 'relative', overflow: 'hidden', borderLeft: `3px solid ${accentColor}`, '&:hover': { bgcolor: 'rgba(23,134,180, 0.04)', borderColor: 'rgba(23,134,180, 0.2)', boxShadow: '0 4px 20px rgba(2,16,24, 0.3), 0 0 15px rgba(23,134,180, 0.06)' } }}><CardContent sx={{ py: 2.5, px: 3, '&:last-child': { pb: 2.5 } }}><Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" gap={2}><Stack direction="row" alignItems="center" spacing={2.5} flex={1} minWidth={0}><Avatar sx={{ width: 42, height: 42, bgcolor: `${accentColor}18`, color: accentColor, fontSize: 14, fontWeight: 800 }}>{initials}</Avatar><Box minWidth={0}><Typography fontWeight={isUnread ? 850 : 700} fontSize={15} noWrap>{message.name}</Typography><Stack direction="row" alignItems="center" spacing={0.5} mt={0.5} color="text.secondary"><MailOutlineRoundedIcon sx={{ fontSize: 13 }} /><Typography variant="body2" noWrap>{message.email}</Typography></Stack></Box></Stack><Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} gap={{ xs: 1.5, sm: 3 }} flexShrink={0}><Typography variant="body2" noWrap fontWeight={isUnread ? 600 : 400} color={isUnread ? 'text.primary' : 'text.secondary'} sx={{ maxWidth: { xs: '100%', sm: 260 } }}>{message.subject}</Typography><Stack direction="row" alignItems="center" spacing={0.5} color="text.secondary"><CalendarTodayOutlinedIcon sx={{ fontSize: 13 }} /><Typography variant="body2" noWrap>{formattedDate(message.receivedOn)}</Typography></Stack><Chip label={message.status} size="small" sx={{ bgcolor: `${accentColor}18`, color: accentColor, fontWeight: 800, height: 26, fontSize: 12 }} /></Stack></Stack></CardContent></Card>;
    })}</Stack>{filtered.length > 0 && <TablePagination count={filtered.length} page={page} onPageChange={setPage} rowsPerPage={rowsPerPage} onRowsPerPageChange={(size) => { setRowsPerPage(size); setPage(0); }} />}</Box>}
    <ConfirmDialog open={deleteTarget !== null} title="Delete this message?" description={`The message from ${target?.name ?? 'this contact'} will be permanently removed.`} onCancel={() => setDeleteTarget(null)} onConfirm={() => { if (deleteTarget !== null) deleteMessageMutation(deleteTarget); setDeleteTarget(null); }} />
  </Stack>;
}

export function MessageDetails() {
  const { id } = useParams();
  const messagesQuery = useGetMessagesQuery();
  const message = messagesQuery.data?.find((item) => item.id === Number(id));
  const [markRead] = useMarkMessageReadMutation();
  const [sendReply] = useReplyToMessageMutation();
  const navigate = useNavigate();
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [notice, setNotice] = useState('');
  useEffect(() => {
    if (message && message.status === 'Unread') {
      markRead(message.id);
    }
  }, [message, markRead]);

  if (messagesQuery.isLoading) return null;
  if (!message) return <EmptyState title="Message not found" message="The message may have been deleted or the link is no longer valid." action={<Button variant="outlined" onClick={() => navigate('/contact-messages')}>Back to messages</Button>} />;

  const initials = message.name.split(' ').map((p) => p[0]).join('');

  return <Stack spacing={3} alignItems="center" sx={{ maxWidth: 960, mx: 'auto', width: '100%' }}>
    <Box sx={{ width: '100%' }}><Button startIcon={<ArrowBackRoundedIcon />} color="inherit" onClick={() => navigate('/contact-messages')} sx={{ mb: 1 }}>Back to messages</Button><PageHeader eyebrow="CONTACT MESSAGE" title={message.subject} description={`Received from ${message.name} on ${formattedDate(message.receivedOn)}.`} /></Box>
    <Grid container spacing={3} sx={{ width: '100%' }}>
      <Grid size={{ xs: 12, md: 7 }}>
        <Card sx={{ border: '1px solid rgba(23,134,180, 0.12)', boxShadow: '0 8px 32px rgba(2,16,24, 0.35), 0 0 40px rgba(23,134,180, 0.04)' }}>
          <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
            <Stack direction="row" alignItems="center" spacing={2} mb={3}>
              <Avatar sx={{ width: 48, height: 48, bgcolor: 'rgba(79,179,218, 0.14)', color: '#1786B4', fontSize: 16, fontWeight: 800 }}>{initials}</Avatar>
              <Box><Typography fontWeight={850} fontSize={18}>{message.name}</Typography><Typography variant="body2" color="text.secondary">{message.email}</Typography></Box>
            </Stack>
            <Divider sx={{ mb: 3 }} />
            <Box><Typography variant="caption" color="text.secondary" fontWeight={800} letterSpacing=".08em">SUBJECT</Typography><Typography fontWeight={700} mt={0.5} fontSize={16}>{message.subject}</Typography></Box>
            <Box mt={3} sx={{ bgcolor: 'rgba(23,134,180, 0.03)', borderRadius: 2, p: 3, border: '1px solid rgba(23,134,180, 0.06)' }}>
              <Typography color="text.secondary" lineHeight={1.85} whiteSpace="pre-wrap">{message.message}</Typography>
            </Box>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} mt={4}>
              <Button variant="outlined" startIcon={<SendRoundedIcon />} onClick={() => setReplyOpen(!replyOpen)}>{message.reply ? 'Edit reply' : 'Reply'}</Button>
            </Stack>
            {message.reply && <Box mt={3} sx={{ bgcolor: 'rgba(52,211,153,.05)', borderRadius: 2, p: 2.5, border: '1px solid rgba(52,211,153,.18)' }}>
              <Typography variant="caption" color="success.main" fontWeight={800} letterSpacing=".08em">YOUR REPLY · {formattedDate(message.repliedOn ?? message.receivedOn)}</Typography>
              <Typography color="text.secondary" lineHeight={1.85} whiteSpace="pre-wrap" mt={1}>{message.reply}</Typography>
            </Box>}
            {replyOpen && <Box component="form" mt={3} onSubmit={async (event) => { event.preventDefault(); try { await sendReply({ id: message.id, reply: replyText }).unwrap(); setReplyOpen(false); setReplyText(''); setNotice('Reply saved with the message.'); } catch { setNotice(''); } }}>
              <TextField required fullWidth label="Reply to contact" multiline minRows={4} placeholder="Write a helpful response…" value={replyText} onChange={(event) => setReplyText(event.target.value)} />
              <Stack direction="row" justifyContent="flex-end" spacing={1} mt={1.5}><Button type="button" onClick={() => setReplyOpen(false)} color="inherit">Cancel</Button><Button type="submit" variant="outlined">Save reply</Button></Stack>
            </Box>}
          </CardContent>
        </Card>
      </Grid>
      <Grid size={{ xs: 12, md: 5 }}>
        <Card sx={{ border: '1px solid rgba(23,134,180, 0.12)', boxShadow: '0 8px 32px rgba(2,16,24, 0.35), 0 0 40px rgba(23,134,180, 0.04)' }}>
          <CardContent sx={{ p: 3 }}>
            <Box sx={{ width: 48, height: 48, borderRadius: 3, bgcolor: 'rgba(79,179,218, 0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
              <PersonOutlineRoundedIcon sx={{ color: '#1786B4', fontSize: 24 }} />
            </Box>
            <Typography fontWeight={850}>Contact information</Typography>
            <Stack spacing={2} mt={2.5}>
              {[
                ['Name', message.name, <PersonOutlineRoundedIcon sx={{ fontSize: 15 }} />],
                ['Email', message.email, <MailOutlineRoundedIcon sx={{ fontSize: 15 }} />],
                ['Phone', message.phone, <PhoneOutlinedIcon sx={{ fontSize: 15 }} />],
                ['Received', formattedDate(message.receivedOn), <CalendarTodayOutlinedIcon sx={{ fontSize: 13 }} />]
              ].map(([label, value, icon]) => <Box key={String(label)}><Typography variant="caption" color="text.secondary" fontWeight={800} letterSpacing=".06em">{String(label).toUpperCase()}</Typography><Stack direction="row" alignItems="center" spacing={0.75} mt={0.5}><Box color="text.secondary">{icon}</Box><Typography fontWeight={600}>{value}</Typography></Stack></Box>)}
            </Stack>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
    <Snackbar open={Boolean(notice)} autoHideDuration={2600} onClose={() => setNotice('')} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}><Alert severity="success" variant="filled" onClose={() => setNotice('')}>{notice}</Alert></Snackbar>
  </Stack>;
}