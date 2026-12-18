import type { ReactNode } from 'react';
import { Box, Button, ButtonBase, Chip, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Paper, Stack, Typography } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';

export function PageHeader({ title, description, action, eyebrow }: { title: string; description: string; action?: ReactNode; eyebrow?: string }) {
  return <Stack className="adm-page" direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={2.5}>
    <Box>
      {eyebrow && <Typography variant="overline" color="primary" fontWeight={800} letterSpacing=".12em">{eyebrow}</Typography>}
      <Typography variant="h4" fontWeight={850} letterSpacing="-.035em">{title}</Typography>
      <Typography color="text.secondary" mt={.65}>{description}</Typography>
    </Box>
    {action}
  </Stack>;
}

export function AddAction({ label, onClick }: { label: string; onClick: () => void }) {
  return <Button className="adm-btn-sheen" variant="outlined" startIcon={<AddRoundedIcon />} onClick={onClick}>{label}</Button>;
}

const statusColors: Record<string, { color: string; backgroundColor: string }> = {
  Published: { color: '#0E7A55', backgroundColor: 'rgba(14,122,85,.1)' },
  Draft: { color: '#3A5A70', backgroundColor: 'rgba(58,90,112,.1)' },
  New: { color: '#0F5E83', backgroundColor: 'rgba(23,134,180,.12)' },
  Review: { color: '#8A5100', backgroundColor: 'rgba(245,158,11,.14)' },
  Shortlisted: { color: '#0E7A55', backgroundColor: 'rgba(14,122,85,.1)' },
  Rejected: { color: '#B42318', backgroundColor: 'rgba(192,57,43,.1)' },
  Unread: { color: '#0F5E83', backgroundColor: 'rgba(23,134,180,.12)' },
  Read: { color: '#3A5A70', backgroundColor: 'rgba(58,90,112,.1)' },
  Upcoming: { color: '#0F5E83', backgroundColor: 'rgba(23,134,180,.12)' },
  Completed: { color: '#3A5A70', backgroundColor: 'rgba(58,90,112,.1)' }
};

export function StatusBadge({ status }: { status: string }) {
  const style = statusColors[status] ?? statusColors.Draft;
  return <Chip className="adm-chip" label={status} size="small" sx={{ ...style, fontWeight: 800, height: 26, '& .MuiChip-label': { px: 1.15 } }} />;
}

export function EmptyState({ title, message, action }: { title: string; message: string; action?: ReactNode }) {
  return <Paper variant="outlined" className="adm-empty" sx={{ textAlign: 'center', borderStyle: 'dashed', borderColor: 'rgba(23,134,180, 0.15)', p: { xs: 4, sm: 7 }, boxShadow: 'none' }}>
    <Typography fontWeight={800} variant="h6">{title}</Typography>
    <Typography color="text.secondary" mt={1} maxWidth={390} mx="auto">{message}</Typography>
    {action && <Box mt={2.5}>{action}</Box>}
  </Paper>;
}

export function ConfirmDialog({ open, title, description, onCancel, onConfirm }: { open: boolean; title: string; description: string; onCancel: () => void; onConfirm: () => void }) {
  return <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth className="adm-dialog">
    <DialogTitle fontWeight={850}>{title}</DialogTitle>
    <DialogContent><DialogContentText>{description}</DialogContentText></DialogContent>
    <DialogActions sx={{ px: 3, pb: 2.5 }}><Button onClick={onCancel} color="inherit">Cancel</Button><Button onClick={onConfirm} color="error" variant="contained">Delete</Button></DialogActions>
  </Dialog>;
}

const DEFAULT_PAGE_SIZE = 8;
const PAGE_SIZE_OPTIONS = [8, 20, 50, 100];

export function TablePagination({ count, page, onPageChange, rowsPerPage = DEFAULT_PAGE_SIZE, onRowsPerPageChange }: { count: number; page: number; onPageChange: (page: number) => void; rowsPerPage?: number; onRowsPerPageChange?: (size: number) => void }) {
  const totalPages = Math.max(1, Math.ceil(count / rowsPerPage));
  const from = count === 0 ? 0 : page * rowsPerPage + 1;
  const to = Math.min((page + 1) * rowsPerPage, count);
  const pages: number[] = [];
  for (let i = 0; i < totalPages; i++) pages.push(i);
  const visiblePages = pages.filter((p) => p === 0 || p === totalPages - 1 || Math.abs(p - page) <= 2);
  const getPageButtons = () => {
    const result: (number | 'ellipsis-start' | 'ellipsis-end')[] = [];
    visiblePages.forEach((p, idx) => {
      if (idx > 0 && p - (visiblePages[idx - 1] as number) > 1) result.push(p - (visiblePages[idx - 1] as number) === 2 ? p - 1 : 'ellipsis-start');
      result.push(p);
    });
    return result;
  };
  const btnBase = { width: 32, height: 32, borderRadius: 2 };
  return <Stack sx={{ mt: 2, px: 0.5 }}>
    {/* Progress bar */}
    <Box sx={{ height: 3, borderRadius: 2, bgcolor: 'rgba(23,134,180,.08)', mb: 2, overflow: 'hidden' }}><Box sx={{ height: '100%', width: count > 0 ? `${(to / count) * 100}%` : '0%', bgcolor: 'primary.light', borderRadius: 2, transition: 'width .3s ease' }} /></Box>
    <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1.5}>
      {/* Left: info summary */}
      <Stack direction="row" alignItems="center" spacing={2} flexWrap="wrap">
        <Typography variant="body2" color="text.secondary">Showing <b style={{ color: '#1786B4' }}>{from}</b>–<b style={{ color: '#1786B4' }}>{to}</b> of <b style={{ color: '#1786B4' }}>{count}</b> items</Typography>
        <Typography variant="caption" color="text.secondary" sx={{ bgcolor: 'rgba(23,134,180,.06)', px: 1, py: 0.25, borderRadius: 1 }}>Page <b style={{ color: '#071D36' }}>{page + 1}</b> of <b style={{ color: '#071D36' }}>{totalPages}</b></Typography>
        {onRowsPerPageChange && <Stack direction="row" alignItems="center" spacing={0.75}>
          <Typography variant="caption" color="text.secondary">Rows:</Typography>
          <select value={rowsPerPage} onChange={(e) => { onRowsPerPageChange(Number(e.target.value)); onPageChange(0); }} style={{ background: 'rgba(23,134,180,.06)', color: '#071D36', border: '1px solid rgba(23,134,180,.15)', borderRadius: 6, padding: '2px 6px', fontSize: 12, cursor: 'pointer', outline: 'none' }}>
            {PAGE_SIZE_OPTIONS.map((opt) => <option key={opt} value={opt} style={{ background: '#fff', color: '#071D36' }}>{opt}</option>)}
          </select>
        </Stack>}
      </Stack>
      {/* Center: page buttons */}
      <Stack direction="row" alignItems="center" spacing={0.5}>
        <ButtonBase disabled={page === 0} onClick={() => onPageChange(0)} sx={{ ...btnBase, color: page === 0 ? 'action.disabled' : 'text.secondary', '&.Mui-disabled': { color: 'action.disabled' }, '&:hover': { bgcolor: 'rgba(23,134,180,.08)' } }} title="First page"><Typography variant="caption" fontWeight={800}>«</Typography></ButtonBase>
        <ButtonBase disabled={page === 0} onClick={() => onPageChange(page - 1)} sx={{ ...btnBase, color: page === 0 ? 'action.disabled' : 'text.secondary', '&.Mui-disabled': { color: 'action.disabled' }, '&:hover': { bgcolor: 'rgba(23,134,180,.08)' } }}><ChevronLeftRoundedIcon /></ButtonBase>
        {getPageButtons().map((item, i) => typeof item === 'string' ? <Typography key={item} variant="body2" color="text.secondary">…</Typography> : <ButtonBase key={item} onClick={() => onPageChange(item)} sx={{ ...btnBase, fontWeight: page === item ? 800 : 600, fontSize: 13, color: page === item ? 'primary.main' : 'text.secondary', bgcolor: page === item ? 'rgba(23,134,180,.1)' : 'transparent', '&:hover': { bgcolor: page === item ? 'rgba(23,134,180,.15)' : 'rgba(23,134,180,.06)' } }}>{item + 1}</ButtonBase>)}
        <ButtonBase disabled={page >= totalPages - 1} onClick={() => onPageChange(page + 1)} sx={{ ...btnBase, color: page >= totalPages - 1 ? 'action.disabled' : 'text.secondary', '&.Mui-disabled': { color: 'action.disabled' }, '&:hover': { bgcolor: 'rgba(23,134,180,.08)' } }}><ChevronRightRoundedIcon /></ButtonBase>
        <ButtonBase disabled={page >= totalPages - 1} onClick={() => onPageChange(totalPages - 1)} sx={{ ...btnBase, color: page >= totalPages - 1 ? 'action.disabled' : 'text.secondary', '&.Mui-disabled': { color: 'action.disabled' }, '&:hover': { bgcolor: 'rgba(23,134,180,.08)' } }} title="Last page"><Typography variant="caption" fontWeight={800}>»</Typography></ButtonBase>
      </Stack>
      {/* Right: quick jump hint */}
      <Typography variant="caption" color="text.secondary" sx={{ opacity: 0.6 }}>{count} total records</Typography>
    </Stack>
  </Stack>;
}

export const PAGE_SIZE = DEFAULT_PAGE_SIZE;
export { DEFAULT_PAGE_SIZE as INITIAL_PAGE_SIZE };

/* CSV export of whatever list the admin is currently looking at (after filters). */
export function ExportCsvButton<T>({ rows, columns, filename }: { rows: T[]; columns: { header: string; value: (row: T) => unknown }[]; filename: string }) {
  const download = () => {
    const cell = (v: unknown) => {
      const text = v === null || v === undefined ? '' : Array.isArray(v) ? v.join('; ') : String(v);
      const safe = /^[=+\-@]/.test(text) ? `'${text}` : text; // neutralise spreadsheet formulas
      return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
    };
    const csv = [columns.map((c) => cell(c.header)).join(','), ...rows.map((r) => columns.map((c) => cell(c.value(r))).join(','))].join('\r\n');
    const url = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = `${filename}-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return <Button variant="outlined" startIcon={<FileDownloadOutlinedIcon />} onClick={download} disabled={rows.length === 0}>Export CSV</Button>;
}
