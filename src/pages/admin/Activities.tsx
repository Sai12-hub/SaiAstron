import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { Avatar, Box, Button, Card, CardContent, Chip, IconButton, InputAdornment, MenuItem, Skeleton, Stack, TextField, Tooltip, Typography } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import EventOutlinedIcon from '@mui/icons-material/EventOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import { useNavigate, useParams } from 'react-router-dom';
import { useGetActivitiesQuery, useGetActivityCategoriesQuery, useSaveActivityMutation, useDeleteActivityMutation, apiErrorMessage } from '../../server/client';
import { type Activity, type ActivityStatus, type ActivityCategory } from '../../types/api';
import { AddAction, ConfirmDialog, EmptyState, PageHeader, StatusBadge, TablePagination, PAGE_SIZE as INITIAL_PAGE_SIZE } from '../../components/admin/AdminUi';

const activityStatuses: ActivityStatus[] = ['Upcoming', 'Draft', 'Completed'];
const formattedDate = (date: string) => { const d = date.includes('T') ? new Date(date) : new Date(`${date}T00:00:00`); return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(d); };

export function ActivitiesList() {
  const activitiesQuery = useGetActivitiesQuery();
  const activities = activitiesQuery.data ?? [];
  const loaded = !activitiesQuery.isLoading;
  const [deleteActivityMutation] = useDeleteActivityMutation();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [deleteTarget, setDeleteTarget] = useState<Activity | null>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(INITIAL_PAGE_SIZE);
  const filtered = useMemo(() => activities.filter((activity) => `${activity.title} ${activity.location}`.toLowerCase().includes(search.toLowerCase()) && (status === 'All' || activity.status === status)), [activities, search, status]);
  const paginated = filtered.slice(page * rowsPerPage, (page + 1) * rowsPerPage);
  if (!loaded) return <Stack spacing={3} sx={{ pt: 6 }}><Skeleton variant="rectangular" width="100%" height={200} sx={{ borderRadius: 3 }} /><Skeleton variant="rectangular" width="60%" height={200} sx={{ borderRadius: 3 }} /><Skeleton variant="rectangular" width="40%" height={200} sx={{ borderRadius: 3 }} /></Stack>;
  return <Stack spacing={3}>
    <PageHeader eyebrow="ACTIVITIES" title="Activities management" description="Manage the events and community moments on the public site." action={<AddAction label="Add activity" onClick={() => navigate('/activities/add')} />} />
    <Card><CardContent sx={{ p: { xs: 2, sm: 3 } }}><Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} justifyContent="space-between"><TextField value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search activities or locations" size="small" sx={{ minWidth: { md: 330 } }} slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchRoundedIcon fontSize="small" /></InputAdornment> } }} /><TextField select label="Status" value={status} onChange={(event) => setStatus(event.target.value)} size="small" sx={{ minWidth: { md: 155 } }}><MenuItem value="All">All statuses</MenuItem>{activityStatuses.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}</TextField></Stack></CardContent></Card>
    {filtered.length === 0 ? <EmptyState title="No activities found" message={activities.length ? 'Try a different search or status filter.' : 'Create your first activity to share it with your audience.'} action={!activities.length ? <AddAction label="Add activity" onClick={() => navigate('/activities/add')} /> : undefined} /> : <Box><Stack className="adm-rows" spacing={1.5}>{paginated.map((activity) => { const statusColors: Record<string, string> = { Upcoming: '#1786B4', Draft: '#4A6A80', Completed: '#0E7A55' }; const accentColor = statusColors[activity.status] ?? '#4A6A80'; return <Card key={activity.id} className="adm-row" style={{ "--adm-row-accent": accentColor } as React.CSSProperties} sx={{ cursor: 'pointer', position: 'relative', overflow: 'hidden', borderLeft: `3px solid ${accentColor}`, '&:hover': { bgcolor: 'rgba(23,134,180, 0.04)', borderColor: 'rgba(23,134,180, 0.2)', boxShadow: '0 4px 20px rgba(2,16,24, 0.3), 0 0 15px rgba(23,134,180, 0.06)' } }}><CardContent sx={{ py: 2.5, px: 3, '&:last-child': { pb: 2.5 } }}><Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" gap={2}><Stack direction="row" alignItems="center" spacing={2.5} flex={1} minWidth={0}><Avatar sx={{ width: 42, height: 42, borderRadius: 2.5, bgcolor: `${accentColor}14`, color: accentColor, fontSize: 18, fontWeight: 800 }}>{activity.title[0]}</Avatar><Box minWidth={0}><Typography fontWeight={800} fontSize={15} noWrap>{activity.title}</Typography><Typography variant="body2" color="text.secondary" mt={0.5} noWrap maxWidth={320}>{activity.description}</Typography></Box></Stack><Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} gap={{ xs: 1.5, sm: 3 }} flexShrink={0}><Stack direction="row" alignItems="center" spacing={0.5} color="text.secondary"><EventOutlinedIcon sx={{ fontSize: 15 }} /><Typography variant="body2" noWrap>{formattedDate(activity.date)}</Typography></Stack><Stack direction="row" alignItems="center" spacing={0.5} color="text.secondary"><LocationOnOutlinedIcon sx={{ fontSize: 15 }} /><Typography variant="body2" noWrap>{activity.location}</Typography></Stack><Chip label={activity.status} size="small" sx={{ bgcolor: `${accentColor}18`, color: accentColor, fontWeight: 800, height: 26, fontSize: 12 }} /><Stack direction="row" spacing={0.5}><Tooltip title="Edit activity"><IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/activities/edit/${activity.id}`); }} sx={{ color: 'primary.light' }}><EditRoundedIcon fontSize="small" /></IconButton></Tooltip><Tooltip title="Delete activity"><IconButton size="small" onClick={(e) => { e.stopPropagation(); setDeleteTarget(activity); }} sx={{ color: 'error.main' }}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton></Tooltip></Stack></Stack></Stack></CardContent></Card>; })}</Stack>{filtered.length > 0 && <TablePagination count={filtered.length} page={page} onPageChange={setPage} rowsPerPage={rowsPerPage} onRowsPerPageChange={(size) => { setRowsPerPage(size); setPage(0); }} />}</Box>}
    <ConfirmDialog open={Boolean(deleteTarget)} title="Delete this activity?" description={`â€œ${deleteTarget?.title ?? 'This activity'}â€ will be removed from the public site.`} onCancel={() => setDeleteTarget(null)} onConfirm={() => { if (deleteTarget) { deleteActivityMutation(deleteTarget.id); } setDeleteTarget(null); }} />
  </Stack>;
}

export function ActivityEditor() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const activitiesQuery = useGetActivitiesQuery();
  const activities = activitiesQuery.data ?? [];
  const activity = activities.find((item) => item.id === Number(id));
  const navigate = useNavigate();
  if (isEditing && !activitiesQuery.isLoading && !activity) return <EmptyState title="Activity not found" message="The activity may have been deleted or the link is no longer valid." action={<Button variant="outlined" onClick={() => navigate('/activities')}>Back to activities</Button>} />;
  return <ActivityForm key={activity?.id ?? 'new'} activity={isEditing ? activity : undefined} />;
}

function ActivityForm({ activity }: { activity?: Activity }) {
  /* Categories are admin-managed database rows, not a hardcoded list — the
     dropdown renders whatever GET /api/activity-categories returns. */
  const categoriesQuery = useGetActivityCategoriesQuery();
  const activityCategories = (categoriesQuery.data ?? []).map((item) => item.name);
  const [category, setCategory] = useState(activity?.category ?? '');
  const selectedCategory = category || activityCategories[0] || '';
  const [saveActivity] = useSaveActivityMutation();
  const navigate = useNavigate();
  const [image, setImage] = useState<string | undefined>(activity?.imageName?.startsWith('data:') ? activity.imageName : undefined);
  const onImagePicked = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 800 * 1024) { window.alert('Please choose an image under 800 KB so it can be stored with the activity.'); event.target.value = ''; return; }
    const reader = new FileReader();
    reader.onload = () => setImage(String(reader.result));
    reader.readAsDataURL(file);
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const imageName = image ?? activity?.imageName ?? 'activity-image.jpg';
    const input = { title: String(data.get('title')), description: String(data.get('description')), date: String(data.get('date')), location: String(data.get('location')), imageName, status: String(data.get('status')) as ActivityStatus, category: selectedCategory };
    try {
      await saveActivity({ input, id: activity?.id }).unwrap();
      navigate('/activities');
    } catch (error) {
      window.alert(apiErrorMessage(error, 'Could not save the activity.'));
    }
  };
  return <Stack spacing={3} alignItems="center" sx={{ maxWidth: 760, mx: 'auto', width: '100%' }}>
    <Box sx={{ width: '100%' }}><Button startIcon={<ArrowBackRoundedIcon />} color="inherit" onClick={() => navigate('/activities')} sx={{ mb: 1 }}>Back to activities</Button><PageHeader eyebrow="ACTIVITIES" title={activity ? 'Edit activity' : 'Add an activity'} description="Everything you add here is shown on the public activities page — category, image, date and description." /></Box>
    <Card component="form" onSubmit={submit} sx={{ width: '100%', border: '1px solid rgba(23,134,180, 0.12)', boxShadow: '0 8px 32px rgba(2,16,24, 0.35), 0 0 40px rgba(23,134,180, 0.04)' }}><CardContent sx={{ p: { xs: 2.5, sm: 4 } }}><Stack spacing={3.5}>
      <Box><Typography fontWeight={850} fontSize={18}>Activity details</Typography><Box sx={{ height: 2, width: 48, bgcolor: 'primary.light', borderRadius: 1, mt: 1 }} /></Box>
      <TextField name="title" label="Title" defaultValue={activity?.title} required fullWidth />
      <TextField name="description" label="Description" defaultValue={activity?.description} required multiline minRows={4} fullWidth helperText="A concise summary for visitors deciding whether to attend." />
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField name="date" label="Date" type="date" defaultValue={activity?.date ?? ''} required fullWidth slotProps={{ inputLabel: { shrink: true } }} />
        <TextField name="location" label="Location" defaultValue={activity?.location} required fullWidth />
      </Stack>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField select label="Category" value={selectedCategory} onChange={(event) => setCategory(event.target.value)} fullWidth helperText="Determines which public section the activity appears in.">
          {activityCategories.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
        </TextField>
        <TextField name="status" select label="Status" defaultValue={activity?.status ?? 'Draft'} fullWidth>
          {activityStatuses.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
        </TextField>
      </Stack>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
        <Button variant="outlined" component="label" startIcon={<ImageOutlinedIcon />}>Choose image<input type="file" accept="image/*" hidden onChange={onImagePicked} /></Button>
        {image ? (
          <>
            <Box component="img" src={image} alt="Activity preview" sx={{ width: 160, height: 90, objectFit: 'cover', borderRadius: 2, border: '1px solid rgba(79,179,218,.3)' }} />
            <Button type="button" color="inherit" size="small" onClick={() => setImage(undefined)}>Remove</Button>
          </>
        ) : <Typography variant="caption" color="text.secondary">{activity?.imageName && !activity.imageName.startsWith('data:') ? `Current image: ${activity.imageName}` : 'Choose an image for the activity card — it is shown on the public activities page. Under 800 KB.'}</Typography>}
      </Stack>
      <Box sx={{ borderTop: '1px solid rgba(23,134,180, 0.08)', pt: 3, mt: 1 }}><Stack direction="row" spacing={1.5} justifyContent="flex-end"><Button type="button" color="inherit" onClick={() => navigate('/activities')}>Cancel</Button><Button type="submit" variant="outlined">{activity ? 'Save changes' : 'Create activity'}</Button></Stack></Box>
    </Stack></CardContent></Card>
  </Stack>;
}
