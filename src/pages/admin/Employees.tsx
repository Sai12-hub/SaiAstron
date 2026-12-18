/* ═══════════════════════════════════════════════════════════════
   EMPLOYEES — the staff directory. Same row/card language as the
   jobs and applications screens. A shortlisted candidate can be
   hired straight from their application (prefills this editor).
   ═══════════════════════════════════════════════════════════════ */

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Alert, Avatar, Box, Button, Card, CardContent, Chip, Grid, IconButton, InputAdornment, MenuItem, Skeleton, Stack, TextField, Tooltip, Typography } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ApartmentRoundedIcon from '@mui/icons-material/ApartmentRounded';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { apiErrorMessage, useDeleteEmployeeMutation, useGetApplicationsQuery, useGetEmployeesQuery, useSaveEmployeeMutation, type EmployeeSaveInput } from '../../server/client';
import type { Employee, EmployeeStatus, EmploymentType } from '../../types/api';
import { ExportCsvButton, AddAction, ConfirmDialog, EmptyState, PageHeader, TablePagination, PAGE_SIZE as INITIAL_PAGE_SIZE } from '../../components/admin/AdminUi';

const STATUSES: EmployeeStatus[] = ['Active', 'On leave', 'Exited'];
const TYPES: EmploymentType[] = ['Full-time', 'Part-time', 'Contract', 'Intern'];
const statusColor: Record<EmployeeStatus, string> = { Active: '#0E7A55', 'On leave': '#9A5B00', Exited: '#4A6A80' };
const formattedDate = (date: string) => new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${date}T00:00:00`));
const initialsOf = (name: string) => name.split(' ').filter(Boolean).map((part) => part[0]).join('').slice(0, 2).toUpperCase();

export function EmployeesList() {
  const employeesQuery = useGetEmployeesQuery();
  const employees = employeesQuery.data ?? [];
  const [deleteEmployee] = useDeleteEmployeeMutation();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [department, setDepartment] = useState('All');
  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(INITIAL_PAGE_SIZE);
  const departments = useMemo(() => [...new Set(employees.map((employee) => employee.department))].sort(), [employees]);
  const filtered = useMemo(() => employees.filter((employee) =>
    `${employee.fullName} ${employee.email} ${employee.employeeCode} ${employee.designation}`.toLowerCase().includes(search.toLowerCase())
    && (status === 'All' || employee.status === status)
    && (department === 'All' || employee.department === department)), [employees, search, status, department]);
  const paginated = filtered.slice(page * rowsPerPage, (page + 1) * rowsPerPage);

  if (employeesQuery.isLoading) return <Stack spacing={3} sx={{ pt: 6 }}><Skeleton variant="rectangular" width="100%" height={200} sx={{ borderRadius: 3 }} /><Skeleton variant="rectangular" width="60%" height={200} sx={{ borderRadius: 3 }} /></Stack>;

  const counts = STATUSES.map((item) => ({ label: item, value: employees.filter((employee) => employee.status === item).length, color: statusColor[item] }));

  return <Stack spacing={3}>
    <PageHeader eyebrow="PEOPLE" title="Employees" description="Your team directory — departments, roles, joining dates and status." action={<Stack direction="row" spacing={1.25}><ExportCsvButton rows={filtered} filename="employees" columns={[{ header: 'Code', value: (e) => e.employeeCode }, { header: 'Name', value: (e) => e.fullName }, { header: 'Email', value: (e) => e.email }, { header: 'Department', value: (e) => e.department }, { header: 'Designation', value: (e) => e.designation }, { header: 'Type', value: (e) => e.employmentType }, { header: 'Status', value: (e) => e.status }, { header: 'Location', value: (e) => e.location }, { header: 'Joined on', value: (e) => e.joinedOn }]} /><AddAction label="Add employee" onClick={() => navigate('/employees/add')} /></Stack>} />
    <Grid container spacing={2}>
      {[{ label: 'Total employees', value: employees.length, color: '#1786B4' }, ...counts].map(({ label, value, color }) => <Grid key={label} size={{ xs: 6, md: 3 }}><Card className="adm-stat-card" sx={{ height: '100%', position: 'relative', overflow: 'hidden', '&::before': { content: '""', position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${color}, transparent)` } }}><CardContent sx={{ p: { xs: 2, md: 2.5 } }}><Typography color="text.secondary" variant="body2">{label}</Typography><Typography variant="h4" fontWeight={600} mt={.75} sx={{ color }}>{value}</Typography></CardContent></Card></Grid>)}
    </Grid>
    <Card><CardContent sx={{ p: { xs: 2, sm: 3 } }}>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} justifyContent="space-between">
        <TextField value={search} onChange={(event) => { setSearch(event.target.value); setPage(0); }} placeholder="Search name, email, ID or designation" size="small" sx={{ minWidth: { md: 330 } }} slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchRoundedIcon fontSize="small" /></InputAdornment> } }} />
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
          <TextField select label="Department" value={department} onChange={(event) => { setDepartment(event.target.value); setPage(0); }} size="small" sx={{ minWidth: { md: 180 } }}><MenuItem value="All">All departments</MenuItem>{departments.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}</TextField>
          <TextField select label="Status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(0); }} size="small" sx={{ minWidth: { md: 150 } }}><MenuItem value="All">All statuses</MenuItem>{STATUSES.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}</TextField>
        </Stack>
      </Stack>
    </CardContent></Card>
    {filtered.length === 0
      ? <EmptyState title={employees.length ? 'No employees found' : 'No employees yet'} message={employees.length ? 'Try a different search or filter.' : 'Add your first team member, or hire a shortlisted candidate from Applications.'} action={!employees.length ? <AddAction label="Add employee" onClick={() => navigate('/employees/add')} /> : undefined} />
      : <Box><Stack className="adm-rows" spacing={1.5}>{paginated.map((employee) => {
        const accent = statusColor[employee.status];
        return <Card key={employee.id} className="adm-row" style={{ '--adm-row-accent': accent } as React.CSSProperties} onClick={() => navigate(`/employees/edit/${employee.id}`)} sx={{ cursor: 'pointer', borderLeft: `3px solid ${accent}`, '&:hover': { bgcolor: 'rgba(23,134,180, 0.04)', borderColor: 'rgba(23,134,180, 0.2)', boxShadow: '0 4px 20px rgba(2,16,24, 0.3), 0 0 15px rgba(23,134,180, 0.06)' } }}><CardContent sx={{ py: 2.5, px: 3, '&:last-child': { pb: 2.5 } }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" gap={2}>
            <Stack direction="row" alignItems="center" spacing={2.5} flex={1} minWidth={0}>
              <Avatar sx={{ width: 42, height: 42, bgcolor: `${accent}18`, color: accent, fontSize: 14, fontWeight: 800 }}>{initialsOf(employee.fullName)}</Avatar>
              <Box minWidth={0}>
                <Typography fontWeight={800} fontSize={15} noWrap>{employee.fullName} <Box component="span" sx={{ color: 'text.secondary', fontWeight: 600, fontSize: 12, ml: .5 }}>{employee.employeeCode}</Box></Typography>
                <Typography variant="body2" color="text.secondary" noWrap>{employee.designation} · {employee.email}</Typography>
              </Box>
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} gap={{ xs: 1.5, sm: 3 }} flexShrink={0}>
              <Stack direction="row" alignItems="center" spacing={0.5} color="text.secondary"><ApartmentRoundedIcon sx={{ fontSize: 15 }} /><Typography variant="body2" noWrap>{employee.department}</Typography></Stack>
              {employee.location && <Stack direction="row" alignItems="center" spacing={0.5} color="text.secondary"><LocationOnOutlinedIcon sx={{ fontSize: 15 }} /><Typography variant="body2" noWrap>{employee.location}</Typography></Stack>}
              <Stack direction="row" alignItems="center" spacing={0.5} color="text.secondary"><CalendarTodayOutlinedIcon sx={{ fontSize: 13 }} /><Typography variant="body2" noWrap>{formattedDate(employee.joinedOn)}</Typography></Stack>
              <Chip label={employee.employmentType} size="small" sx={{ bgcolor: 'rgba(79,179,218,.12)', color: '#1786B4', fontWeight: 800, height: 26, fontSize: 12 }} />
              <Chip label={employee.status} size="small" sx={{ bgcolor: `${accent}18`, color: accent, fontWeight: 800, height: 26, fontSize: 12 }} />
              <Stack direction="row" spacing={0.5}>
                <Tooltip title="Edit employee"><IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/employees/edit/${employee.id}`); }} sx={{ color: 'primary.light' }}><EditRoundedIcon fontSize="small" /></IconButton></Tooltip>
                <Tooltip title="Remove employee"><IconButton size="small" onClick={(e) => { e.stopPropagation(); setDeleteTarget(employee); }} sx={{ color: 'error.main' }}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton></Tooltip>
              </Stack>
            </Stack>
          </Stack>
        </CardContent></Card>;
      })}</Stack><TablePagination count={filtered.length} page={page} onPageChange={setPage} rowsPerPage={rowsPerPage} onRowsPerPageChange={(size) => { setRowsPerPage(size); setPage(0); }} /></Box>}
    <ConfirmDialog open={Boolean(deleteTarget)} title="Remove this employee?" description={`“${deleteTarget?.fullName ?? 'This employee'}” will be removed from the directory. To keep their record, set the status to Exited instead.`} onCancel={() => setDeleteTarget(null)} onConfirm={() => { if (deleteTarget) deleteEmployee(deleteTarget.id); setDeleteTarget(null); }} />
  </Stack>;
}

const blank: EmployeeSaveInput = {
  employeeCode: '', fullName: '', email: '', phone: '', department: '', designation: '',
  employmentType: 'Full-time', status: 'Active', location: '', manager: '',
  joinedOn: new Date().toISOString().slice(0, 10), notes: '', applicationId: null,
};

export function EmployeeEditor() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const fromApplication = Number(searchParams.get('fromApplication')) || null;
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const employeesQuery = useGetEmployeesQuery();
  const applicationsQuery = useGetApplicationsQuery(undefined, { skip: !fromApplication });
  const [saveEmployee, { isLoading: saving }] = useSaveEmployeeMutation();
  const [form, setForm] = useState<EmployeeSaveInput>(blank);
  const [hydrated, setHydrated] = useState(false);
  const [error, setError] = useState('');
  const existing = employeesQuery.data?.find((employee) => employee.id === Number(id));
  const sourceApplication = applicationsQuery.data?.find((application) => application.id === fromApplication);

  useEffect(() => {
    if (hydrated) return;
    if (isEditing && existing) {
      const { id: _id, ...rest } = existing;
      setForm(rest);
      setHydrated(true);
    } else if (!isEditing && fromApplication && sourceApplication) {
      setForm({ ...blank, fullName: sourceApplication.candidateName, email: sourceApplication.email, phone: sourceApplication.phone, designation: sourceApplication.jobTitle, applicationId: sourceApplication.id });
      setHydrated(true);
    } else if (!isEditing && !fromApplication) {
      setHydrated(true);
    }
  }, [hydrated, isEditing, existing, fromApplication, sourceApplication]);

  const set = <K extends keyof EmployeeSaveInput>(key: K) => (event: { target: { value: string } }) => { setForm((current) => ({ ...current, [key]: event.target.value })); setError(''); };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      await saveEmployee({ input: form, id: isEditing ? Number(id) : undefined }).unwrap();
      navigate('/employees');
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not save the employee.'));
    }
  };

  if (employeesQuery.isLoading) return null;
  if (isEditing && !existing) return <EmptyState title="Employee not found" message="The record may have been removed." action={<Button variant="contained" onClick={() => navigate('/employees')}>Back to employees</Button>} />;

  return <Stack spacing={3} sx={{ maxWidth: 960, mx: 'auto', width: '100%' }}>
    <Box><Button startIcon={<ArrowBackRoundedIcon />} color="inherit" onClick={() => navigate('/employees')} sx={{ mb: 1 }}>Back to employees</Button>
      <PageHeader eyebrow="PEOPLE" title={isEditing ? `Edit ${existing?.fullName}` : 'Add employee'} description={sourceApplication ? `Hiring ${sourceApplication.candidateName} from their application for ${sourceApplication.jobTitle}.` : 'Employee ID is generated automatically when left blank.'} /></Box>
    <Card sx={{ border: '1px solid rgba(23,134,180, 0.12)' }}><CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
      <Stack component="form" onSubmit={submit} spacing={3}>
        {error && <Alert severity="error">{error}</Alert>}
        <Grid container spacing={2.25}>
          <Grid size={{ xs: 12, sm: 8 }}><TextField label="Full name" value={form.fullName} onChange={set('fullName')} required fullWidth /></Grid>
          <Grid size={{ xs: 12, sm: 4 }}><TextField label="Employee ID" value={form.employeeCode} onChange={set('employeeCode')} fullWidth placeholder="Auto (EMP-0001)" /></Grid>
          <Grid size={{ xs: 12, sm: 6 }}><TextField label="Work email" type="email" value={form.email} onChange={set('email')} required fullWidth /></Grid>
          <Grid size={{ xs: 12, sm: 6 }}><TextField label="Phone" value={form.phone} onChange={set('phone')} fullWidth /></Grid>
          <Grid size={{ xs: 12, sm: 6 }}><TextField label="Department" value={form.department} onChange={set('department')} required fullWidth placeholder="Engineering, Design, Marketing…" /></Grid>
          <Grid size={{ xs: 12, sm: 6 }}><TextField label="Designation" value={form.designation} onChange={set('designation')} required fullWidth /></Grid>
          <Grid size={{ xs: 12, sm: 4 }}><TextField select label="Employment type" value={form.employmentType} onChange={set('employmentType')} fullWidth>{TYPES.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}</TextField></Grid>
          <Grid size={{ xs: 12, sm: 4 }}><TextField select label="Status" value={form.status} onChange={set('status')} fullWidth>{STATUSES.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}</TextField></Grid>
          <Grid size={{ xs: 12, sm: 4 }}><TextField label="Joining date" type="date" value={form.joinedOn} onChange={set('joinedOn')} required fullWidth slotProps={{ inputLabel: { shrink: true } }} /></Grid>
          <Grid size={{ xs: 12, sm: 6 }}><TextField label="Location" value={form.location} onChange={set('location')} fullWidth /></Grid>
          <Grid size={{ xs: 12, sm: 6 }}><TextField label="Reporting manager" value={form.manager} onChange={set('manager')} fullWidth /></Grid>
          <Grid size={12}><TextField label="Notes" value={form.notes} onChange={set('notes')} fullWidth multiline minRows={3} /></Grid>
        </Grid>
        {form.applicationId && <Typography variant="body2" color="text.secondary">Linked to <Box component="span" onClick={() => navigate(`/applications/${form.applicationId}`)} sx={{ color: 'primary.light', fontWeight: 700, cursor: 'pointer', textDecoration: 'underline', textUnderlineOffset: 3 }}>application #{form.applicationId}</Box>.</Typography>}
        <Stack direction="row" spacing={1.5} justifyContent="flex-end">
          <Button color="inherit" onClick={() => navigate('/employees')}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={saving}>{saving ? 'Saving…' : isEditing ? 'Save changes' : 'Add employee'}</Button>
        </Stack>
      </Stack>
    </CardContent></Card>
  </Stack>;
}
