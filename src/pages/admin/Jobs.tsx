import { useMemo, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { Box, Button, Card, CardContent, Chip, IconButton, InputAdornment, MenuItem, Skeleton, Stack, TextField, Tooltip, Typography } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import WorkOutlineRoundedIcon from '@mui/icons-material/WorkOutlineRounded';
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import type { Job } from '../../redux/store';
import { useGetJobsQuery, useSaveJobMutation, useDeleteJobMutation, apiErrorMessage } from '../../server/client';
import { ExportCsvButton, AddAction, ConfirmDialog, EmptyState, PageHeader, StatusBadge, TablePagination, PAGE_SIZE as INITIAL_PAGE_SIZE } from '../../components/admin/AdminUi';

const jobStatuses = ['Published', 'Draft'] as const;

export function JobsList() {
  const jobsQuery = useGetJobsQuery();
  const jobs = jobsQuery.data ?? [];
  const loaded = !jobsQuery.isLoading;
  const [saveJob] = useSaveJobMutation();
  const [deleteJobMutation] = useDeleteJobMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [deleteTarget, setDeleteTarget] = useState<Job | null>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(INITIAL_PAGE_SIZE);
  const visibleJobs = useMemo(() => jobs.filter((job) => {
    const matchesSearch = `${job.title} ${job.location} ${job.team}`.toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (status === 'All' || (job.status ?? 'Published') === status);
  }), [jobs, search, status]);
  const paginatedJobs = visibleJobs.slice(page * rowsPerPage, (page + 1) * rowsPerPage);
  if (!loaded) return <Stack spacing={3} sx={{ pt: 6 }}><Skeleton variant="rectangular" width="100%" height={200} sx={{ borderRadius: 3 }} /><Skeleton variant="rectangular" width="60%" height={200} sx={{ borderRadius: 3 }} /><Skeleton variant="rectangular" width="40%" height={200} sx={{ borderRadius: 3 }} /></Stack>;

  return <Stack spacing={3}>
    <PageHeader eyebrow="CAREERS" title="Job listings" description="Create, publish and maintain the roles shown on your careers site." action={<Stack direction="row" spacing={1.25}><ExportCsvButton rows={visibleJobs} filename="jobs" columns={[{ header: 'Title', value: (j) => j.title }, { header: 'Team', value: (j) => j.team }, { header: 'Location', value: (j) => j.location }, { header: 'Type', value: (j) => j.type }, { header: 'Work mode', value: (j) => j.workMode }, { header: 'Status', value: (j) => j.status }, { header: 'Posted', value: (j) => j.postedAt }]} /><AddAction label="Add job" onClick={() => navigate('/jobs/add')} /></Stack>} />
    <Card><CardContent sx={{ p: { xs: 2, sm: 3 } }}>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} justifyContent="space-between">
        <TextField value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search jobs, teams or locations" size="small" sx={{ minWidth: { md: 330 } }} slotProps={{ input: { startAdornment: <InputAdornment position="start"><SearchRoundedIcon fontSize="small" /></InputAdornment> } }} />
        <TextField select label="Status" value={status} onChange={(event) => setStatus(event.target.value)} size="small" sx={{ minWidth: { md: 145 } }}><MenuItem value="All">All statuses</MenuItem>{jobStatuses.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}</TextField>
      </Stack>
    </CardContent></Card>
    {visibleJobs.length === 0 ? <EmptyState title="No roles found" message={jobs.length ? 'Try clearing the search or changing the status filter.' : 'Start by creating the first role for your careers page.'} action={!jobs.length ? <AddAction label="Add job" onClick={() => navigate('/jobs/add')} /> : undefined} /> : <Box><Stack className="adm-rows" spacing={1.5}>{paginatedJobs.map((job) => { const statusColor = (job.status ?? 'Published') === 'Published' ? '#0E7A55' : '#4A6A80'; return <Card key={job.id} className="adm-row" style={{ '--adm-row-accent': statusColor } as React.CSSProperties} onClick={() => navigate(`/jobs/edit/${job.id}`)} sx={{ cursor: 'pointer', position: 'relative', overflow: 'hidden', borderLeft: `3px solid ${statusColor}`, '&:hover': { bgcolor: 'rgba(23,134,180, 0.04)', borderColor: 'rgba(23,134,180, 0.2)', boxShadow: '0 4px 20px rgba(2,16,24, 0.3), 0 0 15px rgba(23,134,180, 0.06)' } }}><CardContent sx={{ py: 2.5, px: 3, '&:last-child': { pb: 2.5 } }}><Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" gap={2}><Stack direction="row" alignItems="center" spacing={2.5} flex={1} minWidth={0}><Box sx={{ width: 42, height: 42, borderRadius: 2.5, bgcolor: `${statusColor}14`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><WorkOutlineRoundedIcon sx={{ color: statusColor, fontSize: 20 }} /></Box><Box minWidth={0}><Typography fontWeight={800} fontSize={15} noWrap>{job.title}</Typography><Stack direction="row" spacing={0.75} alignItems="center" mt={0.5}><Typography variant="body2" color="text.secondary" noWrap>{job.team}</Typography><Typography variant="body2" color="text.secondary">·</Typography><Typography variant="body2" color="text.secondary" noWrap>{job.type}</Typography></Stack></Box></Stack><Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} gap={{ xs: 1.5, sm: 3 }} flexShrink={0}><Stack direction="row" alignItems="center" spacing={0.5} color="text.secondary"><LocationOnOutlinedIcon sx={{ fontSize: 15 }} /><Typography variant="body2" noWrap>{job.location}</Typography></Stack><Stack direction="row" alignItems="center" spacing={0.5} color="text.secondary"><AccessTimeOutlinedIcon sx={{ fontSize: 15 }} /><Typography variant="body2" noWrap>{job.experience ?? 'Not specified'}</Typography></Stack><Chip label={job.status ?? 'Published'} size="small" sx={{ bgcolor: `${statusColor}18`, color: statusColor, fontWeight: 800, height: 26, fontSize: 12 }} /><Stack direction="row" spacing={0.5}><Tooltip title="Edit role"><IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/jobs/edit/${job.id}`); }} sx={{ color: 'primary.light' }}><EditRoundedIcon fontSize="small" /></IconButton></Tooltip><Tooltip title="Delete role"><IconButton size="small" onClick={(e) => { e.stopPropagation(); setDeleteTarget(job); }} sx={{ color: 'error.main' }}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton></Tooltip></Stack></Stack></Stack></CardContent></Card>; })}</Stack>{visibleJobs.length > 0 && <TablePagination count={visibleJobs.length} page={page} onPageChange={setPage} rowsPerPage={rowsPerPage} onRowsPerPageChange={(size) => { setRowsPerPage(size); setPage(0); }} />}</Box>}
    <ConfirmDialog open={Boolean(deleteTarget)} title="Delete this job?" description={`“${deleteTarget?.title ?? 'This role'}” will be removed from the careers list.`} onCancel={() => setDeleteTarget(null)} onConfirm={() => { if (deleteTarget) { deleteJobMutation(deleteTarget.id); } setDeleteTarget(null); }} />
  </Stack>;
}

function LoadingRows() { return <Stack spacing={1.5}>{[7, 47, 66, 4].map((item) => <Card key={item} sx={{ borderLeft: '3px solid rgba(152,213,238,.12)' }}><CardContent sx={{ py: 2.5, px: 3, '&:last-child': { pb: 2.5 } }}><Stack direction="row" alignItems="center" spacing={2.5}><Skeleton variant="rounded" width={42} height={42} sx={{ borderRadius: 2.5, flexShrink: 0 }} /><Stack flex={1}><Skeleton variant="rounded" width="35%" height={18} /><Skeleton variant="rounded" width="20%" height={14} sx={{ mt: 0.75 }} /></Stack><Stack direction="row" spacing={3} alignItems="center"><Skeleton variant="rounded" width={100} height={14} /><Skeleton variant="rounded" width={80} height={14} /><Skeleton variant="rounded" width={65} height={26} sx={{ borderRadius: 2 }} /></Stack></Stack></CardContent></Card>)}</Stack>; }

export function JobEditor() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const jobsQuery = useGetJobsQuery();
  const jobs = jobsQuery.data ?? [];
  const existingJob = jobs.find((job) => job.id === Number(id));
  const navigate = useNavigate();
  if (isEditing && !jobsQuery.isLoading && !existingJob) return <EmptyState title="Job not found" message="The role may have been deleted or the link is no longer valid." action={<Button variant="contained" onClick={() => navigate('/jobs')}>Back to jobs</Button>} />;
  return <JobForm key={existingJob?.id ?? 'new'} job={isEditing ? existingJob : undefined} />;
}

function StringListEditor({ label, helper, items, onChange, placeholder }: { label: string; helper?: string; items: string[]; onChange: (items: string[]) => void; placeholder?: string }) {
  return (
    <Box>
      <Typography fontWeight={700} fontSize={14.5}>{label}</Typography>
      {helper ? <Typography variant="caption" color="text.secondary">{helper}</Typography> : null}
      <Stack spacing={1.25} sx={{ mt: 1.25 }}>
        {items.map((item, index) => (
          <Stack key={index} direction="row" spacing={1} alignItems="center">
            <TextField
              value={item}
              onChange={(event) => { const next = [...items]; next[index] = event.target.value; onChange(next); }}
              placeholder={placeholder}
              fullWidth
              size="small"
            />
            <IconButton size="small" color="error" onClick={() => onChange(items.filter((_, i) => i !== index))} aria-label="Remove item">
              <DeleteOutlineRoundedIcon fontSize="small" />
            </IconButton>
          </Stack>
        ))}
      </Stack>
      <Button size="small" startIcon={<AddRoundedIcon />} sx={{ mt: 1 }} onClick={() => onChange([...items, ''])}>Add item</Button>
    </Box>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return <Box><Typography fontWeight={850} fontSize={18}>{children}</Typography><Box sx={{ height: 2, width: 48, bgcolor: 'primary.light', borderRadius: 1, mt: 1 }} /></Box>;
}

function JobForm({ job }: { job?: Job }) {
  const [saveJob] = useSaveJobMutation();
  const navigate = useNavigate();
  const [responsibilities, setResponsibilities] = useState<string[]>(job?.responsibilities ?? ['']);
  const [requirements, setRequirements] = useState<string[]>(job?.requirements ?? ['']);
  const [qualifications, setQualifications] = useState<string[]>(job?.qualifications ?? ['']);
  const [skills, setSkills] = useState<string[]>(job?.skills ?? ['']);
  const [benefits, setBenefits] = useState<string[]>(job?.benefits ?? ['']);
  const [image, setImage] = useState<string | undefined>(job?.image);
  const onImagePicked = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 800 * 1024) { window.alert('Please choose an image under 800 KB so it can be stored with the job.'); event.target.value = ''; return; }
    const reader = new FileReader();
    reader.onload = () => setImage(String(reader.result));
    reader.readAsDataURL(file);
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const input = {
      title: String(data.get('title')), location: String(data.get('location')), experience: String(data.get('experience')), type: String(data.get('type')), team: String(data.get('team')), workMode: String(data.get('workMode')), salary: String(data.get('salary')), status: String(data.get('status')) as Job['status'], description: String(data.get('description')),
      experienceLevel: String(data.get('experienceLevel')),
      whyMatters: String(data.get('whyMatters')),
      hiringProcess: String(data.get('hiringProcess')),
      qualifications: qualifications.map((item) => item.trim()).filter(Boolean),
      skills: skills.map((item) => item.trim()).filter(Boolean),
      responsibilities: responsibilities.map((item) => item.trim()).filter(Boolean),
      requirements: requirements.map((item) => item.trim()).filter(Boolean),
      benefits: benefits.map((item) => item.trim()).filter(Boolean),
      image,
      postedAt: job?.postedAt,
    };
    try {
      await saveJob({ input, id: job?.id }).unwrap();
      navigate('/jobs');
    } catch (error) {
      /* Validation errors surface through the API message. */
      window.alert(apiErrorMessage(error, 'Could not save the job.'));
    }
  };
  return <JobFormBody job={job} navigate={navigate} submit={submit} responsibilities={[responsibilities, setResponsibilities]} requirements={[requirements, setRequirements]} qualifications={[qualifications, setQualifications]} skills={[skills, setSkills]} benefits={[benefits, setBenefits]} image={image} setImage={setImage} onImagePicked={onImagePicked} />;
}

function JobFormBody({ job, navigate, submit, responsibilities, requirements, qualifications, skills, benefits, image, setImage, onImagePicked }: {
  job?: Job;
  navigate: ReturnType<typeof useNavigate>;
  submit: (event: FormEvent<HTMLFormElement>) => void;
  responsibilities: [string[], (items: string[]) => void];
  requirements: [string[], (items: string[]) => void];
  qualifications: [string[], (items: string[]) => void];
  skills: [string[], (items: string[]) => void];
  benefits: [string[], (items: string[]) => void];
  image: string | undefined;
  setImage: (value: string | undefined) => void;
  onImagePicked: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
  const [responsibilitiesItems, setResponsibilities] = responsibilities;
  const [requirementsItems, setRequirements] = requirements;
  const [qualificationsItems, setQualifications] = qualifications;
  const [skillsItems, setSkills] = skills;
  const [benefitsItems, setBenefits] = benefits;
  return <Stack spacing={3} alignItems="center" sx={{ maxWidth: 760, mx: 'auto', width: '100%' }}>
    <Box sx={{ width: '100%' }}><Button startIcon={<ArrowBackRoundedIcon />} color="inherit" onClick={() => navigate('/jobs')} sx={{ mb: 1 }}>Back to jobs</Button><PageHeader eyebrow="CAREERS" title={job ? 'Edit job' : 'Add a job'} description="Everything you add here is shown on the public job page — fill in each section candidates will read." /></Box>
    <Card component="form" onSubmit={submit} sx={{ width: '100%', border: '1px solid rgba(23,134,180, 0.12)', boxShadow: '0 8px 32px rgba(2,16,24, 0.35), 0 0 40px rgba(23,134,180, 0.04)' }}><CardContent sx={{ p: { xs: 2.5, sm: 4 } }}><Stack spacing={3.5}>
      <SectionTitle>Role details</SectionTitle>
      <TextField name="title" label="Job title" defaultValue={job?.title} required fullWidth autoFocus />
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}><TextField name="team" label="Department" defaultValue={job?.team} required fullWidth /><TextField name="location" label="Location" defaultValue={job?.location} required fullWidth /></Stack>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField name="experience" label="Experience" placeholder="e.g. 3–5 years" defaultValue={job?.experience} required fullWidth />
        <TextField name="experienceLevel" label="Experience level (public filter)" placeholder="e.g. Fresher, 1–3 years, 3–6 years, 5+ years" defaultValue={job?.experienceLevel} fullWidth helperText="Used by the public experience filter — match the options exactly." />
      </Stack>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField name="type" select label="Employment type" defaultValue={job?.type ?? 'Full-time'} fullWidth><MenuItem value="Full-time">Full-time</MenuItem><MenuItem value="Part-time">Part-time</MenuItem><MenuItem value="Contract">Contract</MenuItem></TextField>
        <TextField name="workMode" select label="Work style" defaultValue={job?.workMode ?? 'Hybrid'} fullWidth><MenuItem value="On-site">On-site</MenuItem><MenuItem value="Hybrid">Hybrid</MenuItem><MenuItem value="Remote">Remote</MenuItem></TextField>
      </Stack>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField name="salary" label="Compensation (optional)" defaultValue={job?.salary} fullWidth />
        <TextField name="status" select label="Listing status" defaultValue={job?.status ?? 'Draft'} fullWidth>{jobStatuses.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}</TextField>
      </Stack>

      <Box sx={{ borderTop: '1px solid rgba(23,134,180, 0.08)', pt: 3 }}><SectionTitle>What candidates read</SectionTitle></Box>
      <TextField name="description" label="About the role (short description)" defaultValue={job?.description} required multiline minRows={4} fullWidth helperText="This summary is used to help candidates understand the opportunity." />
      <TextField name="whyMatters" label="Why this role matters" defaultValue={job?.whyMatters} multiline minRows={3} fullWidth helperText="Shown under the “Why this role matters” heading on the job page." />
      <TextField name="hiringProcess" label="Hiring process" defaultValue={job?.hiringProcess} multiline minRows={3} fullWidth helperText="Describe each stage, e.g. Application review → talent conversation → team interviews → decision." />

      <Box sx={{ borderTop: '1px solid rgba(23,134,180, 0.08)', pt: 3 }}><SectionTitle>Lists shown on the job page</SectionTitle></Box>
      <StringListEditor label="What you'll do (responsibilities)" items={responsibilitiesItems} onChange={setResponsibilities} placeholder="e.g. Build accessible, high-performance product interfaces." />
      <StringListEditor label="What we're looking for (requirements)" items={requirementsItems} onChange={setRequirements} placeholder="e.g. Strong React, TypeScript and modern CSS experience." />
      <StringListEditor label="Suitable qualifications" helper="Shown as chips and used by the public qualification filter (e.g. BE / BTech, MCA)." items={qualificationsItems} onChange={setQualifications} placeholder="e.g. BE / BTech" />
      <StringListEditor label="Technology & tools (skills)" items={skillsItems} onChange={setSkills} placeholder="e.g. React, TypeScript" />
      <StringListEditor label="Benefits" items={benefitsItems} onChange={setBenefits} placeholder="e.g. Health insurance for you and your family" />

      <Box sx={{ borderTop: '1px solid rgba(23,134,180, 0.08)', pt: 3 }}><SectionTitle>Job image</SectionTitle></Box>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
        <Button variant="outlined" component="label" startIcon={<ImageOutlinedIcon />}>Choose image<input type="file" accept="image/*" hidden onChange={onImagePicked} /></Button>
        {image ? (
          <>
            <Box component="img" src={image} alt="Job preview" sx={{ width: 160, height: 90, objectFit: 'cover', borderRadius: 2, border: '1px solid rgba(79,179,218,.3)' }} />
            <Button type="button" color="inherit" size="small" onClick={() => setImage(undefined)}>Remove</Button>
          </>
        ) : <Typography variant="caption" color="text.secondary">Optional — shown as the cover image on the job page. Under 800 KB.</Typography>}
      </Stack>

      <Box sx={{ borderTop: '1px solid rgba(23,134,180, 0.08)', pt: 3, mt: 1 }}><Stack direction="row" spacing={1.5} justifyContent="flex-end"><Button type="button" color="inherit" onClick={() => navigate('/jobs')}>Cancel</Button><Button type="submit" variant="outlined">{job ? 'Save changes' : 'Create job'}</Button></Stack></Box>
    </Stack></CardContent></Card>
  </Stack>;
}