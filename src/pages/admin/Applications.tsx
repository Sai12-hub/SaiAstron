import { useMemo, useState } from 'react';
import { Alert, Avatar, Box, Button, Card, CardContent, Chip, Divider, Grid, InputAdornment, MenuItem, Paper, Skeleton, Snackbar, Stack, TextField, Typography } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import WorkOutlineRoundedIcon from '@mui/icons-material/WorkOutlineRounded';
import { useNavigate, useParams } from 'react-router-dom';
import { useGetApplicationsQuery, useUpdateApplicationStatusMutation, useDeleteApplicationMutation } from '../../server/client';
import { type ApplicationStatus } from '../../types/api';
import { ExportCsvButton, EmptyState, PageHeader, StatusBadge, TablePagination, PAGE_SIZE as INITIAL_PAGE_SIZE } from '../../components/admin/AdminUi';

const statuses: ApplicationStatus[] = ['New', 'Review', 'Shortlisted', 'Rejected'];
const formattedDate = (date: string) => { const d = date.includes('T') ? new Date(date) : new Date(`${date}T00:00:00`); return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(d); };

export function ApplicationsList() {
  const applicationsQuery = useGetApplicationsQuery();
  const applications = applicationsQuery.data ?? [];
  const loaded = !applicationsQuery.isLoading;
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(INITIAL_PAGE_SIZE);
  const filtered = useMemo(() => applications.filter((application) => `${application.candidateName} ${application.email} ${application.jobTitle}`.toLowerCase().includes(search.toLowerCase()) && (status === 'All' || application.status === status)), [applications, search, status]);
  const paginated = filtered.slice(page * rowsPerPage, (page + 1) * rowsPerPage);
  if (!loaded) return <Stack spacing={3} sx={{ pt: 6 }}><Skeleton variant="rectangular" width="100%" height={200} sx={{ borderRadius: 3 }} /><Skeleton variant="rectangular" width="60%" height={200} sx={{ borderRadius: 3 }} /><Skeleton variant="rectangular" width="40%" height={200} sx={{ borderRadius: 3 }} /></Stack>;
  return <Stack spacing={3}>
    <PageHeader eyebrow="CAREERS" title="Career applications" description="Review candidates and keep every application moving." action={<ExportCsvButton rows={filtered} filename="applications" columns={[{ header: 'Candidate', value: (a) => a.candidateName }, { header: 'Email', value: (a) => a.email }, { header: 'Phone', value: (a) => a.phone }, { header: 'Role', value: (a) => a.jobTitle }, { header: 'Status', value: (a) => a.status }, { header: 'Applied on', value: (a) => a.appliedOn }, { header: 'City', value: (a) => a.city }, { header: 'ATS score', value: (a) => a.atsScore }]} />} />
    <Card><CardContent sx={{ p: { xs: 2, sm: 3 } }}><Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} justifyContent="space-between"><TextField value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search candidates or roles" size="small" sx={{ minWidth: { md: 330 } }} slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchRoundedIcon fontSize="small" /></InputAdornment> } }} /><TextField select label="Status" value={status} onChange={(event) => setStatus(event.target.value)} size="small" sx={{ minWidth: { md: 165 } }}><MenuItem value="All">All statuses</MenuItem>{statuses.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}</TextField></Stack></CardContent></Card>
    {filtered.length === 0 ? <EmptyState title="No applications found" message="Try a different search or status filter." /> : <Box><Stack className="adm-rows" spacing={1.5}>{paginated.map((application) => { const initials = application.candidateName.split(' ').map((p) => p[0]).join(''); const statusColors: Record<string, string> = { New: '#1786B4', Review: '#9A5B00', Shortlisted: '#0E7A55', Rejected: '#C0392B' }; const accentColor = statusColors[application.status] ?? '#4A6A80'; return <Card key={application.id} className="adm-row" style={{ '--adm-row-accent': accentColor } as React.CSSProperties} onClick={() => navigate(`/applications/${application.id}`)} sx={{ cursor: 'pointer', position: 'relative', overflow: 'hidden', borderLeft: `3px solid ${accentColor}`, '&:hover': { bgcolor: 'rgba(23,134,180, 0.04)', borderColor: 'rgba(23,134,180, 0.2)', boxShadow: '0 4px 20px rgba(2,16,24, 0.3), 0 0 15px rgba(23,134,180, 0.06)' } }}><CardContent sx={{ py: 2.5, px: 3, '&:last-child': { pb: 2.5 } }}><Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" gap={2}><Stack direction="row" alignItems="center" spacing={2.5} flex={1} minWidth={0}><Avatar sx={{ width: 42, height: 42, bgcolor: `${accentColor}18`, color: accentColor, fontSize: 14, fontWeight: 800 }}>{initials}</Avatar><Box minWidth={0}><Typography fontWeight={800} fontSize={15} noWrap>{application.candidateName}</Typography><Stack direction="row" alignItems="center" spacing={0.5} mt={0.5} color="text.secondary"><PersonOutlineRoundedIcon sx={{ fontSize: 13 }} /><Typography variant="body2" noWrap>{application.email}</Typography></Stack></Box></Stack><Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} gap={{ xs: 1.5, sm: 3 }} flexShrink={0}><Stack direction="row" alignItems="center" spacing={0.5} color="text.secondary"><WorkOutlineRoundedIcon sx={{ fontSize: 15 }} /><Typography variant="body2" noWrap>{application.jobTitle}</Typography></Stack><Stack direction="row" alignItems="center" spacing={0.5} color="text.secondary"><CalendarTodayOutlinedIcon sx={{ fontSize: 13 }} /><Typography variant="body2" noWrap>{formattedDate(application.appliedOn)}</Typography></Stack><Chip label={application.status} size="small" sx={{ bgcolor: `${accentColor}18`, color: accentColor, fontWeight: 800, height: 26, fontSize: 12 }} /><Button size="small" sx={{ color: 'primary.light', fontWeight: 700, textTransform: 'none', minWidth: 0 }}>View</Button></Stack></Stack></CardContent></Card>; })}</Stack>{filtered.length > 0 && <TablePagination count={filtered.length} page={page} onPageChange={setPage} rowsPerPage={rowsPerPage} onRowsPerPageChange={(size) => { setRowsPerPage(size); setPage(0); }} />}</Box>}
  </Stack>;
}

export function ApplicationDetails() {
  const { id } = useParams();
  const applicationsQuery = useGetApplicationsQuery();
  const application = applicationsQuery.data?.find((item) => item.id === Number(id));
  const [updateStatusMutation] = useUpdateApplicationStatusMutation();
  const navigate = useNavigate();
  const [notice, setNotice] = useState('');
  if (applicationsQuery.isLoading) return null;
  if (!application) return <EmptyState title="Application not found" message="The application may have been withdrawn or the link is no longer valid." action={<Button variant="contained" onClick={() => navigate('/applications')}>Back to applications</Button>} />;
  const updateStatus = (status: ApplicationStatus) => { updateStatusMutation({ id: application.id, status }); setNotice(`Candidate marked as ${status.toLowerCase()}.`); };
  const handleDownload = () => {
    const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
    const lines = [
      application.candidateName,
      `Email: ${application.email}`,
      `Phone: ${application.phone}`,
      '',
      `Role: ${application.jobTitle}`,
      `Date: ${formattedDate(application.appliedOn)}`,
      `Status: ${application.status}`,
      '',
      '---',
      '',
      application.note,
    ];
    const streamLines = ['BT', '/F1 11 Tf', '40 770 Td'];
    lines.forEach((line, i) => {
      streamLines.push(`(${esc(line)}) Tj`);
      streamLines.push('0 -18 Td');
    });
    streamLines.push('ET');
    const stream = streamLines.join('\n');
    const objects: string[] = [];
    objects.push('1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj');
    objects.push('2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj');
    objects.push('3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj');
    objects.push(`4 0 obj<</Length ${stream.length}>>\nstream\n${stream}\nendstream\nendobj`);
    objects.push('5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj');
    const header = '%PDF-1.4\n';
    let body = '';
    const offsets: number[] = [];
    let pos = header.length;
    objects.forEach((obj) => { offsets.push(pos); body += obj + '\n'; pos += obj.length + 1; });
    const xrefStart = pos;
    let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    offsets.forEach((o) => { xref += String(o).padStart(10, '0') + ' 00000 n \n'; });
    const trailer = `trailer<</Size ${objects.length + 1}/Root 1 0 R>>\nstartxref\n${xrefStart}\n%%EOF`;
    const pdf = header + body + xref + trailer;
    const blob = new Blob([pdf], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = application.resumeFile;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    setNotice('Resume downloaded successfully.');
  };
  const initials = application.candidateName.split(' ').map((p) => p[0]).join('');
  const statusColors: Record<string, string> = { New: '#1786B4', Review: '#9A5B00', Shortlisted: '#0E7A55', Rejected: '#C0392B' };
  const accentColor = statusColors[application.status] ?? '#4A6A80';
  return <Stack spacing={3} alignItems="center" sx={{ maxWidth: 960, mx: 'auto', width: '100%' }}>
    <Box sx={{ width: '100%' }}><Button startIcon={<ArrowBackRoundedIcon />} color="inherit" onClick={() => navigate('/applications')} sx={{ mb: 1 }}>Back to applications</Button><PageHeader eyebrow="APPLICATION" title={application.candidateName} description={`Applied for ${application.jobTitle} on ${formattedDate(application.appliedOn)}.`} action={<StatusBadge status={application.status} />} /></Box>
    <Grid container spacing={3} sx={{ width: '100%' }}><Grid size={{ xs: 12, md: 7 }}><Card sx={{ border: '1px solid rgba(23,134,180, 0.12)', boxShadow: '0 8px 32px rgba(2,16,24, 0.35), 0 0 40px rgba(23,134,180, 0.04)' }}><CardContent sx={{ p: { xs: 2.5, sm: 4 } }}><Stack direction="row" alignItems="center" spacing={2} mb={3}><Avatar sx={{ width: 48, height: 48, bgcolor: `${accentColor}18`, color: accentColor, fontSize: 16, fontWeight: 800 }}>{initials}</Avatar><Box><Typography fontWeight={850} fontSize={18}>{application.candidateName}</Typography><Typography variant="body2" color="text.secondary">{application.email}</Typography></Box></Stack><Divider sx={{ mb: 3 }} /><Stack spacing={3}><Box><Typography variant="caption" color="text.secondary" fontWeight={800} letterSpacing=".08em">ROLE APPLIED FOR</Typography><Typography fontWeight={750} mt={0.5}>{application.jobTitle}</Typography></Box><Box><Typography variant="caption" color="text.secondary" fontWeight={800} letterSpacing=".08em">PHONE</Typography><Typography mt={0.5}>{application.phone}</Typography></Box><Box><Typography variant="caption" color="text.secondary" fontWeight={800} letterSpacing=".08em">APPLICATION DATE</Typography><Typography mt={0.5}>{formattedDate(application.appliedOn)}</Typography></Box><Box><Typography variant="caption" color="text.secondary" fontWeight={800} letterSpacing=".08em">CANDIDATE NOTE</Typography><Typography color="text.secondary" lineHeight={1.75} mt={0.5}>{application.note}</Typography></Box><Box><Typography variant="caption" color="text.secondary" fontWeight={800} letterSpacing=".08em">RESUME</Typography><Paper variant="outlined" sx={{ mt: 1, p: 1.75, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, boxShadow: 'none', borderColor: 'rgba(23,134,180, 0.12)', bgcolor: 'rgba(23,134,180, 0.03)' }}><Stack direction="row" alignItems="center" spacing={1.25}><Box sx={{ width: 36, height: 36, borderRadius: 2, bgcolor: 'rgba(23,134,180, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><DownloadRoundedIcon sx={{ fontSize: 18, color: 'primary.light' }} /></Box><Box><Typography variant="body2" fontWeight={750}>{application.resumeFile}</Typography><Typography variant="caption" color="text.secondary">PDF document</Typography></Box></Stack><Button variant="outlined" size="small" startIcon={<DownloadRoundedIcon />} onClick={handleDownload}>Download</Button></Paper></Box></Stack></CardContent></Card></Grid><Grid size={{ xs: 12, md: 5 }}><Stack spacing={3}><Card sx={{ border: '1px solid rgba(23,134,180, 0.12)', boxShadow: '0 8px 32px rgba(2,16,24, 0.35), 0 0 40px rgba(23,134,180, 0.04)' }}><CardContent sx={{ p: 3 }}><Typography fontWeight={850}>Update decision</Typography><Typography color="text.secondary" variant="body2" mt={.75}>Decisions are saved to the database and reflected across the site.</Typography><Stack spacing={1.25} mt={2.25}><Button variant="contained" color="success" fullWidth onClick={() => updateStatus('Shortlisted')}>Shortlist candidate</Button><Button variant="outlined" fullWidth onClick={() => updateStatus('Review')}>Move to review</Button><Button color="error" fullWidth onClick={() => updateStatus('Rejected')}>Reject application</Button>{application.status === 'Shortlisted' && <Button variant="outlined" color="secondary" fullWidth onClick={() => navigate(`/employees/add?fromApplication=${application.id}`)}>Hire as employee</Button>}</Stack></CardContent></Card><Card sx={{ border: '1px solid rgba(23,134,180, 0.12)', boxShadow: '0 8px 32px rgba(2,16,24, 0.35), 0 0 40px rgba(23,134,180, 0.04)' }}><CardContent sx={{ p: 3 }}><Box sx={{ width: 48, height: 48, borderRadius: 3, bgcolor: `${accentColor}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}><PersonOutlineRoundedIcon sx={{ color: accentColor, fontSize: 24 }} /></Box><Typography fontWeight={850}>Candidate summary</Typography><Stack spacing={1.75} mt={2}>{[['Email', application.email], ['Phone', application.phone], ['Submitted', formattedDate(application.appliedOn)], ['Status', application.status]].map(([label, value]) => <Box key={label}><Typography variant="caption" color="text.secondary" fontWeight={800} letterSpacing=".06em">{label.toUpperCase()}</Typography><Typography fontWeight={600} mt={0.25}>{value}</Typography></Box>)}</Stack></CardContent></Card></Stack></Grid></Grid>
    <Snackbar open={Boolean(notice)} autoHideDuration={2600} onClose={() => setNotice('')} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}><Alert severity="success" variant="filled" onClose={() => setNotice('')}>{notice}</Alert></Snackbar>
  </Stack>;
}