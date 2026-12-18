/* ═══════════════════════════════════════════════════════════════
   AUDIT LOG — every recorded action across the website and the admin
   panel (sign-ins, applications, status changes, edits, hires…).
   ═══════════════════════════════════════════════════════════════ */

import { useMemo, useState } from 'react';
import { Avatar, Box, Card, CardContent, InputAdornment, MenuItem, Skeleton, Stack, TextField, Typography } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { useGetLogQuery } from '../../server/client';
import { EmptyState, PageHeader, TablePagination } from '../../components/admin/AdminUi';

const LIMITS = [100, 250, 500];

export function AuditLog() {
  const [limit, setLimit] = useState(250);
  const logQuery = useGetLogQuery(limit, { pollingInterval: 30_000 });
  const entries = logQuery.data ?? [];
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const filtered = useMemo(() => entries.filter((entry) => `${entry.actor} ${entry.action}`.toLowerCase().includes(search.toLowerCase())), [entries, search]);
  const paginated = filtered.slice(page * rowsPerPage, (page + 1) * rowsPerPage);

  if (logQuery.isLoading) return <Stack spacing={3} sx={{ pt: 6 }}><Skeleton variant="rectangular" width="100%" height={300} sx={{ borderRadius: 3 }} /></Stack>;

  return <Stack spacing={3}>
    <PageHeader eyebrow="ADMINISTRATION" title="Audit log" description="Every action across the website and admin panel, newest first. Refreshes every 30 seconds." />
    <Card><CardContent sx={{ p: { xs: 2, sm: 3 } }}>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} justifyContent="space-between">
        <TextField value={search} onChange={(event) => { setSearch(event.target.value); setPage(0); }} placeholder="Search by person or action" size="small" sx={{ minWidth: { md: 330 } }} slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchRoundedIcon fontSize="small" /></InputAdornment> } }} />
        <TextField select label="Load latest" value={limit} onChange={(event) => { setLimit(Number(event.target.value)); setPage(0); }} size="small" sx={{ minWidth: { md: 150 } }}>{LIMITS.map((item) => <MenuItem key={item} value={item}>{item} entries</MenuItem>)}</TextField>
      </Stack>
    </CardContent></Card>
    {filtered.length === 0 ? <EmptyState title="No activity found" message="Actions appear here as people use the website and the admin panel." /> : <Box>
      <Card><CardContent sx={{ p: { xs: 1.5, sm: 2.5 } }}><Stack className="adm-rows" spacing={0.5}>
        {paginated.map((entry) => <Stack key={entry.id} className="adm-row" direction="row" alignItems="center" gap={1.75} sx={{ px: 1.5, py: 1.1, border: '1px solid transparent', borderRadius: 2 }}>
          <Avatar sx={{ width: 32, height: 32, bgcolor: 'rgba(23,134,180,.14)', color: 'primary.light', fontSize: 12, fontWeight: 800 }}>{entry.actor.slice(0, 1).toUpperCase()}</Avatar>
          <Typography variant="body2" sx={{ minWidth: 0, flex: 1 }}><Box component="strong" sx={{ fontWeight: 750 }}>{entry.actor}</Box> <Box component="span" color="text.secondary">{entry.action.charAt(0).toLowerCase() + entry.action.slice(1)}</Box></Typography>
          <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0 }}>{new Date(entry.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</Typography>
        </Stack>)}
      </Stack></CardContent></Card>
      <TablePagination count={filtered.length} page={page} onPageChange={setPage} rowsPerPage={rowsPerPage} onRowsPerPageChange={(size) => { setRowsPerPage(size); setPage(0); }} />
    </Box>}
  </Stack>;
}
