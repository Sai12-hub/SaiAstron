import { ChangeEvent, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { analyzeResume, type AtsResult } from '../api/atsScorer';
import { Accordion, AccordionDetails, AccordionSummary, Alert, Box, Button, Card, CardContent, Checkbox, Chip, CircularProgress, Container, FormControl, FormControlLabel, FormLabel, Grid, LinearProgress, MenuItem, Radio, RadioGroup, Stack, TextField, Typography } from '@mui/material';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import BookmarkBorderRoundedIcon from '@mui/icons-material/BookmarkBorderRounded';
import ShareRoundedIcon from '@mui/icons-material/ShareRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import WorkOutlineRoundedIcon from '@mui/icons-material/WorkOutlineRounded';
import FactCheckRoundedIcon from '@mui/icons-material/FactCheckRounded';
import MemoryRoundedIcon from '@mui/icons-material/MemoryRounded';
import HealthAndSafetyRoundedIcon from '@mui/icons-material/HealthAndSafetyRounded';
import VerifiedUserRoundedIcon from '@mui/icons-material/VerifiedUserRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { useGetJobsQuery, useCreateApplicationMutation, useGetApplicationStatusQuery, useSignUpMutation, useSignInMutation, apiErrorMessage } from '../server/client';
import { USER_AUTH_CHANGED_EVENT } from './UserAuth';
import { isLinkedInConfigured, buildLinkedInAuthUrl, buildLinkedInJobsUrl, consumeLinkedInState, exchangeLinkedInCode, type LinkedInProfile } from '../server/linkedin';
import type { Job } from '../redux/store';
import { loadTrackedApplications, trackApplication, type ApplicationStage } from '../careers/candidateTracker';
import { WhyAstronLiving, AstronFit, DayAtAstron, PeopleStories, ChooseMission, AstronUniverse, BangaloreOffice, GrowthPath, TechnologyWall, JoinAstronFinal, ApplicationJourney } from '../components/CareersShowcase';
import { Reveal, MagneticButton } from '../components/CareersShowcase';

const darkSection = { pt: { xs: 3.5, md: 4.5 }, pb: { xs: 4, md: 6 } };
const faq = [
  ['Can I apply for more than one role?', 'Yes. Apply only to roles that genuinely match your experience; each application is reviewed in the context of that role.'],
  ['How long does the process take?', 'Most processes take two to three weeks, depending on interview availability and the role.'],
  ['Do you provide accommodations?', 'Yes. Tell us what would make the process accessible for you and our talent team will help.'],
  ['Can I work remotely?', 'Each role explains its expected working model. We support intentional, flexible collaboration.'],
];
const rolePath = (id: number) => `/careers/jobs/${id}`;
export const jobIdCode = (job: Pick<Job, 'id' | 'team'>) => { const prefix = job.team?.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4) ?? 'TEAM'; return `ASTRON-${prefix}-${String(job.id).padStart(3, '0')}`; };
const ACCENT = '#4fb3da';

function RoleCard({ job }: { job: Job }) {
  return (
    <Card className="career-role-card" component={Link} to={rolePath(job.id)} sx={{ display: 'flex', flexDirection: 'column', height: '100%', border: '1px solid rgba(224,236,244,.15)', textDecoration: 'none' }}>
      <CardContent sx={{ p: 2.25, flex: '1 1 auto', display: 'flex', flexDirection: 'column' }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1.5}>
          <Box>
            <Stack direction="row" gap={1} alignItems="center">
              <Typography className="career-label" variant="caption" sx={{ fontSize: 11, fontWeight: 800 }}>{jobIdCode(job)}</Typography>
              {job.status === 'Published' && <Chip size="small" label="Open" sx={{ height: 18, fontSize: 10, bgcolor: 'rgba(38,156,204,.12)', color: ACCENT, border: '1px solid rgba(38,156,204,.3)' }} />}
            </Stack>
            <Typography variant="h6" fontWeight={800} mt={0.5} sx={{ lineHeight: 1.25, fontSize: { xs: 16, md: 17 } }}>{job.title}</Typography>
          </Box>
          <Box sx={{ width: 30, height: 30, borderRadius: '50%', bgcolor: 'rgba(38,156,204,.08)', border: '1px solid rgba(38,156,204,.2)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
            <ArrowOutwardRoundedIcon className="career-arrow" sx={{ fontSize: 16 }} />
          </Box>
        </Stack>
        <Typography className="career-muted" variant="body2" mt={0.75} sx={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: 1.5, fontSize: 13 }}>
          {job.description}
        </Typography>
        <Stack direction="row" gap={0.5} flexWrap="wrap" useFlexGap mt={1.25}>
          {[job.team, job.location, job.workMode, job.salary].filter(Boolean).map(x => (
            <Chip key={x} size="small" label={x} sx={{ height: 21, fontSize: 11 }} />
          ))}
        </Stack>
        <Box sx={{ mt: 'auto', pt: 1.25 }}>
          <Stack direction="row" gap={0.5} flexWrap="wrap" useFlexGap>
            {(job.skills ?? []).slice(0, 4).map(x => (
              <Chip key={x} size="small" variant="outlined" label={x} sx={{ height: 19, fontSize: 10.5 }} />
            ))}
          </Stack>
        </Box>
      </CardContent>
    </Card>
  );
}

export function CareersLanding() {
  const jobsQuery = useGetJobsQuery();
  const jobs = useMemo(() => (jobsQuery.data ?? []).filter(j => j.status === 'Published'), [jobsQuery.data]);
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => { if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) videoRef.current?.pause(); }, []);
  return <Box className="career-shell">
  <Box className="career-hero career-hero-video">
    <video ref={videoRef} className="career-video" autoPlay muted loop playsInline preload="metadata" poster="/careers/hero-poster.jpg" src="/careers/hero-loop.mp4" aria-hidden="true" />
    <Box className="career-veil" aria-hidden="true" />
    <Box className="career-grid career-hero-grid" aria-hidden="true" />
    <Container maxWidth="xl" sx={{ pt: { xs: 10, md: 14 }, pb: { xs: 9, md: 13 }, position: 'relative', zIndex: 1 }}><Grid container spacing={5} alignItems="center"><Grid size={{ xs: 12, md: 8 }}><Typography className="career-label career-rise" variant="overline" sx={{ animationDelay: '.05s' }}>ASTRON / FUTURE IN MOTION</Typography><Typography component="h1" className="career-rise" sx={{ fontSize: { xs: 48, sm: 68, md: 88 }, lineHeight: .95, letterSpacing: '-.065em', maxWidth: 830, mt: 2, fontWeight: 850 }}>Build what comes <Box component="span" className="career-gradient">next.</Box></Typography><Typography className="career-muted career-rise" sx={{ maxWidth: 610, fontSize: 18, lineHeight: 1.75, mt: 3, animationDelay: '.3s' }}>Work with curious people at the intersection of strategy, design and technology. Make meaningful progress feel possible.</Typography><Stack direction={{ xs: 'column', sm: 'row' }} gap={1.5} mt={4} className="career-rise" sx={{ animationDelay: '.45s' }}><Button component={Link} to="/careers/jobs" className="career-primary" size="large" endIcon={<ArrowOutwardRoundedIcon />}>Explore open roles</Button><Button component={Link} to="/careers/life-at-astron" className="career-outline" size="large">Life at Astron</Button></Stack><Stack direction="row" gap={1.5} flexWrap="wrap" useFlexGap mt={4.5} className="career-rise" sx={{ animationDelay: '.6s' }}>{['● HIRING NOW', `${jobs.length}+ open roles`, 'Strategy · Design · Technology'].map(t => <Box key={t} className="career-chip-glass">{t}</Box>)}</Stack></Grid><Grid size={{ xs: 12, md: 4 }}><Box className="career-signal career-rise" sx={{ animationDelay: '.4s' }}><Typography className="career-label" variant="caption">LIVE TALENT SIGNAL</Typography><Typography sx={{ fontSize: 55, fontWeight: 850, lineHeight: 1, mt: 2 }}>{jobs.length}<Box component="span" sx={{ color: ACCENT }}>+</Box></Typography><Typography className="career-muted" mt={1}>open roles across Bengaluru, Mumbai and remote India</Typography><Box className="signal-orbit"><Box>A</Box></Box><Typography variant="caption" className="career-label">● HIRING NOW</Typography></Box></Grid></Grid></Container>
    <Box className="career-scroll-cue" aria-hidden="true"><span className="career-scroll-dot" /></Box>
  </Box>
  <Container maxWidth="xl" sx={{ ...darkSection, px: { xs: 2, sm: 3, md: 5 } }}><Reveal><Typography className="career-label" variant="overline">FEATURED OPPORTUNITIES</Typography></Reveal><Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'end' }} gap={2}><Typography variant="h2" sx={{ fontSize: { xs: 36, md: 52 } }}>Find your next orbit.</Typography><MagneticButton to="/careers/jobs" variant="outline" size="medium" endIcon={<ArrowOutwardRoundedIcon />}>View all roles</MagneticButton></Stack><Grid container spacing={2.5} mt={2.5} className="career-featured-grid">{jobs.slice(0, 3).map((job, i) => <Grid key={job.id} size={{ xs: 12, sm: 6, md: 4 }}><Reveal delay={i * 110}><RoleCard job={job} /></Reveal></Grid>)}</Grid></Container>
  <WhyAstronLiving />
  <DayAtAstron />
  <AstronFit />
  <PeopleStories />
  <AstronUniverse />
  <GrowthPath />
  <ChooseMission />
  <BangaloreOffice />
  <TechnologyWall />
  <Container maxWidth="xl" sx={darkSection}><Grid container spacing={5}><Grid size={{ xs: 12, md: 5 }}><Typography className="career-label" variant="overline">HOW HIRING WORKS</Typography><Typography variant="h2" sx={{ fontSize: { xs: 36, md: 50 }, mt: 1 }}>Clear steps. Human conversations.</Typography></Grid><Grid size={{ xs: 12, md: 7 }}><Stack spacing={0}>{[['01', 'Apply', 'Share your story and the role that interests you.'], ['02', 'Connect', 'Meet our talent team and explore the opportunity.'], ['03', 'Collaborate', 'Work through practical conversations with the team.'], ['04', 'Decide', 'Align on the details and welcome you aboard.']].map(([n, title, copy], i) => <Reveal key={n} delay={i * 80}><Stack direction="row" gap={2.5} className="career-timeline"><Typography className="career-label" fontWeight={900}>{n}</Typography><Box pb={3.5}><Typography fontWeight={800}>{title}</Typography><Typography className="career-muted" variant="body2" mt={.5}>{copy}</Typography></Box></Stack></Reveal>)}</Stack></Grid></Grid></Container>
  <Box className="career-soft"><Container maxWidth="md" sx={{ ...darkSection, textAlign: 'center' }}><Reveal><Typography className="career-label" variant="overline">APPLICATION STATUS</Typography><Typography variant="h3" sx={{ fontSize: { xs: 30, md: 42 }, fontWeight: 850, mt: 1 }}>Already applied? Track it.</Typography><Typography className="career-muted" sx={{ maxWidth: 560, mx: 'auto', mt: 1.5 }}>Follow your application's progress — from received, to reviewed, to processing — all in one place.</Typography><MagneticButton to="/careers/application-status" sx={{ mt: 3 }}>Check application status</MagneticButton></Reveal></Container></Box>
  <JoinAstronFinal />
</Box>; }

export function Jobs() {
  const jobsQuery = useGetJobsQuery();
  const allJobs = jobsQuery.data ?? [];
  const jobs = useMemo(() => allJobs.filter(j => j.status === 'Published'), [allJobs]);
  const [params, setParams] = useSearchParams();
  const search = params.get('q') ?? '';
  const team = params.get('team') ?? 'All teams';
  const mode = params.get('mode') ?? 'All work modes';
  const experience = params.get('experience') ?? 'All experience';
  const qualification = params.get('qualification') ?? 'All qualifications';
  const locationFilter = params.get('location') ?? 'All locations';
  const set = (key: string, value: string) => {
    const p = new URLSearchParams(params);
    value && !value.startsWith('All ') ? p.set(key, value) : p.delete(key);
    setParams(p);
  };
  const allLocations = useMemo(() => [...new Set(jobs.map(j => j.location).filter(Boolean))].sort(), [jobs]);
  const filtered = useMemo(() => jobs.filter(j =>
    (!search || `${j.title} ${j.team} ${j.skills?.join(' ')} ${j.qualifications?.join(' ')} ${j.location}`.toLowerCase().includes(search.toLowerCase())) &&
    (team === 'All teams' || j.team === team) &&
    (mode === 'All work modes' || j.workMode === mode) &&
    (experience === 'All experience' || j.experienceLevel === experience) &&
    (qualification === 'All qualifications' || j.qualifications?.includes(qualification)) &&
    (locationFilter === 'All locations' || j.location === locationFilter)
  ), [jobs, search, team, mode, experience, qualification, locationFilter]);
  const active = search || team !== 'All teams' || mode !== 'All work modes' || experience !== 'All experience' || qualification !== 'All qualifications' || locationFilter !== 'All locations';

  return (
    <Box className="career-shell">
      <Container maxWidth="xl" sx={{ ...darkSection, px: { xs: 2, sm: 3, md: 5 } }}>
        <Typography className="career-label" variant="overline" sx={{ letterSpacing: '.14em', fontSize: 12 }}>OPEN ROLES / {jobs.length} LIVE</Typography>
        <Typography component="h1" variant="h2" sx={{ fontSize: { xs: 30, sm: 40, md: 48 }, fontWeight: 850, mt: 0.5, letterSpacing: '-.04em' }}>Find work that moves you.</Typography>
        <Typography className="career-muted" sx={{ mt: 1, maxWidth: 640, fontSize: { xs: 14, sm: 15 } }}>Search roles, then narrow them by experience, qualification and location to find the right fit.</Typography>
        <Card className="career-search-panel" sx={{ mt: 2.5 }}>
          <CardContent sx={{ p: { xs: 1.75, md: 2.25 } }}>
            <Grid container spacing={1.25}>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField fullWidth size="small" value={search} onChange={e => set('q', e.target.value)} placeholder="Search by role, skill, team or qualification" InputProps={{ startAdornment: <SearchRoundedIcon sx={{ mr: 1, color: ACCENT, fontSize: 20 }} /> }} />
              </Grid>
              <Grid size={{ xs: 6, md: 3 }}>
                <TextField select fullWidth size="small" label="Location" value={locationFilter} onChange={e => set('location', e.target.value)}>
                  <MenuItem value="All locations">All locations</MenuItem>
                  {allLocations.map(x => <MenuItem key={x} value={x}>{x}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid size={{ xs: 6, md: 3 }}>
                <TextField select fullWidth size="small" label="Team" value={team} onChange={e => set('team', e.target.value)}>
                  <MenuItem value="All teams">All teams</MenuItem>
                  {[...new Set(jobs.map(x => x.team))].map(x => <MenuItem key={x} value={x}>{x}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 4, md: 4 }}>
                <TextField select fullWidth size="small" label="Experience" value={experience} onChange={e => set('experience', e.target.value)}>
                  <MenuItem value="All experience">All experience</MenuItem>
                  {[...new Set(jobs.map(x => x.experienceLevel).filter(Boolean))].map(x => <MenuItem key={x} value={x}>{x}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 4, md: 4 }}>
                <TextField select fullWidth size="small" label="Qualification" value={qualification} onChange={e => set('qualification', e.target.value)}>
                  <MenuItem value="All qualifications">All qualifications</MenuItem>
                  {[...new Set(jobs.flatMap(x => x.qualifications ?? []))].map(x => <MenuItem key={x} value={x}>{x}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 4, md: 4 }}>
                <TextField select fullWidth size="small" label="Work mode" value={mode} onChange={e => set('mode', e.target.value)}>
                  <MenuItem value="All work modes">All work modes</MenuItem>
                  {[...new Set(jobs.map(x => x.workMode))].map(x => <MenuItem key={x} value={x}>{x}</MenuItem>)}
                </TextField>
              </Grid>
            </Grid>
            {active && (
              <Stack direction="row" gap={1} mt={1.5} alignItems="center" flexWrap="wrap" useFlexGap sx={{ pt: 1.25, borderTop: '1px solid rgba(224,236,244,.12)' }}>
                <Typography className="career-muted" variant="caption" fontWeight={700}>Active filters:</Typography>
                {search && <Chip size="small" label={`Search: ${search}`} onDelete={() => set('q', '')} />}
                {experience !== 'All experience' && <Chip size="small" label={experience} onDelete={() => set('experience', 'All experience')} />}
                {qualification !== 'All qualifications' && <Chip size="small" label={qualification} onDelete={() => set('qualification', 'All qualifications')} />}
                {team !== 'All teams' && <Chip size="small" label={team} onDelete={() => set('team', 'All teams')} />}
                {mode !== 'All work modes' && <Chip size="small" label={mode} onDelete={() => set('mode', 'All work modes')} />}
                {locationFilter !== 'All locations' && <Chip size="small" label={locationFilter} onDelete={() => set('location', 'All locations')} />}
                <Button className="career-text-button" size="small" onClick={() => setParams({})} sx={{ py: 0, minHeight: 0, fontSize: 12 }}>Clear all</Button>
              </Stack>
            )}
          </CardContent>
        </Card>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mt={2.5} mb={1.5}>
          <Typography className="career-muted" variant="body2" fontWeight={700}>{filtered.length} {filtered.length === 1 ? 'role' : 'roles'} found</Typography>
        </Stack>
        <Grid container spacing={2.5}>
          {filtered.map(job => (
            <Grid key={job.id} size={{ xs: 12, sm: 6, lg: 4 }}>
              <RoleCard job={job} />
            </Grid>
          ))}
        </Grid>
        {!filtered.length && (
          <Box className="career-empty">
            <Typography variant="h5" fontWeight={800}>No roles match those filters.</Typography>
            <Typography className="career-muted" mt={1}>Try a different search or clear your filters.</Typography>
            <Button className="career-primary" onClick={() => setParams({})} sx={{ mt: 2 }}>Show all roles</Button>
          </Box>
        )}
      </Container>
    </Box>
  );
}

export function JobDetailPlatform() {
  const { id } = useParams();
  const jobsQuery = useGetJobsQuery();
  const jobs = jobsQuery.data ?? [];
  const job = jobs.find(x => x.id === Number(id));
  const [saved, setSaved] = useState(false);
  if (!job) return <Box className="career-shell"><Container maxWidth="md" sx={darkSection}><Typography variant="h3">This role is unavailable.</Typography><Button component={Link} to="/careers/jobs" className="career-primary" sx={{ mt: 2 }}>View open roles</Button></Container></Box>;

  const share = async () => {
    if (navigator.share) await navigator.share({ title: job.title, url: location.href });
    else await navigator.clipboard?.writeText(location.href);
  };
  const similar = jobs.filter(x => x.id !== job.id && x.status === 'Published').sort((a, b) => (a.team === job.team ? 0 : 1) - (b.team === job.team ? 0 : 1)).slice(0, 3);
  const facts = ([['Location', job.location], ['Work mode', job.workMode], ['Type', job.type], ['Experience', job.experience], ['Function', job.team], ['Salary', job.salary]] as [string, string][]).filter(([, v]) => v);
  const factTiles = (
    <Box className="career-facts">
      {facts.map(([k, v]) => (
        <Box key={k} className="career-fact">
          <Typography className="career-fact-k" variant="caption">{k.toUpperCase()}</Typography>
          <Typography className="career-fact-v" variant="body2">{v}</Typography>
        </Box>
      ))}
    </Box>
  );

  return (
    <Box className="career-shell">
      <Container maxWidth="xl" sx={{ ...darkSection, px: { xs: 2, sm: 3, md: 5 } }}>
        <Stack direction="row" alignItems="center" gap={1} mb={1.5}>
          <Button component={Link} to="/careers/jobs" className="career-text-button" startIcon={<ArrowBackRoundedIcon />} sx={{ p: 0, minWidth: 0, fontSize: 13, textTransform: 'none', fontWeight: 700 }}>
            Back to all roles
          </Button>
        </Stack>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, lg: 8 }}>
            <Typography className="career-label" variant="overline" sx={{ fontSize: 12, letterSpacing: '.12em' }}>
              {job.status === 'Published' ? 'OPEN' : 'DRAFT'} ROLE · {jobIdCode(job)} · {job.team}
            </Typography>
            <Typography component="h1" sx={{ fontWeight: 850, lineHeight: 1.1, letterSpacing: '-.04em', fontSize: { xs: 30, sm: 40, md: 48 }, mt: 0.5 }}>
              {job.title}
            </Typography>
            <Stack direction="row" gap={0.75} flexWrap="wrap" useFlexGap mt={1.5}>
              {[job.location, job.workMode, job.type, job.experience, job.salary].filter(Boolean).map(x => (
                <Chip key={x} label={x} size="small" />
              ))}
            </Stack>
            <Stack direction="row" gap={1.25} mt={2}>
              <Button onClick={() => setSaved(!saved)} size="small" className="career-outline" startIcon={<BookmarkBorderRoundedIcon />}>
                {saved ? 'Saved' : 'Save job'}
              </Button>
              <Button onClick={share} size="small" className="career-outline" startIcon={<ShareRoundedIcon />}>
                Share
              </Button>
              <Button component={Link} to={`/careers/signup/${job.id}`} size="small" className="career-primary" sx={{ display: { xs: 'inline-flex', lg: 'none' } }} endIcon={<ArrowOutwardRoundedIcon />}>
                Apply now
              </Button>
            </Stack>
            <DetailContent job={job} />
            <Box className="career-facts-inline" sx={{ mt: 3 }}>
              <Typography className="career-label" variant="overline">ROLE AT A GLANCE</Typography>
              {factTiles}
            </Box>
          </Grid>
          <Grid size={{ xs: 12, lg: 4 }}>
            <Box className="career-sticky career-apply-card">
              <Box className="apply-topline" />
              <Box className="apply-kicker">
                <Box className="apply-dot" />
                <Typography className="career-label" variant="caption">READY TO APPLY?</Typography>
              </Box>
              <Typography variant="h6" fontWeight={800} mt={1}>Make your next move.</Typography>
              <Typography className="career-muted" variant="body2" mt={0.5} fontSize={13}>
                A clear five-step application. You can review every detail before submitting.
              </Typography>
              <Button component={Link} to={`/careers/signup/${job.id}`} className="career-primary" fullWidth size="large" sx={{ mt: 2, boxShadow: '0 8px 24px rgba(23,134,180,.25)' }} endIcon={<ArrowOutwardRoundedIcon />}>
                Apply now
              </Button>
              {factTiles}
              <Box className="apply-meta">
                <Typography variant="caption" className="career-muted">POSTED {job.postedAt ?? 'recently'}</Typography>
                <Stack direction="row" alignItems="center" gap={1}>
                  <Typography variant="caption" className="career-muted">JOB ID</Typography>
                  <Chip label={jobIdCode(job)} size="small" sx={{ bgcolor: 'rgba(38,156,204,.1)', color: ACCENT, fontWeight: 700, fontSize: 11, border: '1px solid rgba(38,156,204,.25)', height: 22 }} />
                </Stack>
              </Box>
              <Stack direction="row" gap={1} alignItems="flex-start" mt={2}>
                <VerifiedUserRoundedIcon sx={{ color: ACCENT, fontSize: 16, mt: 0.2 }} />
                <Typography className="career-muted" variant="caption" sx={{ fontSize: 12, lineHeight: 1.5 }}>
                  Applications are reviewed by people. Fit signals support, never replace, human review.
                </Typography>
              </Stack>
            </Box>
          </Grid>
        </Grid>
        <Box className="career-similar" sx={{ mt: 4.5 }}>
          <Typography className="career-label" variant="overline">KEEP EXPLORING</Typography>
          <Typography variant="h5" fontWeight={850} mt={0.5}>Similar roles at Astron</Typography>
          <Grid container spacing={2.5} mt={1.5}>
            {similar.map(j => (
              <Grid key={j.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <RoleCard job={j} />
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>
      <Box className="career-mobile-apply">
        <Button component={Link} to={`/careers/signup/${job.id}`} className="career-primary" fullWidth>Apply now</Button>
      </Box>
    </Box>
  );
}

function DetailContent({ job }: { job: Job }) {
  const section = (title: string, content: ReactNode) => (
    <Box component="section" sx={{ mt: 3.5 }}>
      <Typography variant="h5" fontWeight={850}>{title}</Typography>
      <Box className="career-detail-copy" mt={1}>{content}</Box>
    </Box>
  );
  const Icon = ({ children }: { children: ReactNode }) => <Box className="detail-icon">{children}</Box>;
  const items: { icon: ReactNode; title: string; body: ReactNode }[] = [
    { icon: <WorkOutlineRoundedIcon />, title: "What you'll do", body: <Bullet items={job.responsibilities ?? []} /> },
    { icon: <FactCheckRoundedIcon />, title: "What we're looking for", body: <Bullet items={job.requirements ?? []} /> },
    { icon: <AutoAwesomeRoundedIcon />, title: 'Why this role matters', body: <Typography fontSize={13.5}>{job.whyMatters?.trim() || 'Your decisions will influence how Astron teams and clients move from complex problems to confident outcomes.'}</Typography> },
    { icon: <HealthAndSafetyRoundedIcon />, title: 'Benefits & perks', body: <Bullet items={job.benefits ?? []} /> },
    { icon: <MemoryRoundedIcon />, title: 'Technology & tools', body: <Stack direction="row" gap={0.75} flexWrap="wrap" useFlexGap>{(job.skills ?? []).map(x => <Chip key={x} size="small" label={x} />)}</Stack> },
    { icon: <VerifiedUserRoundedIcon />, title: 'Equal opportunity & privacy', body: <Typography fontSize={13}>Astron is an equal opportunity employer. If you need an accommodation, please tell us. Data is processed solely for recruitment under our privacy policy.</Typography> }
  ];
  const steps = ['Application review', 'Talent conversation', 'Team interviews', 'Decision'];
  return (
    <>
      {section('About the role', <Typography sx={{ fontSize: 15, lineHeight: 1.7 }}>{job.fullDescription ?? `${job.description} You will help shape work that is clear, useful and built to last.`}</Typography>)}
      <Box className="detail-grid">
        {items.map(it => (
          <Box key={it.title} className="detail-cell">
            <Stack direction="row" alignItems="center" gap={1.25} mb={1}>
              <Icon>{it.icon}</Icon>
              <Typography variant="subtitle1" fontWeight={800}>{it.title}</Typography>
            </Stack>
            <Box className="career-detail-copy detail-cell-body">{it.body}</Box>
          </Box>
        ))}
      </Box>
      {section('Hiring process', (
        <Box className="detail-process">
          <Box className="detail-steps">
            {steps.map((s, i) => (
              <Box key={s} className="detail-step">
                <Typography className="detail-step-kicker" variant="caption">STEP 0{i + 1}</Typography>
                <Typography fontWeight={800} fontSize={14} mt={0.5}>{s}</Typography>
              </Box>
            ))}
          </Box>
          <Typography className="career-muted" variant="caption" mt={1.5} display="block">
            We will keep you informed at each candidate-visible stage.
          </Typography>
        </Box>
      ))}
    </>
  );
}

function Bullet({ items }: { items: string[] }) {
  return (
    <Stack spacing={0.75}>
      {items.map(item => (
        <Stack key={item} direction="row" gap={1} alignItems="flex-start">
          <CheckCircleRoundedIcon sx={{ color: ACCENT, fontSize: 16, mt: 0.35, flexShrink: 0 }} />
          <Typography fontSize={13.5} lineHeight={1.55}>{item}</Typography>
        </Stack>
      ))}
    </Stack>
  );
}

function RelevantRoles({ currentJobId }: { currentJobId: number }) { const jobsQuery = useGetJobsQuery(); const jobs = (jobsQuery.data ?? []).filter(j => j.status === 'Published'); const current = jobs.find(j => j.id === currentJobId); const related = useMemo(() => { if (!current) return []; const scoreOf = (j: Job) => ((j.skills ?? []).filter(s => (current.skills ?? []).includes(s)).length * 10) + ((j.qualifications ?? []).some(q => (current.qualifications ?? []).includes(q)) ? 5 : 0) + (j.workMode === current.workMode ? 2 : 0); return [...jobs].sort((a, b) => scoreOf(b) - scoreOf(a)).filter(j => j.id !== current.id).slice(0, 3); }, [jobs, current]); if (!related.length) return null; return <Box sx={{ mt: 4 }}><Typography className="career-label" variant="overline">KEEP GOING</Typography><Typography variant="h5" fontWeight={800} mt={.5}>More roles you may like</Typography><Typography className="career-muted" variant="body2" mt={.5}>Based on the role you just applied for, these openings could be a strong fit too.</Typography><Grid container spacing={2.5} mt={2}>{related.map(job => <Grid key={job.id} size={{ xs: 12, sm: 4 }}><RoleCard job={job} /></Grid>)}</Grid><Button component={Link} to="/careers/jobs" className="career-text-button" endIcon={<ArrowOutwardRoundedIcon />}>Browse all open roles</Button></Box>; }

export const APPLICATION_STAGES: ApplicationStage[] = ['Applied', 'Reviewed', 'Processing'];
export const stageHint: Record<ApplicationStage, string> = {
  Applied: 'Your application has been received and is in the queue for our talent team.',
  Reviewed: 'A member of our talent team has reviewed your profile and resume.',
  Processing: 'Your application is moving through the interview scheduling stage.',
  Selected: 'Congratulations! Our team would like to move forward — we will contact you with next steps.',
  Rejected: 'After careful consideration, we will not be moving forward with your application for this role. Thank you for your interest in Astron.',
};

export function ApplicationStatus() {
  const { id } = useParams();
  const jobsQuery = useGetJobsQuery();
  const jobs = jobsQuery.data ?? [];
  const [tracked] = useState(() => loadTrackedApplications());
  const [lookup, setLookup] = useState('');
  const [manualReference, setManualReference] = useState('');
  const lastApplication = useMemo(() => tracked.find(x => !Number(id) || x.jobId === Number(id)), [id, tracked]);
  const resolvedJobId = Number(id) || lastApplication?.jobId;
  const job = jobs.find(x => x.id === Number(resolvedJobId));
  /* The reference is remembered in this browser's own submission receipt; the
     STAGE always comes from the server, so admin pipeline changes appear here
     immediately. localStorage is never used as a status source. */
  const reference = (manualReference || lastApplication?.reference || '').trim();
  const statusQuery = useGetApplicationStatusQuery(reference, { skip: !reference });
  const stage: ApplicationStage = statusQuery.data?.stage ?? lastApplication?.stage ?? 'Applied';
  const statusError = statusQuery.isError && reference
    ? apiErrorMessage(statusQuery.error, 'Could not load the latest status for this reference.')
    : null;
  const terminal = stage === 'Selected' || stage === 'Rejected';
  const stageIdx = terminal ? APPLICATION_STAGES.length : APPLICATION_STAGES.indexOf(stage);
  if (!job) return <Box className="career-shell"><Container maxWidth="md" sx={darkSection}><Typography variant="h3">No application to track yet.</Typography><Typography className="career-muted" mt={1}>Apply to one of our open roles first — you will then be able to follow your application's progress right here.</Typography><Button component={Link} to="/careers/jobs" className="career-primary" sx={{ mt: 3 }}>View open roles</Button></Container></Box>;
  if (!reference) return <Box className="career-shell"><Container maxWidth="md" sx={darkSection}><Typography className="career-label" variant="overline">APPLICATION STATUS / {job.title}</Typography><Typography component="h1" variant="h3" fontWeight={850} mt={1}>Where your application stands.</Typography><Card className="career-application-card" sx={{ mt: 4 }}><CardContent sx={{ p: { xs: 2.5, md: 4 } }}><Stack gap={2}><Typography className="career-muted" variant="body2">Enter the reference code from your application confirmation to see the live status — it works on any device.</Typography><Stack direction={{ xs: 'column', sm: 'row' }} gap={1}><TextField fullWidth label="Reference code" placeholder="ASTRON-APP-0101" value={lookup} onChange={e => setLookup(e.target.value)} /><Button className="career-primary" disabled={!lookup.trim()} onClick={() => setManualReference(lookup.trim().toUpperCase())}>Track application</Button></Stack></Stack></CardContent></Card></Container></Box>;
  return <Box className="career-shell"><Container maxWidth="md" sx={darkSection}><Typography className="career-label" variant="overline">APPLICATION STATUS / {job.title}</Typography><Typography component="h1" variant="h3" fontWeight={850} mt={1}>Where your application stands.</Typography><Card className="career-application-card" sx={{ mt: 4 }}><CardContent sx={{ p: { xs: 2.5, md: 4 } }}><Box sx={{ bgcolor: 'rgba(224,236,244,.08)', border: '1px solid rgba(224,236,244,.2)', borderRadius: 2, p: 2.5, mb: 3 }}><Stack direction="row" justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} gap={1} flexWrap="wrap" useFlexGap><Box><Typography className="career-label" variant="caption">ROLE</Typography><Typography fontWeight={800}>{job.title}</Typography></Box><Box sx={{ textAlign: { sm: 'right' } }}><Typography className="career-label" variant="caption">REFERENCE</Typography><Typography fontWeight={800} sx={{ color: ACCENT }}>{reference}</Typography></Box></Stack></Box>{statusError && <Alert severity="warning" sx={{ mb: 3 }} action={manualReference ? <Button color="inherit" size="small" onClick={() => { setManualReference(''); setLookup(''); }}>New reference</Button> : undefined}>{statusError}</Alert>}{(stage === 'Selected' || stage === 'Rejected') && <Alert severity={stage === 'Selected' ? 'success' : 'error'} sx={{ mb: 3, '& .MuiAlert-message': { width: '100%' } }}><Typography fontWeight={800}>{stage === 'Selected' ? 'You have been selected — congratulations!' : 'Application not selected'}</Typography><Typography variant="body2" sx={{ opacity: .85 }} mt={.5}>{stageHint[stage]}</Typography></Alert>}<Typography fontWeight={800} mb={2}>{stage === 'Selected' || stage === 'Rejected' ? 'Interview progress' : 'Application progress'}</Typography><Stack gap={{ xs: 2.5, sm: 0 }} direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'stretch', sm: 'flex-start' }}>{APPLICATION_STAGES.map((s, i) => { const done = terminal || i < stageIdx; const active = !terminal && i === stageIdx; const color = done || active ? ACCENT : 'rgba(224,236,244,.35)'; return <Stack key={s} direction={{ xs: 'row', sm: 'column' }} alignItems={{ xs: 'flex-start', sm: 'center' }} gap={1} sx={{ flex: 1, textAlign: { sm: 'center' } }}><Box sx={{ width: 34, height: 34, borderRadius: '50%', display: 'grid', placeItems: 'center', bgcolor: done || active ? 'rgba(38,156,204,.12)' : 'rgba(224,236,244,.08)', border: `1.5px solid ${color}`, color, fontWeight: 900 }}>{done ? <CheckCircleRoundedIcon sx={{ fontSize: 20 }} /> : i + 1}</Box><Box sx={{ pb: { xs: 1, sm: 0 } }}><Typography fontWeight={active ? 850 : 700} sx={{ color: active ? ACCENT : done ? '#7bc0df' : 'rgba(224,236,244,.5)' }}>{s}{active ? ' · current' : ''}</Typography></Box></Stack>; })}</Stack><LinearProgress variant="determinate" value={stageIdx >= 0 ? ((stageIdx + 1) / APPLICATION_STAGES.length) * 100 : 100} sx={{ height: 6, borderRadius: 3, mt: { xs: 1, sm: 3 }, bgcolor: 'rgba(224,236,244,.12)', '& .MuiLinearProgress-bar': { bgcolor: ACCENT, borderRadius: 3 } }} /><Alert severity="info" sx={{ mt: 3 }}>{stageHint[stage]}</Alert><Typography className="career-muted" variant="body2" mt={2}>What happens next: our talent team reviews every application against the role requirements. If there is a strong match, we will reach out to schedule a conversation — you will see each status update right here.</Typography><Stack direction={{ xs: 'column', sm: 'row' }} gap={1.5} mt={3}><Button component={Link} to={`/careers/jobs/${job.id}`} className="career-outline">View role details</Button><Button component={Link} to="/careers/jobs" className="career-primary">Explore more roles</Button></Stack></CardContent></Card><ApplicationJourney /><RelevantRoles currentJobId={job.id} /></Container></Box>;
}

export function ApplicationWizard() {
  const { id } = useParams();
  const jobsQuery = useGetJobsQuery();
  const job = jobsQuery.data?.find(x => x.id === Number(id));
  const [submitApplication, { isLoading: submitting }] = useCreateApplicationMutation();
  const [step, setStep] = useState(0); const [files, setFiles] = useState<File[]>([]); const [selectedResume, setSelectedResume] = useState<number>(0); const [atsResult, setAtsResult] = useState<AtsResult | null>(null); const [atsLoading, setAtsLoading] = useState(false); const [consent, setConsent] = useState(false); const [notice, setNotice] = useState(''); const [duplicateWarning, setDuplicateWarning] = useState('');
  const [profile, setProfile] = useState({ firstName: '', middleName: '', surname: '', email: '', countryCode: '+91', phone: '', addressLine1: '', addressLine2: '', country: '', city: '', education: '', educationSub: '' }); const [profileErrors, setProfileErrors] = useState<Record<string, string>>({}); const [interest, setInterest] = useState(''); const [experienceLevel, setExperienceLevel] = useState(''); const [whyFit, setWhyFit] = useState(''); const [questionError, setQuestionError] = useState('');  const [submitted, setSubmitted] = useState(false); const [certFiles, setCertFiles] = useState<File[]>([]); const [referralCode, setReferralCode] = useState(''); const [reference, setReference] = useState(''); const [submitError, setSubmitError] = useState('');
  const [liProfile, setLiProfile] = useState<LinkedInProfile | null>(null); const [liError, setLiError] = useState(''); const [liConnecting, setLiConnecting] = useState(false); const [liExchange, setLiExchange] = useState(false);
  const labels = ['Profile', 'Resume', 'Questions', 'Consent', 'Review']; const countries = ['Afghanistan','Albania','Algeria','Argentina','Australia','Austria','Bangladesh','Belgium','Brazil','Canada','China','Colombia','Czech Republic','Denmark','Egypt','Ethiopia','Finland','France','Germany','Ghana','Greece','Hungary','India','Indonesia','Iran','Ireland','Israel','Italy','Jamaica','Japan','Jordan','Kenya','Lebanon','Malaysia','Mexico','Morocco','Nepal','Netherlands','New Zealand','Nigeria','Norway','Pakistan','Peru','Philippines','Poland','Portugal','Romania','Russia','Saudi Arabia','Singapore','South Africa','South Korea','Spain','Sri Lanka','Sweden','Switzerland','Thailand','Turkey','Uganda','Ukraine','United Arab Emirates','United Kingdom','United States','Vietnam','Zimbabwe'];
  const cities: Record<string, string[]> = { Afghanistan: ['Kabul', 'Herat', 'Mazar-i-Sharif'], Albania: ['Tirana', 'Durrës', 'Vlorë'], Algeria: ['Algiers', 'Oran', 'Constantine'], Argentina: ['Buenos Aires', 'Córdoba', 'Rosario'], Australia: ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide'], Austria: ['Vienna', 'Graz', 'Linz'], Bangladesh: ['Dhaka', 'Chittagong', 'Sylhet'], Belgium: ['Brussels', 'Antwerp', 'Ghent'], Brazil: ['São Paulo', 'Rio de Janeiro', 'Brasília', 'Curitiba'], Canada: ['Toronto', 'Vancouver', 'Montreal', 'Calgary', 'Ottawa'], China: ['Beijing', 'Shanghai', 'Shenzhen', 'Guangzhou', 'Hangzhou'], Colombia: ['Bogotá', 'Medellín', 'Cali'], 'Czech Republic': ['Prague', 'Brno', 'Ostrava'], Denmark: ['Copenhagen', 'Aarhus', 'Odense'], Egypt: ['Cairo', 'Alexandria', 'Giza'], Ethiopia: ['Addis Ababa', 'Dire Dawa', 'Mekelle'], Finland: ['Helsinki', 'Espoo', 'Tampere'], France: ['Paris', 'Lyon', 'Marseille', 'Toulouse'], Germany: ['Berlin', 'Munich', 'Hamburg', 'Frankfurt', 'Stuttgart'], Ghana: ['Accra', 'Kumasi', 'Tema'], Greece: ['Athens', 'Thessaloniki', 'Patras'], Hungary: ['Budapest', 'Debrecen', 'Szeged'], India: ['Bengaluru', 'Chennai', 'Mumbai', 'Pune', 'Delhi', 'Hyderabad', 'Kolkata', 'Ahmedabad'], Indonesia: ['Jakarta', 'Surabaya', 'Bandung'], Iran: ['Tehran', 'Isfahan', 'Mashhad'], Ireland: ['Dublin', 'Cork', 'Galway'], Israel: ['Tel Aviv', 'Jerusalem', 'Haifa'], Italy: ['Rome', 'Milan', 'Naples', 'Turin'], Jamaica: ['Kingston', 'Montego Bay', 'Spanish Town'], Japan: ['Tokyo', 'Osaka', 'Yokohama', 'Nagoya'], Jordan: ['Amman', 'Zarqa', 'Irbid'], Kenya: ['Nairobi', 'Mombasa', 'Kisumu'], Lebanon: ['Beirut', 'Tripoli', 'Sidon'], Malaysia: ['Kuala Lumpur', 'Penang', 'Johor Bahru'], Mexico: ['Mexico City', 'Guadalajara', 'Monterrey'], Morocco: ['Casablanca', 'Rabat', 'Marrakech'], Nepal: ['Kathmandu', 'Pokhara', 'Lalitpur'], Netherlands: ['Amsterdam', 'Rotterdam', 'The Hague', 'Utrecht'], 'New Zealand': ['Auckland', 'Wellington', 'Christchurch'], Nigeria: ['Lagos', 'Abuja', 'Kano'], Norway: ['Oslo', 'Bergen', 'Trondheim'], Pakistan: ['Karachi', 'Lahore', 'Islamabad'], Peru: ['Lima', 'Arequipa', 'Cusco'], Philippines: ['Manila', 'Cebu', 'Davao'], Poland: ['Warsaw', 'Kraków', 'Wrocław'], Portugal: ['Lisbon', 'Porto', 'Faro'], Romania: ['Bucharest', 'Cluj-Napoca', 'Timișoara'], Russia: ['Moscow', 'Saint Petersburg', 'Kazan'], 'Saudi Arabia': ['Riyadh', 'Jeddah', 'Dammam'], Singapore: ['Singapore'], 'South Africa': ['Johannesburg', 'Cape Town', 'Durban'], 'South Korea': ['Seoul', 'Busan', 'Incheon'], Spain: ['Madrid', 'Barcelona', 'Valencia'], 'Sri Lanka': ['Colombo', 'Kandy', 'Galle'], Sweden: ['Stockholm', 'Gothenburg', 'Malmö'], Switzerland: ['Zurich', 'Geneva', 'Basel'], Thailand: ['Bangkok', 'Chiang Mai', 'Phuket'], Turkey: ['Istanbul', 'Ankara', 'Izmir'], Uganda: ['Kampala', 'Entebbe', 'Jinja'], Ukraine: ['Kyiv', 'Kharkiv', 'Odesa'], 'United Arab Emirates': ['Dubai', 'Abu Dhabi', 'Sharjah'], 'United Kingdom': ['London', 'Manchester', 'Birmingham', 'Edinburgh'], 'United States': ['New York', 'San Francisco', 'Austin', 'Chicago', 'Seattle', 'Los Angeles'], Vietnam: ['Ho Chi Minh City', 'Hanoi', 'Da Nang'], Zimbabwe: ['Harare', 'Bulawayo', 'Chitungwiza'] };
  const countryCodeMap: Record<string, string> = { Afghanistan: '+93', Albania: '+355', Algeria: '+213', Argentina: '+54', Australia: '+61', Austria: '+43', Bangladesh: '+880', Belgium: '+32', Brazil: '+55', Canada: '+1', China: '+86', Colombia: '+57', 'Czech Republic': '+420', Denmark: '+45', Egypt: '+20', Ethiopia: '+251', Finland: '+358', France: '+33', Germany: '+49', Ghana: '+233', Greece: '+30', Hungary: '+36', India: '+91', Indonesia: '+62', Iran: '+98', Ireland: '+353', Israel: '+972', Italy: '+39', Jamaica: '+1876', Japan: '+81', Jordan: '+962', Kenya: '+254', Lebanon: '+961', Malaysia: '+60', Mexico: '+52', Morocco: '+212', Nepal: '+977', Netherlands: '+31', 'New Zealand': '+64', Nigeria: '+234', Norway: '+47', Pakistan: '+92', Peru: '+51', Philippines: '+63', Poland: '+48', Portugal: '+351', Romania: '+40', Russia: '+7', 'Saudi Arabia': '+966', Singapore: '+65', 'South Africa': '+27', 'South Korea': '+82', Spain: '+34', 'Sri Lanka': '+94', Sweden: '+46', Switzerland: '+41', Thailand: '+66', Turkey: '+90', Uganda: '+256', Ukraine: '+380', 'United Arab Emirates': '+971', 'United Kingdom': '+44', 'United States': '+1', Vietnam: '+84', Zimbabwe: '+263' };
  const phoneDigitsByCode: Record<string, number> = { '+1': 10, '+91': 10, '+44': 10, '+61': 9, '+65': 8, '+49': 10, '+86': 11, '+81': 10, '+33': 9, '+39': 10, '+34': 9, '+31': 9, '+46': 9, '+47': 7, '+48': 9, '+351': 9, '+380': 9, '+90': 10, '+212': 9, '+213': 9, '+20': 10, '+966': 9, '+971': 9, '+82': 10, '+62': 10, '+60': 10, '+66': 10, '+84': 10, '+63': 10, '+55': 11, '+52': 10, '+54': 10, '+57': 10, '+420': 9, '+36': 9, '+45': 8, '+358': 9, '+43': 10, '+32': 9, '+353': 9, '+355': 9, '+373': 8, '+993': 8, '+998': 9, '+880': 10, '+94': 10, '+977': 10, '+92': 10, '+93': 9, '+98': 10, '+972': 9, '+254': 10, '+256': 10, '+234': 10, '+233': 9, '+27': 9, '+263': 9, '+260': 9, '+251': 9 };
  const phoneCodeOptions = [...new Set(Object.values(countryCodeMap))].sort();
  const sortedCountries = useMemo(() => [...countries].sort((a, b) => a.localeCompare(b)), []);

  const updateProfile = (key: keyof typeof profile, value: string) => setProfile(p => ({ ...p, [key]: value, ...(key === 'country' ? { city: '', countryCode: countryCodeMap[value] ?? p.countryCode } : {}) }));
  const validateProfile = () => { const e: Record<string, string> = {}; if (!profile.firstName.trim()) e.firstName = 'First name is required.'; if (!profile.surname.trim()) e.surname = 'Surname is required.'; if (!profile.email.trim()) e.email = 'Email address is required.'; else if (!/^\S+@\S+\.\S+$/.test(profile.email)) e.email = 'Enter a valid email address.'; if (!profile.phone.trim()) e.phone = 'Phone number is required.'; else { const digits = profile.phone.replace(/[^\d]/g, ''); const expectedDigits = phoneDigitsByCode[profile.countryCode]; if (expectedDigits && digits.length !== expectedDigits) e.phone = `Phone number must be ${expectedDigits} digits for ${profile.countryCode}.`; else if (!/^\d{7,15}$/.test(digits)) e.phone = 'Enter a valid phone number.'; } if (!profile.addressLine1.trim()) e.addressLine1 = 'Address line 1 is required.'; if (!profile.addressLine2.trim()) e.addressLine2 = 'Address line 2 is required.'; if (!profile.country) e.country = 'Country is required.'; if (!profile.city) e.city = 'City is required.'; if (!profile.education) e.education = 'Education qualification is required.'; setProfileErrors(e); return !Object.keys(e).length; };
  const runAts = async (fileList: File[]) => { if (!job || !fileList.length) return; setAtsLoading(true); try { const result = await analyzeResume(fileList[selectedResume], { skills: job.skills, qualifications: job.qualifications, experienceLevel: job.experienceLevel, title: job.title, team: job.team, requirements: job.requirements }); setAtsResult(result); } catch { setAtsResult(null); } setAtsLoading(false); };
  const onFile = (e: ChangeEvent<HTMLInputElement>) => { const list = e.target.files; if (!list || !job) return; const newFiles = [...files]; let hasDuplicate = false; for (const f of Array.from(list)) { if (f.type !== 'application/pdf' || f.size > 10 * 1024 * 1024) { setNotice('Only PDF files up to 10 MB are accepted.'); continue; } if (files.some(existing => existing.name === f.name && existing.size === f.size)) { hasDuplicate = true; setDuplicateWarning(`"${f.name}" already exists. Please upload a different file.`); continue; } newFiles.push(f); } if (!hasDuplicate) { setDuplicateWarning(''); } if (newFiles.length === 0 && files.length === 0) return; setFiles(newFiles); if (newFiles.length > 0) runAts(newFiles); };
  /* Apply with LinkedIn — ALWAYS leaves the site for real linkedin.com.
     Configured → OAuth consent screen (popup, prefills the wizard).
     Not configured → LinkedIn Jobs for this role (same tab, real LinkedIn). */
  const applyWithLinkedIn = () => {
    setLiError('');
    if (liExchange) return; /* a code is already being exchanged */
    if (!isLinkedInConfigured()) {
      /* Real LinkedIn, no app keys yet: send the candidate straight to
         linkedin.com — never to a local setup screen. */
      window.open(buildLinkedInJobsUrl(job?.title ?? ''), '_blank', 'noopener');
      return;
    }
    const w = window.open(
      buildLinkedInAuthUrl(job?.title ?? ''),
      'astron-linkedin',
      'width=520,height=720',
    );
    if (!w) setLiError('Your browser blocked the LinkedIn popup. Please allow popups for this site and try again.');
  };

  /* Receive {code,state} from the popup via LinkedInGate. */
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as { source?: string; code?: string; state?: string };
      if (data?.source !== 'astron-linkedin-oauth') return;
      if (!data.code) { setLiConnecting(false); setLiError('LinkedIn sign-in was cancelled or incomplete.'); return; }
      const expected = consumeLinkedInState();
      if (expected && data.state && expected !== data.state) { setLiConnecting(false); setLiError('LinkedIn session mismatch — please try again.'); return; }
      setLiConnecting(true);
      setLiExchange(true);
      exchangeLinkedInCode(data.code)
        .then((profile) => {
          setLiProfile(profile);
          const parts = profile.name.trim().split(/\s+/);
          setProfile((p) => ({
            ...p,
            firstName: p.firstName || parts[0] || '',
            middleName: p.middleName || (parts.length > 2 ? parts.slice(1, -1).join(' ') : ''),
            surname: p.surname || (parts.length > 1 ? parts[parts.length - 1] : ''),
            email: p.email || profile.email,
          }));
        })
        .catch((err: unknown) => setLiError(err instanceof Error ? err.message : 'Could not connect your LinkedIn account. Please try again.'))
        .finally(() => { setLiConnecting(false); setLiExchange(false); });
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  if (jobsQuery.isLoading) return <Box className="career-shell"><Container sx={darkSection}><Typography className="career-muted">Loading role…</Typography></Container></Box>;
  if (!job) return <Box className="career-shell"><Container sx={darkSection}><Typography>Role unavailable.</Typography></Container></Box>;
  const next = () => { if (step === 0 && !validateProfile()) return setNotice('Complete all required profile fields before continuing.'); if (step === 1 && !files.length) return setNotice('Upload at least one resume before continuing.'); if (step === 1 && atsResult && !atsResult.isResume) return setNotice('The uploaded file does not appear to be a valid resume. Please upload a proper resume.'); if (step === 2 && !interest.trim()) { setQuestionError('Please share what interests you about this role — a sentence or two is enough.'); return setNotice('A couple of required answers are still missing.'); } if (step === 3 && !consent) return setNotice('Consent is required to continue.'); setNotice(''); setQuestionError(''); setStep(Math.min(4, step + 1)); };
  const field = (key: keyof typeof profile, label: string, props = {}) => <TextField required fullWidth label={label} value={profile[key]} onChange={e => updateProfile(key, e.target.value)} error={Boolean(profileErrors[key])} helperText={profileErrors[key]} {...props} />;
  const educationOptions = ['BE / BTech', 'BCA', 'BSc', 'BBA', 'BA', 'BCom', 'MCA', 'MTech', 'MBA', 'MSc', 'MA', 'MCom', 'MDes', 'PhD', 'CA', 'CMA', 'CEH', 'CISSP', 'Diploma', 'Other'];
  const wordCount = interest.trim() ? interest.trim().split(/\s+/).length : 0;

  return <Box className="career-shell"><Container maxWidth="md" sx={darkSection}><Stack direction="row" alignItems="center" gap={1} mb={2}><Button component={Link} to={rolePath(job.id)} className="career-text-button" startIcon={<ArrowBackRoundedIcon />}>Back to {job.title}</Button></Stack><Typography className="career-label" variant="overline">APPLICATION / {job.title}</Typography><Typography component="h1" variant="h3" fontWeight={850} mt={1}>Let's get your application ready.</Typography><Stack direction="row" mt={4} sx={{ overflowX: 'auto' }}>{labels.map((label, i) => <Box key={label} sx={{ minWidth: 105, pr: 1 }}><Typography className={i <= step ? 'career-label' : 'career-muted'} variant="caption">0{i + 1}</Typography><Typography fontWeight={i === step ? 800 : 500} variant="body2">{label}</Typography><Box sx={{ height: 3, mt: 1, bgcolor: i <= step ? ACCENT : 'rgba(224,236,244,.15)' }} /></Box>)}</Stack><Card className="career-application-card" sx={{ mt: 4 }}><CardContent sx={{ p: { xs: 2.5, md: 4 } }}>{notice && <Alert severity="warning" sx={{ mb: 2 }}>{notice}</Alert>}{step === 0 && <Stack gap={2}><Typography variant="h5" fontWeight={800}>Your profile</Typography><Typography className="career-muted" variant="body2">All fields marked required must be completed. Middle name is optional.</Typography><Box sx={{ border: '1px solid rgba(224,236,244,.18)', borderRadius: 2, p: 2.25, bgcolor: 'rgba(38,156,204,.05)' }}><Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} gap={1.5}><Box><Typography variant="body1" fontWeight={800}>Apply with LinkedIn</Typography><Typography variant="caption" className="career-muted">{isLinkedInConfigured() ? 'Import your name and email from LinkedIn in one click — review everything before submitting.' : 'Takes you to the real LinkedIn site. Once the LinkedIn app keys are added, this button signs you in and pre-fills your details automatically.'}</Typography></Box><Button className="career-outline" onClick={applyWithLinkedIn} disabled={liConnecting || liExchange} startIcon={<LinkedInIcon />} sx={{ flexShrink: 0 }}>{liConnecting || liExchange ? 'Connecting…' : liProfile ? 'LinkedIn connected ✓' : 'Apply with LinkedIn'}</Button></Stack>{liProfile && <Alert severity="success" sx={{ mt: 1.5 }}>Connected as <strong>{liProfile.name}</strong> ({liProfile.email}). Your details below are pre-filled — continue to the next step.</Alert>}{liError && <Alert severity="error" sx={{ mt: 1.5 }}>{liError}</Alert>}</Box><Grid container spacing={2}><Grid size={{ xs: 12, sm: 6 }}>{field('firstName', 'First name')}</Grid><Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Middle name (optional)" value={profile.middleName} onChange={e => updateProfile('middleName', e.target.value)} /></Grid><Grid size={{ xs: 12, sm: 6 }}>{field('surname', 'Surname')}</Grid><Grid size={{ xs: 12, sm: 6 }}>{field('email', 'Email address', { type: 'email' })}</Grid><Grid size={{ xs: 5, sm: 3 }}><TextField select fullWidth label="Code" value={profile.countryCode} onChange={e => updateProfile('countryCode', e.target.value)}>{phoneCodeOptions.map(code => <MenuItem key={code} value={code}>{code}</MenuItem>)}</TextField></Grid><Grid size={{ xs: 7, sm: 9 }}>{field('phone', 'Phone number', { inputProps: { inputMode: 'numeric' } })}</Grid><Grid size={{ xs: 12 }}><TextField required fullWidth label="Address line 1" placeholder="House / flat no., building, street" value={profile.addressLine1} onChange={e => updateProfile('addressLine1', e.target.value)} error={Boolean(profileErrors.addressLine1)} helperText={profileErrors.addressLine1 ?? 'Required'} /></Grid><Grid size={{ xs: 12 }}><TextField required fullWidth label="Address line 2" placeholder="Area / locality, landmark" value={profile.addressLine2} onChange={e => updateProfile('addressLine2', e.target.value)} error={Boolean(profileErrors.addressLine2)} helperText={profileErrors.addressLine2 ?? 'Required'} /></Grid><Grid size={{ xs: 12, sm: 6 }}><TextField required select fullWidth label="Country" value={profile.country} onChange={e => updateProfile('country', e.target.value)} error={Boolean(profileErrors.country)} helperText={profileErrors.country}>{sortedCountries.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}</TextField></Grid><Grid size={{ xs: 12, sm: 6 }}><TextField required select fullWidth label="City" value={profile.city} disabled={!profile.country} onChange={e => updateProfile('city', e.target.value)} error={Boolean(profileErrors.city)} helperText={profileErrors.city}>{(cities[profile.country] ?? []).map(city => <MenuItem key={city} value={city}>{city}</MenuItem>)}</TextField></Grid><Grid size={{ xs: 12, sm: 6 }}><TextField required select fullWidth label="Degree / Qualification" value={profile.education} onChange={e => updateProfile('education', e.target.value)} error={Boolean(profileErrors.education)} helperText={profileErrors.education}>{educationOptions.map(opt => <MenuItem key={opt} value={opt}>{opt}</MenuItem>)}</TextField></Grid><Grid size={{ xs: 12, sm: 6 }}><TextField fullWidth label="Specialization / Sub-domain" placeholder="e.g. ECE, CS, Finance" value={profile.educationSub} onChange={e => updateProfile('educationSub', e.target.value)} helperText="Enter your branch or specialization" /></Grid></Grid></Stack>}{step === 1 && <Stack gap={2}><Typography variant="h5" fontWeight={800}>Upload your resume</Typography><Typography className="career-muted">PDF only, up to 10 MB each. You can upload multiple resumes.</Typography><Button component="label" className="career-outline" sx={{ alignSelf: 'start' }}>Choose PDF resume<input hidden type="file" accept=".pdf" multiple onChange={onFile} /></Button>{duplicateWarning && <Typography variant="body2" sx={{ color: '#2491bd', fontWeight: 600, mt: -0.5 }}>{duplicateWarning}</Typography>}{files.length > 0 && <Stack gap={1}><Typography variant="body2" fontWeight={600} mb={0.5}>Select the resume to submit:</Typography>{files.map((f, idx) => <Box key={f.name + idx} className="career-upload" sx={{ border: selectedResume === idx ? `1.5px solid ${ACCENT}` : undefined, bgcolor: selectedResume === idx ? 'rgba(38,156,204,.06)' : undefined }}><Checkbox checked={selectedResume === idx} onChange={() => { setSelectedResume(idx); if (files[idx]) runAts([files[idx]]); }} aria-label="Select this resume" sx={{ color: 'rgba(224,236,244,.4)', '&.Mui-checked': { color: ACCENT } }} /><Box sx={{ flex: 1 }}><Typography fontWeight={800}>{f.name}</Typography><Typography variant="caption" className="career-muted">{(f.size / 1024 / 1024).toFixed(2)} MB — PDF {selectedResume === idx ? '✓ Selected' : ''}</Typography></Box><Button color="inherit" onClick={() => { const updated = files.filter((_, i) => i !== idx); setFiles(updated); if (selectedResume >= updated.length) setSelectedResume(Math.max(0, updated.length - 1)); if (!updated.length) setAtsResult(null); }} startIcon={<DeleteOutlineRoundedIcon />}>Remove</Button></Box>)}</Stack>}{atsLoading && <Box sx={{ mt: 1 }}><LinearProgress color="info" /><Typography variant="caption" className="career-muted" mt={0.5}>Checking your resume…</Typography></Box>}{!atsLoading && atsResult && atsResult.isResume && <Box sx={{ mt: 1, border: '1px solid rgba(224,236,244,.15)', borderRadius: 2, p: 2.5, bgcolor: atsResult.score >= 60 ? 'rgba(38,156,204,.06)' : 'rgba(255,152,0,.06)' }}><Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}><Typography fontWeight={800} fontSize={15}>AI Resume Score</Typography><Typography sx={{ color: atsResult.score >= 70 ? ACCENT : atsResult.score >= 50 ? '#ffa726' : '#2491bd', fontWeight: 900, fontSize: 28 }}>{atsResult.score}<Box component="span" sx={{ fontSize: 14, fontWeight: 600 }}>/100</Box></Typography></Stack><LinearProgress variant="determinate" value={atsResult.score} sx={{ height: 8, borderRadius: 4, bgcolor: 'rgba(224,236,244,.12)', '& .MuiLinearProgress-bar': { bgcolor: atsResult.score >= 70 ? ACCENT : atsResult.score >= 50 ? '#ffa726' : '#2491bd', borderRadius: 4 } }} /></Box>}{!atsLoading && atsResult && !atsResult.isResume && <Alert severity="error">The uploaded file does not appear to be a valid resume. Please upload a proper resume.</Alert>}<LinearProgress variant="determinate" value={files.length > 0 ? 100 : 0} /></Stack>}{step === 2 && <Stack gap={2}><Typography variant="h5" fontWeight={800}>A couple of questions</Typography><Typography className="career-muted" variant="body2">Help us understand you better. Fields with * are required.</Typography><TextField required multiline minRows={4} label="What interests you about this role? (Max 50 words) *" value={interest} onChange={e => { const words = e.target.value.trim().split(/\s+/).filter(Boolean); if (words.length <= 50) setInterest(e.target.value); setQuestionError(''); }} error={Boolean(questionError)} helperText={questionError || (wordCount > 0 ? `${wordCount} / 50 words` : '')} inputProps={{ maxLength: 500 }} /><FormControl component="fieldset" sx={{ mt: 1 }}><FormLabel component="legend" sx={{ fontWeight: 600 }}>How would you describe your work style? *</FormLabel><RadioGroup row value={experienceLevel} onChange={e => setExperienceLevel(e.target.value)}>{['Independent thinker', 'Collaborative team player', 'Hybrid — both styles'].map(opt => <FormControlLabel key={opt} value={opt} control={<Radio />} label={opt} />)}</RadioGroup></FormControl><TextField required multiline minRows={3} label="Why do you think you are a good fit for this role? (Max 50 words) *" value={whyFit} onChange={e => { const words = e.target.value.trim().split(/\s+/).filter(Boolean); if (words.length <= 50) setWhyFit(e.target.value); }} helperText={whyFit.trim() ? `${whyFit.trim().split(/\s+/).filter(Boolean).length} / 50 words` : ''} inputProps={{ maxLength: 500 }} /><Grid container spacing={2}><Grid size={{ xs: 12, sm: 4 }}><TextField fullWidth label="GitHub URL (optional)" type="url" /></Grid><Grid size={{ xs: 12, sm: 4 }}><TextField fullWidth label="LinkedIn URL (optional)" type="url" /></Grid><Grid size={{ xs: 12, sm: 4 }}><TextField fullWidth label="Portfolio URL (optional)" type="url" /></Grid></Grid><Button component="label" className="career-outline" sx={{ alignSelf: 'start' }}>Upload certificates (optional)<input hidden type="file" accept=".pdf" multiple onChange={(e) => { const list = e.target.files; if (!list) return; const valid = Array.from(list).filter(f => f.type === 'application/pdf' && f.size <= 10 * 1024 * 1024); setCertFiles(prev => [...prev, ...valid]); e.target.value = ''; }} /></Button>{certFiles.length > 0 && <Stack gap={0.5} mt={0.5}>{certFiles.map((cf, i) => <Stack key={cf.name + i} direction="row" alignItems="center" gap={1}><Chip size="small" label="PDF" sx={{ bgcolor: ACCENT, color: '#052737', fontWeight: 700, height: 20, fontSize: 10 }} /><Typography variant="caption" className="career-muted" sx={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{cf.name}</Typography><Button size="small" color="inherit" onClick={() => setCertFiles(certFiles.filter((_, j) => j !== i))} sx={{ minWidth: 0, p: 0 }}>✕</Button></Stack>)}</Stack>}<Box sx={{ border: '1px dashed rgba(224,236,244,.25)', borderRadius: 2, p: 2.5, mt: 1 }}><Typography variant="body2" fontWeight={700} mb={0.5}>Referral code <Chip size="small" label="optional" sx={{ ml: 1, height: 20, fontSize: 10, bgcolor: 'rgba(38,156,204,.08)', color: ACCENT, border: '1px solid rgba(38,156,204,.25)', fontWeight: 600 }} /></Typography><Typography variant="caption" className="career-muted" mb={1.5} display="block">If someone at Astron referred you, enter their referral code here.</Typography><TextField fullWidth value={referralCode} onChange={e => setReferralCode(e.target.value)} placeholder="e.g. ASTRON-ABC123" size="small" /></Box></Stack>}{step === 3 && <Stack gap={2}><Typography variant="h5" fontWeight={800}>Privacy & declarations</Typography><Typography className="career-muted">By continuing, you acknowledge the Astron candidate privacy notice and confirm the information you provide is accurate.</Typography><FormControlLabel control={<Checkbox checked={consent} onChange={e => setConsent(e.target.checked)} />} label="I consent to Astron processing this application for recruitment." /></Stack>}{step === 4 && <Stack gap={2}><Typography variant="h5" fontWeight={800}>Review your application</Typography>{submitError && <Alert severity="error">{submitError}</Alert>}{!submitted ? <><Box sx={{ bgcolor: 'rgba(224,236,244,.08)', border: '1px solid rgba(224,236,244,.2)', borderRadius: 2, p: 2.5, mb: 2 }}><Typography fontWeight={800} mb={1}>Profile Summary</Typography><Grid container spacing={1}><Grid size={{ xs: 6 }}><Typography variant="body2" className="career-muted">Name</Typography><Typography fontWeight={600}>{profile.firstName} {profile.middleName} {profile.surname}</Typography></Grid><Grid size={{ xs: 6 }}><Typography variant="body2" className="career-muted">Email</Typography><Typography fontWeight={600}>{profile.email}</Typography></Grid><Grid size={{ xs: 6 }}><Typography variant="body2" className="career-muted">Phone</Typography><Typography fontWeight={600}>{profile.countryCode} {profile.phone}</Typography></Grid><Grid size={{ xs: 6 }}><Typography variant="body2" className="career-muted">Location</Typography><Typography fontWeight={600}>{profile.city}, {profile.country}</Typography></Grid><Grid size={{ xs: 12 }}><Typography variant="body2" className="career-muted">Address</Typography><Typography fontWeight={600}>{[profile.addressLine1, profile.addressLine2].filter(Boolean).join(', ') || '—'}</Typography></Grid>{liProfile && <Grid size={{ xs: 6 }}><Typography variant="body2" className="career-muted">LinkedIn</Typography><Typography fontWeight={600} sx={{ color: ACCENT }}>Connected ✓</Typography></Grid>}<Grid size={{ xs: 6 }}><Typography variant="body2" className="career-muted">Education</Typography><Typography fontWeight={600}>{profile.education}{profile.educationSub ? ` — ${profile.educationSub}` : ''}</Typography></Grid><Grid size={{ xs: 6 }}><Typography variant="body2" className="career-muted">Resume</Typography><Typography fontWeight={600}>{files.length > 0 ? files[selectedResume]?.name ?? 'None' : 'Not uploaded'}</Typography></Grid>{referralCode && <Grid size={{ xs: 6 }}><Typography variant="body2" className="career-muted">Referral Code</Typography><Typography fontWeight={600} sx={{ color: ACCENT }}>{referralCode}</Typography></Grid>}</Grid></Box>{atsResult && <Box sx={{ bgcolor: 'rgba(224,236,244,.08)', border: '1px solid rgba(224,236,244,.2)', borderRadius: 2, p: 2, mb: 2 }}><Stack direction="row" justifyContent="space-between" alignItems="center"><Typography fontWeight={800}>AI Resume Score</Typography><Typography sx={{ color: atsResult.score >= 70 ? ACCENT : atsResult.score >= 50 ? '#ffa726' : '#2491bd', fontWeight: 900, fontSize: 22 }}>{atsResult.score}/100</Typography></Stack><LinearProgress variant="determinate" value={atsResult.score} sx={{ height: 6, borderRadius: 3, mt: 1, bgcolor: 'rgba(224,236,244,.12)', '& .MuiLinearProgress-bar': { bgcolor: atsResult.score >= 70 ? ACCENT : atsResult.score >= 50 ? '#ffa726' : '#2491bd', borderRadius: 3 } }} /></Box>}<Typography className="career-muted">Your complete profile, matching resume and answers will be reviewed.</Typography></> : <Alert severity="success" sx={{ py: 3 }}><Typography variant="h5" fontWeight={800}>Thank you — your application has been received!</Typography><Typography mt={1}>Your details have been submitted successfully. Our talent team will review your application and contact you soon.</Typography><Typography mt={2} className="career-muted">Reference: {reference || `ASTRON-${String(job.id).padStart(3, '0')}`}</Typography><Button component={Link} to="/careers/application-status" className="career-outline" sx={{ mt: 2 }}>Track application status</Button></Alert>}</Stack>}<Stack direction="row" justifyContent="space-between" mt={4}><Button className="career-outline" disabled={step === 0 || submitting} onClick={() => step === 0 ? window.history.back() : setStep(step - 1)}>Back</Button>{step < 4 ? <Button className="career-primary" onClick={next}>Continue</Button> : <Button className="career-primary" disabled={submitting} onClick={async () => {
  if (submitted || submitting) return;
  setSubmitError('');
  try {
    const created = await submitApplication({
      jobId: job.id,
      firstName: profile.firstName, middleName: profile.middleName || undefined, surname: profile.surname,
      email: profile.email, countryCode: profile.countryCode, phone: profile.phone,
      country: profile.country, city: profile.city, education: profile.education, educationSub: profile.educationSub || undefined,
      addressLine1: profile.addressLine1, addressLine2: profile.addressLine2,
      resumeFile: files[selectedResume]?.name ?? 'resume.pdf',
      note: [interest, whyFit].filter(Boolean).join(' — ') || 'Application submitted via the careers portal.',
      workStyle: experienceLevel || undefined, interest: interest || undefined, whyFit: whyFit || undefined,
      atsScore: atsResult?.score, atsVerdict: atsResult?.verdict,
      certifications: certFiles.map((f) => f.name),
      referralCode: referralCode || undefined,
      links: { linkedin: liProfile ? 'via Apply with LinkedIn (OpenID Connect)' : undefined },
    }).unwrap();
    const ref = created.reference ?? `ASTRON-${String(job.id).padStart(3, '0')}-${Date.now().toString(36).toUpperCase()}`;
    setReference(ref);
    trackApplication({ reference: ref, jobId: job.id, jobTitle: job.title, candidateName: [profile.firstName, profile.middleName, profile.surname].filter(Boolean).join(' '), email: profile.email, phone: `${profile.countryCode} ${profile.phone}`.trim(), stage: 'Applied', submittedAt: Date.now(), statusUpdatedAt: Date.now() });
    setSubmitted(true); setNotice('');
  } catch (error) {
    setSubmitError(apiErrorMessage(error, 'Could not submit the application. Please try again.'));
  }
}}>{submitting ? 'Submitting…' : 'Submit application'}</Button>}</Stack></CardContent></Card>{submitted && <RelevantRoles currentJobId={job.id} />}</Container></Box>;
}

export function CandidateSignup() { const { id } = useParams(); const jobsQuery = useGetJobsQuery(); const job = jobsQuery.data?.find(x => x.id === Number(id)); const [params] = useSearchParams(); const [mode, setMode] = useState<'signup' | 'signin'>(params.get('mode') === 'signin' ? 'signin' : 'signup'); const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [confirmPassword, setConfirmPassword] = useState(''); const [signinEmail, setSigninEmail] = useState(''); const [signinPassword, setSigninPassword] = useState(''); const [errors, setErrors] = useState<Record<string, string>>({}); const [signinErrors, setSigninErrors] = useState<Record<string, string>>({}); const [signedUp, setSignedUp] = useState(false); const [showPassword, setShowPassword] = useState(false); const [showSigninPassword, setShowSigninPassword] = useState(false); const [signUpCandidate] = useSignUpMutation(); const [signInCandidate] = useSignInMutation(); if (jobsQuery.isLoading) return <Box className="career-shell"><Container maxWidth="sm" sx={darkSection}><Typography className="career-muted">Loading role…</Typography></Container></Box>; if (!job) return <Box className="career-shell"><Container maxWidth="md" sx={darkSection}><Typography variant="h3">This role is unavailable.</Typography><Button component={Link} to="/careers/jobs" className="career-primary" sx={{ mt: 2 }}>View open roles</Button></Container></Box>; const hasLetters = (s: string) => /[a-zA-Z]/.test(s); const hasNumbers = (s: string) => /[0-9]/.test(s); const hasSpecial = (s: string) => /[^a-zA-Z0-9]/.test(s); const validatePassword = (pw: string, field: string) => { const msgs: string[] = []; if (pw.length < 8) msgs.push('at least 8 characters'); if (!hasLetters(pw)) msgs.push('at least one letter'); if (!hasNumbers(pw)) msgs.push('at least one number'); if (!hasSpecial(pw)) msgs.push('at least one special character (!@#$%^&* etc.)'); if (msgs.length) return `Password must have ${msgs.join(', ')}.`; return ''; }; const validate = () => { const e: Record<string, string> = {}; if (!name.trim()) e.name = 'Full name is required.'; if (!email.trim()) e.email = 'Email address is required.'; else if (!/^\S+@\S+\.\S+$/.test(email)) e.email = 'Enter a valid email address.'; if (!password) e.password = 'Password is required.'; else { const pwErr = validatePassword(password, 'password'); if (pwErr) e.password = pwErr; } if (!confirmPassword) e.confirmPassword = 'Please confirm your password.'; else if (password !== confirmPassword) e.confirmPassword = 'Passwords do not match.'; setErrors(e); return !Object.keys(e).length; }; const validateSignin = () => { const e: Record<string, string> = {}; if (!signinEmail.trim()) e.email = 'Email address is required.'; else if (!/^\S+@\S+\.\S+$/.test(signinEmail)) e.email = 'Enter a valid email address.'; if (!signinPassword) e.password = 'Password is required.'; else if (signinPassword.length < 8) e.password = 'Password must be at least 8 characters.'; setSigninErrors(e); return !Object.keys(e).length; }; const handleSignup = async () => { if (!validate()) return; try { await signUpCandidate({ name, email, password, confirmPassword }).unwrap(); setSignedUp(true); } catch (err) { setErrors({ form: apiErrorMessage(err, 'Could not create the account. Please try again.') }); } }; const handleSignin = async () => { if (!validateSignin()) return; try { await signInCandidate({ email: signinEmail, password: signinPassword }).unwrap(); window.dispatchEvent(new Event(USER_AUTH_CHANGED_EVENT)); setSignedUp(true); } catch (err) { setSigninErrors({ password: apiErrorMessage(err, 'Invalid email or password. Please check your credentials.') }); } }; const passwordHint = password ? validatePassword(password, 'password') : ''; return <Box className="career-shell"><Container maxWidth="sm" sx={darkSection}><Stack direction="row" alignItems="center" gap={1} mb={2}><Button component={Link} to={rolePath(job.id)} className="career-text-button" startIcon={<ArrowBackRoundedIcon />}>Back to {job.title}</Button></Stack><Typography className="career-label" variant="overline">{mode === 'signup' ? 'CREATE ACCOUNT' : 'SIGN IN'} / {job.title}</Typography><Typography component="h1" variant="h3" fontWeight={850} mt={1}>{mode === 'signup' ? 'Sign up to apply.' : 'Welcome back.'}</Typography><Typography className="career-muted" variant="body2" mt={1} mb={3}>{mode === 'signup' ? <>Create your candidate account to apply for <strong>{job.title}</strong> ({jobIdCode(job)}). Your information is kept confidential.</> : <>Sign in to continue your application for <strong>{job.title}</strong> ({jobIdCode(job)}).</>}</Typography><Card className="career-application-card" sx={{ mt: 2 }}><CardContent sx={{ p: { xs: 2.5, md: 4 } }}>{!signedUp ? mode === 'signup' ? <Stack gap={2.5}>{errors.form && <Alert severity="error">{errors.form}</Alert>}<TextField required fullWidth label="Full name" value={name} onChange={e => setName(e.target.value)} error={Boolean(errors.name)} helperText={errors.name} placeholder="Enter your full name" /><TextField required fullWidth label="Email address" type="email" value={email} onChange={e => setEmail(e.target.value)} error={Boolean(errors.email)} helperText={errors.email} placeholder="you@example.com" /><TextField required fullWidth label="Password" type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} error={Boolean(errors.password)} helperText={errors.password || (password.length > 0 ? 'e.g. Astron@_#062e41' : 'Must include letters, numbers and special characters')} InputProps={{ endAdornment: <Button size="small" onClick={() => setShowPassword(!showPassword)} sx={{ minWidth: 0, color: 'rgba(224,236,244,.6)' }}>{showPassword ? 'Hide' : 'Show'}</Button> }} /><Box sx={{ display: 'flex', gap: 1, mt: -1 }}>{['Letters', 'Numbers', 'Special'].map(req => { const ok = req === 'Letters' ? hasLetters(password) : req === 'Numbers' ? hasNumbers(password) : hasSpecial(password); return <Chip key={req} label={req} size="small" sx={{ height: 22, fontSize: 11, fontWeight: 600, bgcolor: ok ? 'rgba(38,156,204,.12)' : 'rgba(224,236,244,.08)', color: ok ? ACCENT : 'rgba(224,236,244,.5)', border: `1px solid ${ok ? 'rgba(38,156,204,.3)' : 'rgba(224,236,244,.15)'}`, transition: 'all .2s' }} />; })}</Box><TextField required fullWidth label="Confirm password" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} error={Boolean(errors.confirmPassword)} helperText={errors.confirmPassword} /><Box sx={{ border: '1px solid rgba(224,236,244,.15)', borderRadius: 2, p: 2, bgcolor: 'rgba(38,156,204,.04)' }}><Typography variant="caption" className="career-muted">By creating an account you agree to Astron's candidate privacy notice. We use your data only for recruitment purposes.</Typography></Box><Button className="career-primary" fullWidth size="large" sx={{ mt: 1 }} onClick={handleSignup}>Create account & continue</Button><Stack direction="row" justifyContent="center" gap={0.5} mt={1}><Typography variant="body2" className="career-muted">Already have an account?</Typography><Button className="career-text-button" size="small" onClick={() => { setErrors({}); setMode('signin'); }}>Sign in</Button></Stack></Stack> : <Stack gap={2.5}><TextField required fullWidth label="Email address" type="email" value={signinEmail} onChange={e => setSigninEmail(e.target.value)} error={Boolean(signinErrors.email)} helperText={signinErrors.email} placeholder="you@example.com" /><TextField required fullWidth label="Password" type={showSigninPassword ? 'text' : 'password'} value={signinPassword} onChange={e => setSigninPassword(e.target.value)} error={Boolean(signinErrors.password)} helperText={signinErrors.password || 'Enter your password'} InputProps={{ endAdornment: <Button size="small" onClick={() => setShowSigninPassword(!showSigninPassword)} sx={{ minWidth: 0, color: 'rgba(224,236,244,.6)' }}>{showSigninPassword ? 'Hide' : 'Show'}</Button> }} /><Button className="career-primary" fullWidth size="large" sx={{ mt: 1 }} onClick={handleSignin}>Sign in & start application</Button><Stack direction="row" justifyContent="center" gap={0.5} mt={1}><Typography variant="body2" className="career-muted">Don't have an account?</Typography><Button className="career-text-button" size="small" onClick={() => { setSigninErrors({}); setMode('signup'); }}>Create one</Button></Stack></Stack> : <Stack gap={2} alignItems="center" sx={{ py: 3 }}><Box sx={{ width: 64, height: 64, borderRadius: '50%', bgcolor: 'rgba(38,156,204,.1)', display: 'grid', placeItems: 'center', mb: 1 }}><CheckCircleRoundedIcon sx={{ color: ACCENT, fontSize: 40 }} /></Box><Typography variant="h5" fontWeight={800}>{mode === 'signup' ? 'Account created successfully!' : 'Signed in successfully!'}</Typography><Typography className="career-muted" variant="body2" textAlign="center">Welcome, <strong>{mode === 'signup' ? name : signinEmail}</strong>. Your candidate account is ready. Click below to start your application for <strong>{job.title}</strong>.</Typography><Button className="career-primary" fullWidth size="large" sx={{ mt: 2 }} component={Link} to={`/careers/apply/${job.id}`}>Start application</Button></Stack>}</CardContent></Card></Container></Box>; }

export function CareersFaq() { return <Box className="career-shell"><Container maxWidth="md" sx={darkSection}><Typography className="career-label" variant="overline">CANDIDATE HELP</Typography><Typography component="h1" variant="h2" sx={{ fontSize: { xs: 40, md: 58 }, mt: 1 }}>Questions, answered.</Typography><Stack gap={1.5} mt={4}>{faq.map(([q, a]) => <Accordion key={q} className="career-faq"><AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}><Typography fontWeight={800}>{q}</Typography></AccordionSummary><AccordionDetails><Typography className="career-muted">{a}</Typography></AccordionDetails></Accordion>)}</Stack></Container></Box>; }
export function LifeAtAstron() { return <Box className="career-shell"><Container maxWidth="xl" sx={darkSection}><Grid container spacing={5} alignItems="center"><Grid size={{ xs: 12, md: 7 }}><Typography className="career-label" variant="overline">LIFE AT ASTRON</Typography><Typography component="h1" sx={{ fontWeight: 850, fontSize: { xs: 44, md: 70 }, lineHeight: .98, maxWidth: 840, mt: 1 }}>A place for thoughtful people to do their best work.</Typography><Typography className="career-muted" sx={{ mt: 2.5, maxWidth: 560, fontSize: 17, lineHeight: 1.75 }}>Direct conversations, real ownership and space to go deep — in the office or remote across India.</Typography><Button component={Link} to="/careers/jobs" className="career-primary" size="large" sx={{ mt: 4 }} endIcon={<ArrowOutwardRoundedIcon />}>See open roles</Button></Grid><Grid size={{ xs: 12, md: 5 }}><Box className="career-editorial"><Box className="editorial-img" sx={{ backgroundImage: 'url(/careers/frame-tall.jpg)' }} /><Box className="editorial-badge"><Typography className="career-label" variant="caption">BENGALURU · MUMBAI · REMOTE</Typography><Typography variant="body2" fontWeight={700} mt={.5}>One team, three ways of working.</Typography></Box></Box></Grid></Grid><Grid container spacing={2} mt={4}>{[['How we work', 'Direct, kind and rigorous. We bring different disciplines together early.'], ['How we grow', 'Feedback, learning time and real opportunities to take ownership.'], ['How we connect', 'Intentional collaboration across our offices and remote teams.']].map(([title, copy]) => <Grid key={title} size={{ xs: 12, md: 4 }}><Box className="career-value"><Typography variant="h5" fontWeight={800}>{title}</Typography><Typography className="career-muted" mt={1}>{copy}</Typography></Box></Grid>)}</Grid></Container></Box>; }

/* Invisible LinkedIn OAuth relay. LinkedIn redirects the popup to the site root
   with ?code=...&state=...; this gate replays the query into the wizard window
   and closes the popup. Rendered on the home route so the root URL stays clean. */
export function LinkedInGate() {
  const [params] = useSearchParams();
  const code = params.get('code');
  const state = params.get('state');
  const setup = params.get('linkedin') === 'setup' && !code;
  const isLinkedInRedirect = Boolean(code) && (Boolean(state) || params.get('error') !== null || window.location.search.includes('code='));
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!code || done) return;
    if (window.opener && window.opener !== window) {
      window.opener.postMessage({ source: 'astron-linkedin-oauth', code, state }, window.location.origin);
    }
    setDone(true);
    window.close();
  }, [code, state, done]);
  if (setup) {
    return createPortal(
      <Box sx={{ position: 'fixed', inset: 0, bgcolor: 'rgba(5,39,55,.96)', display: 'grid', placeItems: 'center', zIndex: 4000, color: '#c8e8f6', overflow: 'auto' }}>
        <Box sx={{ maxWidth: 560, p: 4 }}>
          <Stack direction="row" alignItems="center" gap={1.5} mb={2}><LinkedInIcon sx={{ color: ACCENT, fontSize: 32 }} /><Typography variant="h5" fontWeight={850}>Connect LinkedIn in 3 steps</Typography></Stack>
          <Typography className="career-muted" variant="body2" mb={2.5}>One-time setup that wires this button to LinkedIn's sign-in consent screen. Until then, clicking the button takes candidates to real LinkedIn Jobs instead of pre-filling the form.</Typography>
          <Stack gap={1.5}>
            {[
              ['1', 'Create an app', "Go to linkedin.com/developers/apps → Create app. Link it to any company page (or create one)."],
              ['2', 'Add the product & redirect', 'Request the "Sign In with LinkedIn using OpenID Connect" product. Under Auth, add this exact redirect URL:'],
              ['3', 'Create the .env file', 'In the Astron-Website folder, create a file named .env.local with these two lines, then restart the dev server:'],
            ].map(([n, t, d]) => <Stack key={n} direction="row" gap={2}><Box sx={{ width: 30, height: 30, borderRadius: '50%', bgcolor: 'rgba(38,156,204,.12)', border: '1px solid rgba(38,156,204,.3)', display: 'grid', placeItems: 'center', fontWeight: 900, flexShrink: 0 }}>{n}</Box><Box><Typography fontWeight={800}>{t}</Typography><Typography className="career-muted" variant="body2" mt={0.5}>{d}</Typography></Box></Stack>)}
          </Stack>
          <Box component="pre" sx={{ mt: 2, mb: 2, p: 2, bgcolor: 'rgba(38,156,204,.06)', border: '1px solid rgba(38,156,204,.2)', borderRadius: 2, fontSize: 12.5, overflowX: 'auto', fontFamily: 'monospace' }}>{`VITE_LINKEDIN_CLIENT_ID=your_client_id
VITE_LINKEDIN_CLIENT_SECRET=your_client_secret

# Redirect URL for step 2:
${window.location.origin}/`}</Box>
          <Typography className="career-muted" variant="caption" display="block">Notes: use http (not https) for local dev, keep the URL exactly as registered, and LinkedIn apps start in sandbox mode — only test accounts listed in the app can sign in until review.</Typography>
          <Stack direction="row" gap={1.5} mt={3} justifyContent="flex-end" flexWrap="wrap"><Button className="career-outline" href="https://www.linkedin.com/developers/apps" target="_blank" rel="noopener noreferrer">Open linkedin.com/developers</Button><Button className="career-outline" href={buildLinkedInJobsUrl('')} target="_blank" rel="noopener noreferrer">Open LinkedIn Jobs</Button><Button className="career-primary" onClick={() => window.close()}>Done</Button></Stack>
        </Box>
      </Box>,
      document.body,
    );
  }
  if (!isLinkedInRedirect) return null;
  return createPortal(
    <Box sx={{ position: 'fixed', inset: 0, bgcolor: 'rgba(5,39,55,.92)', display: 'grid', placeItems: 'center', zIndex: 4000, color: '#c8e8f6' }}>
      <Box sx={{ textAlign: 'center' }}>
        <CircularProgress sx={{ color: ACCENT, mb: 2 }} />
        <Typography fontWeight={800}>Completing LinkedIn connection…</Typography>
        <Typography variant="body2" className="career-muted" mt={1}>You can close this window if it does not close by itself.</Typography>
      </Box>
    </Box>,
    document.body,
  );
}
