import { useMemo, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { Box, Button, Chip, Container, Grid, Stack, Typography } from '@mui/material';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import { useGetJobsQuery } from '../server/client';
import type { Job } from '../redux/store';
import { jobIdCode } from '../pages/CareersPlatform';
import { Reveal, SectionHeading, TiltCard, MagneticButton, AnimatedNumber, ParallaxImage, useInView, usePrefersReducedMotion } from './CareersPrimitives';

export { Reveal, SectionHeading, TiltCard, MagneticButton, AnimatedNumber, ParallaxImage, useInView, usePrefersReducedMotion } from './CareersPrimitives';

/* ================================================================== */
/* 1. LIVING "WHY ASTRON" CARDS                                        */
/* ================================================================== */
const whyCards = [
  { title: 'Meaningful impact', copy: 'Take on complex work with a real point of view.', img: '/careers/culture-1.jpg', imgHi: '/careers/astron-impact.jpg', video: '/videos/meaningful-impact.mp4', caption: 'Build things that matter.' },
  { title: 'Craft with care', copy: 'Ship thoughtfully, learn openly and raise the bar together.', img: '/careers/culture-2.jpg', imgHi: '/careers/astron-craft.jpg', video: '/videos/craft-with-care.mp4', caption: 'Sweat the details. Ship with purpose.' },
  { title: 'Growth in motion', copy: 'Build skills, change lanes and be trusted with ownership.', img: '/careers/culture-3.jpg', imgHi: '/careers/astron-growth.jpg', video: '/videos/growth.mp4', caption: 'Your career shouldn’t stand still.' },
];

/* CardVideo — cinematic background video for the Why Astron cards.      */
/* The still image (.why-img) always renders underneath as the poster;   */
/* the video fades in only once it can play, so a missing or failed      */
/* file degrades silently to the still image (no broken UI). The video   */
/* mounts only when the card approaches the viewport, on any viewport    */
/* size, and never for reduced-motion users.                             */
function CardVideo({ src, poster }: { src: string; poster: string }) {
  const reduced = usePrefersReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>(0.2);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const show = !reduced && inView && !failed;
  return (
    <div ref={ref} className="card-video-host" aria-hidden="true">
      {show && (
        <video
          className={`card-video ${ready ? 'is-ready' : ''}`}
          src={src}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          tabIndex={-1}
          onCanPlay={() => setReady(true)}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

export function WhyAstronLiving() {
  return (
    <Box className="career-soft sec-why">
      <Container maxWidth="xl" sx={{ py: { xs: 7, md: 10 } }}>
        <SectionHeading label="WHY ASTRON" title={<>Ambition is better when it has room to breathe.</>} />
        <Grid container spacing={3} mt={3}>
          {whyCards.map((card, i) => (
            <Grid size={{ xs: 12, md: 4 }} key={card.title}>
              <Reveal delay={i * 130}>
                <TiltCard className="why-card">
                  <div className="why-media"><div className="why-img" style={{ backgroundImage: `url(${card.img})` }} /><div className="why-img-hi" style={{ backgroundImage: `url(${card.imgHi})` }} aria-hidden="true" />{card.video && <CardVideo src={card.video} poster={card.imgHi} />}<div className="why-sheen" /></div>
                  <div className="why-body">
                    <Typography className="career-label">0{i + 1}</Typography>
                    <Typography variant="h5" fontWeight={800} mt={1.5}>{card.title}</Typography>
                    <Typography className="career-muted" mt={1}>{card.copy}</Typography>
                    <Typography className="why-caption">“{card.caption}”</Typography>
                  </div>
                </TiltCard>
              </Reveal>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
}

/* ================================================================== */
/* 2. AI "FIND YOUR ASTRON FIT"                                        */
/* ================================================================== */
const fitSkills = ['React', 'TypeScript', 'JavaScript', 'Node.js', 'Python', 'PostgreSQL', 'Cloud', 'System Design', 'Figma', 'Testing', 'Automation', 'AI / ML'];
const fitInterest = ['Building products', 'AI & machine learning', 'Design & experience', 'Quality & reliability', 'Working with people'];
const fitTech = ['React / TypeScript', 'Node.js', 'Python', 'SQL databases', 'Cloud platforms', 'Design tools'];
const fitLevels = ['Fresher', '1–3 years', '3–6 years', '5+ years'];
const fitRoleType = ['Individual contributor', 'Team leadership', 'Not sure yet'];

function FitSection() {
  const jobsQuery = useGetJobsQuery();
  const jobs = jobsQuery.data ?? [];
  const [step, setStep] = useState(0);
  const [skills, setSkills] = useState<string[]>([]);
  const [interest, setInterest] = useState('');
  const [tech, setTech] = useState<string[]>([]);
  const [level, setLevel] = useState('');
  const [roleType, setRoleType] = useState('');
  const done = step >= 5;

  const toggle = (list: string[], setList: (v: string[]) => void, v: string) =>
    setList(list.includes(v) ? list.filter(x => x !== v) : [...list, v]);

  const results = useMemo(() => {
    if (!done) return [];
    const profile = [...skills, ...tech].map(s => s.toLowerCase());
    const interestWords = interest.toLowerCase();
    const scored = jobs.map(job => {
      const jobSkills = (job.skills ?? []).map(s => s.toLowerCase());
      const matched = jobSkills.filter(s => profile.some(p => s.includes(p) || p.includes(s)));
      const words = `${job.title} ${job.description} ${job.team}`.toLowerCase();
      const interestHit = interest && (words.includes(interestWords.split(' ')[0]) || jobSkills.some(s => interestWords.includes(s)));
      const levelIdx = fitLevels.indexOf(level);
      const jobIdx = job.experienceLevel ? fitLevels.indexOf(job.experienceLevel) : -1;
      const levelFit = levelIdx >= 0 && jobIdx >= 0 ? (levelIdx === jobIdx ? 2 : Math.abs(levelIdx - jobIdx) === 1 ? 1 : 0) : 1;
      const base = 42 + matched.length * 14 + (interestHit ? 10 : 0) + levelFit * 8;
      const score = Math.min(94, base);
      const strong = jobSkills.filter(s => matched.includes(s));
      const improve = jobSkills.filter(s => !matched.includes(s)).slice(0, 3);
      return { job, score, strong, improve };
    });
    return scored.sort((a, b) => b.score - a.score).slice(0, 3);
  }, [done, jobs, skills, tech, interest, level]);

  const choiceChips = (options: string[], selected: string[] | string, onPick: (v: string) => void, multi: boolean) => (
    <Stack direction="row" gap={1} flexWrap="wrap" useFlexGap>
      {options.map(opt => {
        const active = multi ? (selected as string[]).includes(opt) : selected === opt;
        return (
          <Box key={opt} component="button" type="button" className={`fit-chip ${active ? 'is-active' : ''}`} onClick={() => onPick(opt)}>
            {opt}
          </Box>
        );
      })}
    </Stack>
  );

  const questions = [
    { q: 'What are your strongest skills?', el: choiceChips(fitSkills, skills, v => toggle(skills, setSkills, v), true) },
    { q: 'What type of work interests you?', el: choiceChips(fitInterest, interest, v => setInterest(v), false) },
    { q: 'Which technologies do you work with?', el: choiceChips(fitTech, tech, v => toggle(tech, setTech, v), true) },
    { q: 'What is your experience level?', el: choiceChips(fitLevels, level, v => setLevel(v), false) },
    { q: 'What type of role are you looking for?', el: choiceChips(fitRoleType, roleType, v => setRoleType(v), false) },
  ];

  return (
    <Box className="sec-fit">
      <Container maxWidth="lg" sx={{ py: { xs: 7, md: 10 } }}>
        <SectionHeading center label="GUIDED DISCOVERY" title={<>Find Your Astron&nbsp;Fit</>} sub="Discover the opportunities that match the way you think, build and grow." />
        <Reveal delay={120}>
          <Box className="fit-panel">
            {!done ? (
              <>
                <Stack direction="row" alignItems="center" gap={1.5} mb={3}>
                  <AutoAwesomeRoundedIcon sx={{ color: '#4fb3da' }} />
                  <Box sx={{ flex: 1 }}>
                    <Box className="fit-progress"><Box className="fit-progress-fill" style={{ width: `${(step / 5) * 100}%` }} /></Box>
                  </Box>
                  <Typography className="career-label" variant="caption">{step + 1} / 5</Typography>
                </Stack>
                <Typography variant="h5" fontWeight={800} mb={2.5}>{questions[step].q}</Typography>
                {questions[step].el}
                <Stack direction="row" justifyContent="space-between" alignItems="center" mt={4}>
                  <Button className="career-text-button" disabled={step === 0} onClick={() => setStep(s => s - 1)}>Back</Button>
                  <Button className="career-primary" onClick={() => setStep(s => s + 1)}>Continue</Button>
                </Stack>
              </>
            ) : (
              <>
                <Stack direction="row" alignItems="center" gap={1.5} mb={1}>
                  <AutoAwesomeRoundedIcon sx={{ color: '#4fb3da' }} />
                  <Typography className="career-label">YOUR ASTRON FIT</Typography>
                </Stack>
                <Typography variant="body2" className="career-muted" mb={3}>
                  A guided reflection based on your answers — a starting point for discovery, not a hiring prediction.
                </Typography>
                <Grid container spacing={2.5}>
                  {results.map(({ job, score, strong, improve }, i) => (
                    <Grid size={{ xs: 12, md: 4 }} key={job.id}>
                      <Box className="fit-result" style={{ '--fit-delay': `${i * 120}ms` } as CSSProperties}>
                        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1}>
                          <Box>
                            <Typography fontWeight={800}>{job.title}</Typography>
                            <Typography className="career-muted" variant="caption">{job.team} · {job.location}</Typography>
                          </Box>
                          <Box className="fit-score"><AnimatedNumber value={score} suffix="%" /></Box>
                        </Stack>
                        <Typography className="career-label" variant="caption" mt={2} display="block">skill alignment</Typography>
                        <Stack direction="row" gap={.75} flexWrap="wrap" useFlexGap mt={.75}>
                          {strong.slice(0, 4).map(s => <Chip key={s} size="small" label={s} sx={{ bgcolor: 'rgba(38,156,204,.12)', color: '#4fb3da', border: '1px solid rgba(38,156,204,.3)' }} />)}
                        </Stack>
                        {improve.length > 0 && <>
                          <Typography className="career-muted" variant="caption" mt={1.5} display="block">could improve</Typography>
                          <Stack direction="row" gap={.75} flexWrap="wrap" useFlexGap mt={.5}>
                            {improve.map(s => <Chip key={s} size="small" label={s} variant="outlined" />)}
                          </Stack>
                        </>}
                        <Button component={Link} to={`/careers/jobs/${job.id}`} className="career-text-button" endIcon={<ArrowOutwardRoundedIcon />} sx={{ mt: 2, px: 0 }}>View role</Button>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
                <Stack direction={{ xs: 'column', sm: 'row' }} gap={1.5} mt={4} justifyContent="center">
                  <MagneticButton to="/careers/jobs" endIcon={<ArrowOutwardRoundedIcon />}>EXPLORE MATCHED ROLES</MagneticButton>
                  <MagneticButton variant="outline" onClick={() => { setStep(0); setSkills([]); setInterest(''); setTech([]); setLevel(''); setRoleType(''); }}>Start over</MagneticButton>
                </Stack>
              </>
            )}
          </Box>
        </Reveal>
      </Container>
    </Box>
  );
}

export function AstronFit() { return <FitSection />; }

/* ================================================================== */
/* 3. "A DAY AT ASTRON" — cinematic timeline                           */
/* ================================================================== */
const dayTimeline = [
  { time: '09:00', title: 'Morning Sync', copy: 'The day starts together — priorities surfaced, blockers cleared.', img: '/careers/astron-day-sync.jpg', fallback: '/careers/culture-1.jpg' },
  { time: '11:00', title: 'Deep Work', copy: 'Heads-down focus. Fewer meetings, longer thinking.', img: '/careers/astron-day-deepwork.jpg', fallback: '/careers/frame-2.5.jpg' },
  { time: '13:00', title: 'Team Collaboration', copy: 'Design, engineering and product around one table.', img: '/careers/astron-craft.jpg', fallback: '/careers/culture-2.jpg' },
  { time: '15:00', title: 'Build & Experiment', copy: 'Prototypes over paragraphs — we try things early.', img: '/careers/astron-mission-intelligent.jpg', fallback: '/careers/culture-3.jpg' },
  { time: '18:00', title: 'Demo & Reflect', copy: 'Show the work, share the learning, reset for tomorrow.', img: '/careers/astron-final.jpg', fallback: '/careers/hero-poster.jpg' },
];

export function DayAtAstron() {
  const [active, setActive] = useState(0);
  const current = dayTimeline[active];
  return (
    <Box className="sec-day">
      <Container maxWidth="xl" sx={{ py: { xs: 7, md: 10 } }}>
        <SectionHeading label="LIFE IN MOTION" title="A Day at Astron" sub="From first sync to final demo — one rhythm, five moments." />
        <Grid container spacing={4} mt={3} alignItems="center">
          <Grid size={{ xs: 12, md: 5 }}>
            <Reveal>
              <ParallaxImage src={current.img} fallback={current.fallback} alt={`${current.title} at Astron`} className="day-media">
                <Box className="day-media-caption">
                  <Typography className="career-label" variant="caption">{current.time}</Typography>
                  <Typography fontWeight={800} variant="h6">{current.title}</Typography>
                </Box>
              </ParallaxImage>
            </Reveal>
          </Grid>
          <Grid size={{ xs: 12, md: 7 }}>
            <Box className="day-rail" role="tablist" aria-label="A day at Astron timeline">
              {dayTimeline.map((t, i) => (
                <Reveal key={t.time} delay={i * 90}>
                  <Box
                    component="button"
                    type="button"
                    role="tab"
                    aria-selected={active === i}
                    className={`day-stop ${active === i ? 'is-active' : ''}`}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => setActive(i)}
                  >
                    <span className="day-dot" />
                    <span className="day-time">{t.time}</span>
                    <span className="day-copy">
                      <Typography fontWeight={800} component="span" display="block">{t.title}</Typography>
                      <Typography className="career-muted" variant="body2" component="span">{t.copy}</Typography>
                    </span>
                  </Box>
                </Reveal>
              ))}
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}

/* ================================================================== */
/* 4. CINEMATIC EMPLOYEE STORIES (demo content — no real identities)   */
/* ================================================================== */
const stories = [
  { quote: 'I joined Astron to build products. I stayed because I kept finding new problems worth solving.', role: 'Software Engineer', dept: 'Technology', img: '/careers/astron-impact.jpg', fallback: '/careers/culture-1.jpg' },
  { quote: 'Every review here makes the work better — and makes you better. That loop is addictive.', role: 'Product Designer', dept: 'Experience', img: '/careers/astron-mission-products.jpg', fallback: '/careers/culture-2.jpg' },
  { quote: 'You are trusted with real ownership early. That trust is what turns effort into growth.', role: 'Engineering Lead', dept: 'Technology', img: '/careers/astron-growth.jpg', fallback: '/careers/culture-3.jpg' },
];

export function PeopleStories() {
  return (
    <Box className="sec-stories">
      <Container maxWidth="xl" sx={{ py: { xs: 7, md: 10 } }}>
        <SectionHeading center label="PEOPLE OF ASTRON" title="Meet the People Behind Astron" sub="Voices from the teams building what comes next. (Illustrative stories.)" />
        <Grid container spacing={3} mt={3}>
          {stories.map((s, i) => (
            <Grid size={{ xs: 12, md: 4 }} key={s.role}>
              <Reveal delay={i * 130}>
                <TiltCard className="story-card">
                  <div className="story-media" style={{ backgroundImage: `url(${s.img}), url(${s.fallback})` }} />
                  <div className="story-body">
                    <Typography className="story-quote">“{s.quote}”</Typography>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" mt={3}>
                      <Box>
                        <Typography fontWeight={800} variant="body2">— {s.role}</Typography>
                        <Typography className="career-muted" variant="caption">{s.dept}</Typography>
                      </Box>
                      <Box className="story-play" aria-hidden="true"><PlayArrowRoundedIcon /></Box>
                    </Stack>
                  </div>
                </TiltCard>
              </Reveal>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
}

/* ================================================================== */
/* 5. CHOOSE YOUR MISSION — maps to real job teams/skills              */
/* ================================================================== */
const missions = [
  { id: 'build', label: 'MISSION 01', title: 'Build intelligent systems', layerImg: '/careers/astron-mission-intelligent.jpg', fallbackImg: '/careers/culture-3.jpg', match: (j: Job) => j.team === 'Technology' || (j.skills ?? []).some(s => /python|ai|ml|cloud|node/i.test(s)) },
  { id: 'craft', label: 'MISSION 02', title: 'Create beautiful products', layerImg: '/careers/astron-mission-products.jpg', fallbackImg: '/careers/culture-2.jpg', match: (j: Job) => /design/i.test(j.team) || (j.skills ?? []).some(s => /figma|design|css/i.test(s)) },
  { id: 'solve', label: 'MISSION 03', title: 'Solve complex problems', layerImg: '/careers/astron-mission-problems.jpg', fallbackImg: '/careers/frame-2.5.jpg', match: (j: Job) => /quality|data/i.test(j.team) || (j.skills ?? []).some(s => /test|automation|sql/i.test(s)) },
  { id: 'ground', label: 'MISSION 04', title: 'Break new ground', layerImg: '/careers/astron-final.jpg', fallbackImg: '/careers/culture-1.jpg', match: (j: Job) => /client|business|growth/i.test(j.team) || (j.skills ?? []).some(s => /partner|crm|strategy/i.test(s)) },
];

export function ChooseMission() {
  const jobsQuery = useGetJobsQuery();
  const jobs = jobsQuery.data ?? [];
  const [picked, setPicked] = useState<string | null>(null);
  const mission = missions.find(m => m.id === picked);
  const matched = useMemo(() => (mission ? jobs.filter(j => mission.match(j)).slice(0, 3) : []), [mission, jobs]);

  return (
    <Box className="sec-mission">
      <Container maxWidth="xl" sx={{ py: { xs: 7, md: 10 } }}>
        <SectionHeading label="CAREER DISCOVERY" title="Choose Your Next Mission" sub="Pick the work that pulls you forward — we will show where it lives at Astron today." />
        <Grid container spacing={2.5} mt={3}>
          {missions.map((m, i) => (
            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={m.id}>
              <Reveal delay={i * 100}>
                <Box component="button" type="button" className={`mission-card ${picked === m.id ? 'is-picked' : ''}`} onClick={() => setPicked(m.id)} aria-pressed={picked === m.id}>
                  <span className="mission-media" style={{ backgroundImage: `url(${m.layerImg}), url(${m.fallbackImg})` }} aria-hidden="true" />
                  <Typography className="career-label" variant="caption">{m.label}</Typography>
                  <Typography variant="h6" fontWeight={800} mt={1}>{m.title}</Typography>
                  <Box className="mission-pulse" aria-hidden="true" />
                </Box>
              </Reveal>
            </Grid>
          ))}
        </Grid>
        {mission && (
          <Box className="mission-results" role="region" aria-label="Matched roles">
            <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
              <Typography variant="h6" fontWeight={800}>Open roles aligned with “{mission.title}”</Typography>
              <Button className="career-text-button" onClick={() => setPicked(null)}>Clear</Button>
            </Stack>
            <Grid container spacing={2.5} mt={1}>
              {matched.map(job => (
                <Grid size={{ xs: 12, md: 4 }} key={job.id}>
                  <Box className="mission-job">
                    <Typography className="career-muted" variant="caption">{jobIdCode(job)}</Typography>
                    <Typography fontWeight={800} mt={.5}>{job.title}</Typography>
                    <Typography className="career-muted" variant="body2" mt={.5}>{job.location} · {job.workMode}</Typography>
                    <Stack direction="row" gap={.75} flexWrap="wrap" useFlexGap mt={1.5}>
                      {(job.skills ?? []).slice(0, 3).map(s => <Chip key={s} size="small" label={s} />)}
                    </Stack>
                    <Button component={Link} to={`/careers/jobs/${job.id}`} className="career-text-button" endIcon={<ArrowOutwardRoundedIcon />} sx={{ mt: 1.5, px: 0 }}>View & apply</Button>
                  </Box>
                </Grid>
              ))}
              {!matched.length && <Grid size={12}><Typography className="career-muted">No live roles match this mission right now — check the full listing.</Typography></Grid>}
            </Grid>
            <MagneticButton to="/careers/jobs" variant="outline" sx={{ mt: 3 }} endIcon={<ArrowOutwardRoundedIcon />}>Browse all openings</MagneticButton>
          </Box>
        )}
      </Container>
    </Box>
  );
}

/* ================================================================== */
/* 6. ASTRON UNIVERSE — elegant node visualization                     */
/* ================================================================== */
const universeNodes = [
  { id: 'ai', label: 'AI / ML', x: 50, y: 8, info: 'Applied intelligence woven into product and platform work.' },
  { id: 'astron', label: 'ASTRON', x: 50, y: 50, core: true, info: 'One team across strategy, design and technology.' },
  { id: 'eng', label: 'Engineering', x: 12, y: 50, info: 'Product engineering, platform and infrastructure.' },
  { id: 'product', label: 'Product', x: 88, y: 50, info: 'Discovery, delivery and product leadership.' },
  { id: 'people', label: 'People', x: 50, y: 92, info: 'Talent, growth and the human side of Astron.' },
  { id: 'qa', label: 'QA', x: 26, y: 78, info: 'Quality engineering, automation and reliability.' },
  { id: 'design', label: 'Design', x: 74, y: 78, info: 'Product design, research and systems.' },
];
const universeLinks: Array<[string, string]> = [['ai', 'astron'], ['eng', 'astron'], ['product', 'astron'], ['people', 'astron'], ['qa', 'people'], ['design', 'people']];

export function AstronUniverse() {
  const [selected, setSelected] = useState<string | null>(null);
  const node = universeNodes.find(n => n.id === selected);
  const byId = (id: string) => universeNodes.find(n => n.id === id)!;
  return (
    <Box className="sec-universe">
      <Container maxWidth="lg" sx={{ py: { xs: 7, md: 10 } }}>
        <SectionHeading center label="THE ECOSYSTEM" title="Explore Astron" sub="The disciplines that orbit one mission. Hover to feel the field, click to explore." />
        <Reveal delay={100}>
          <Box className="universe-field">
            <div className="universe-backdrop" style={{ backgroundImage: 'url(/careers/astron-universe.jpg), url(/careers/frame-2.5.jpg)' }} aria-hidden="true" />
            <svg className="universe-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {universeLinks.map(([a, b], i) => {
                const na = byId(a), nb = byId(b);
                return <line key={i} x1={na.x} y1={na.y} x2={nb.x} y2={nb.y} vectorEffect="non-scaling-stroke" />;
              })}
            </svg>
            {universeNodes.map(n => (
              <button
                key={n.id}
                type="button"
                className={`universe-node ${n.core ? 'is-core' : ''} ${selected === n.id ? 'is-selected' : ''}`}
                style={{ left: `${n.x}%`, top: `${n.y}%` }}
                onClick={() => setSelected(n.id)}
                aria-pressed={selected === n.id}
              >
                {n.label}
              </button>
            ))}
            {node && (
              <Box className="universe-info" role="status">
                <Typography className="career-label" variant="caption">{node.label.toUpperCase()}</Typography>
                <Typography variant="body2" mt={.5}>{node.info}</Typography>
              </Box>
            )}
          </Box>
        </Reveal>
      </Container>
    </Box>
  );
}

/* ================================================================== */
/* 7. BANGALORE OFFICE EXPERIENCE                                      */
/* ================================================================== */
const officeHotspots = [
  { id: 'workspace', label: 'Workspace', x: 30, y: 42, copy: 'Focus-first desks and quiet zones for deep work.' },
  { id: 'innovation', label: 'Innovation', x: 62, y: 30, copy: 'Prototype walls and whiteboards for fast ideas.' },
  { id: 'collab', label: 'Collaboration', x: 52, y: 62, copy: 'Open bays where disciplines pair daily.' },
  { id: 'breakout', label: 'Breakout', x: 78, y: 70, copy: 'Informal corners for coffee and conversation.' },
];

export function BangaloreOffice() {
  const [hot, setHot] = useState<string | null>(null);
  const active = officeHotspots.find(h => h.id === hot);
  return (
    <Box className="sec-office">
      <Container maxWidth="xl" sx={{ py: { xs: 7, md: 10 } }}>
        <SectionHeading label="THE LOCATION" title={<>Bangalore</>} sub="Where ideas become products." />
        <Reveal delay={100}>
          <ParallaxImage src="/careers/astron-office.jpg" fallback="/careers/culture-3.jpg" alt="Astron office workspace" className="office-media">
            {officeHotspots.map(h => (
              <button
                key={h.id}
                type="button"
                className={`office-hotspot ${hot === h.id ? 'is-active' : ''}`}
                style={{ left: `${h.x}%`, top: `${h.y}%` }}
                onMouseEnter={() => setHot(h.id)}
                onMouseLeave={() => setHot(null)}
                onClick={() => setHot(hot === h.id ? null : h.id)}
                aria-label={`${h.label} — ${h.copy}`}
              >
                <span className="hotspot-ping" aria-hidden="true" /><span className="hotspot-core" aria-hidden="true" />
              </button>
            ))}
            {active && (
              <Box className="office-panel" role="status">
                <Typography className="career-label" variant="caption">{active.label.toUpperCase()}</Typography>
                <Typography variant="body2" mt={.5}>{active.copy}</Typography>
              </Box>
            )}
          </ParallaxImage>
        </Reveal>
      </Container>
    </Box>
  );
}

/* ================================================================== */
/* 8. CAREER PROGRESSION SIMULATOR                                     */
/* ================================================================== */
const growthPath = [
  { stage: 'Junior Engineer', resp: 'Learn the codebase, ship guided changes, absorb review feedback fast.', skills: 'Fundamentals, curiosity, communication', projects: 'Scoped features with close mentorship' },
  { stage: 'Engineer', resp: 'Own features end to end and collaborate across disciplines.', skills: 'System fluency, testing, product sense', projects: 'Full features and service improvements' },
  { stage: 'Senior Engineer', resp: 'Lead technical design, review deeply, unblock the team.', skills: 'Architecture, mentoring, tradeoff judgment', projects: 'Cross-team initiatives' },
  { stage: 'Tech Lead', resp: 'Set direction, grow engineers, own delivery quality.', skills: 'Leadership, planning, stakeholder work', projects: 'Team-level strategy and execution' },
  { stage: 'Engineer Lead', resp: 'Shape org-level outcomes, multiply teams, steward culture.', skills: 'Vision, coaching, organizational design', projects: 'Portfolio and people growth' },
];

export function GrowthPath() {
  const [stage, setStage] = useState(1);
  const s = growthPath[stage];
  return (
    <Box className="sec-growth career-soft">
      <Container maxWidth="lg" sx={{ py: { xs: 7, md: 10 } }}>
        <SectionHeading label="POTENTIAL GROWTH PATH" title={<>Your Growth Path</>} sub="Example career progression — every journey at Astron is shaped by the person living it." />
        <Reveal delay={100}>
          <Stack direction="row" gap={1} flexWrap="wrap" useFlexGap mt={3} className="growth-steps" role="tablist" aria-label="Example career progression">
            {growthPath.map((g, i) => (
              <Box
                key={g.stage}
                component="button"
                type="button"
                role="tab"
                aria-selected={stage === i}
                className={`growth-step ${stage === i ? 'is-active' : ''} ${i < stage ? 'is-past' : ''}`}
                onClick={() => setStage(i)}
              >
                <span className="growth-idx">0{i + 1}</span>{g.stage}
              </Box>
            ))}
          </Stack>
        </Reveal>
        <Reveal delay={140}>
          <Box className="growth-detail" mt={3}>
            <ParallaxImage src="/careers/astron-growthpath.jpg" fallback="/careers/culture-3.jpg" alt="Example career progression at Astron" className="growth-media" />
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 4 }}><Typography className="career-label" variant="caption">EXAMPLE RESPONSIBILITIES</Typography><Typography mt={1}>{s.resp}</Typography></Grid>
              <Grid size={{ xs: 12, md: 4 }}><Typography className="career-label" variant="caption">SKILLS THAT GROW</Typography><Typography mt={1}>{s.skills}</Typography></Grid>
              <Grid size={{ xs: 12, md: 4 }}><Typography className="career-label" variant="caption">TYPES OF PROJECTS</Typography><Typography mt={1}>{s.projects}</Typography></Grid>
            </Grid>
            <Stack direction="row" alignItems="center" gap={1} mt={3}>
              <TrendingUpRoundedIcon sx={{ color: '#4fb3da' }} />
              <Typography variant="caption" className="career-muted">Illustrative example — not a guaranteed or fixed timeline.</Typography>
            </Stack>
          </Box>
        </Reveal>
      </Container>
    </Box>
  );
}

/* ================================================================== */
/* 9. TECHNOLOGY WALL                                                  */
/* ================================================================== */
const techWall = [
  { name: 'React', copy: 'Interfaces for product surfaces across Astron.', areas: 'Engineering · Product' },
  { name: 'TypeScript', copy: 'Type-safe foundations for shared code.', areas: 'Engineering' },
  { name: 'Node.js', copy: 'Services and tooling behind our platforms.', areas: 'Engineering · Platform' },
  { name: 'Python', copy: 'Automation, data and applied AI work.', areas: 'AI / ML · Automation' },
  { name: 'PostgreSQL', copy: 'Relational backbone for product data.', areas: 'Engineering · Data' },
  { name: 'AI / ML', copy: 'Applied models in product and internal tooling.', areas: 'AI / ML' },
  { name: 'Cloud', copy: 'Deployment and scaling for modern workloads.', areas: 'Platform' },
  { name: 'Automation', copy: 'CI, quality gates and workflow tooling.', areas: 'QA · Platform' },
];

export function TechnologyWall() {
  const [active, setActive] = useState<string | null>(null);
  const t = techWall.find(x => x.name === active);
  return (
    <Box className="sec-tech">
      <Container maxWidth="lg" sx={{ py: { xs: 7, md: 10 } }}>
        <SectionHeading center label="THE TECHNOLOGY BEHIND ASTRON" title="Built With" sub="A representative view of the tools in our ecosystem. Hover to explore." />
        <Reveal delay={60}>
          <ParallaxImage src="/careers/astron-techwall.jpg" fallback="/careers/frame-2.5.jpg" alt="Engineering workspace at Astron" className="tech-media" />
        </Reveal>
        <Reveal delay={100}>
          <Box className="tech-wall" mt={3}>
            {techWall.map(x => (
              <Box
                key={x.name}
                component="button"
                type="button"
                className={`tech-chip-lg ${active === x.name ? 'is-active' : ''}`}
                onMouseEnter={() => setActive(x.name)}
                onMouseLeave={() => setActive(null)}
                onClick={() => setActive(active === x.name ? null : x.name)}
                style={{ animationDelay: `${techWall.indexOf(x) * 90}ms` } as CSSProperties}
              >
                {x.name}
              </Box>
            ))}
          </Box>
        </Reveal>
        {t && (
          <Box className="tech-info" role="status">
            <Typography fontWeight={800}>{t.name}</Typography>
            <Typography className="career-muted" variant="body2" mt={.5}>“{t.copy}”</Typography>
            <Typography className="career-label" variant="caption" mt={1} display="block">{t.areas}</Typography>
          </Box>
        )}
      </Container>
    </Box>
  );
}

/* ================================================================== */
/* 10. FINAL JOIN ASTRON                                               */
/* ================================================================== */
export function JoinAstronFinal() {
  return (
    <Box className="career-final career-final-media sec-join">
      <Box className="career-final-bg" sx={{ backgroundImage: 'url(/careers/astron-final.jpg), url(/careers/hero-poster.jpg)' }} aria-hidden="true" />
      <Box className="join-particles" aria-hidden="true">
        {[...Array(9)].map((_, i) => <span key={i} className="join-particle" style={{ left: `${(i * 11 + 7) % 96}%`, animationDelay: `${i * 1.4}s` }} />)}
      </Box>
      <Container maxWidth="xl" sx={{ py: { xs: 9, md: 14 }, textAlign: 'center', position: 'relative', zIndex: 1 }}>
        <Reveal>
          <Typography className="career-label" variant="overline">YOUR NEXT CHAPTER</Typography>
          <Typography component="h2" sx={{ fontSize: { xs: 38, md: 62 }, fontWeight: 850, mt: 1, letterSpacing: '-.045em' }}>Ready for your next mission?</Typography>
          <Typography className="career-muted" sx={{ fontSize: 18, mt: 1.5 }}>Bring your curiosity. Build what comes next.</Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} gap={2} justifyContent="center" mt={4.5}>
            <MagneticButton to="/careers/jobs" endIcon={<ArrowOutwardRoundedIcon />}>EXPLORE OPENINGS</MagneticButton>
            <MagneticButton variant="outline" to="/careers/jobs">FIND YOUR ASTRON FIT</MagneticButton>
          </Stack>
        </Reveal>
      </Container>
    </Box>
  );
}

/* ================================================================== */
/* 11. APPLICATION JOURNEY — general informational visualization        */
/* ================================================================== */
/* This is an overview of the typical hiring process, NOT candidate-    */
/* specific progress. Real per-candidate status remains the existing    */
/* tracker above (Applied → Reviewed → Processing), driven by stored    */
/* application data.                                                    */
const journeyStages = [
  { title: 'Application Submitted', copy: 'You share your profile, resume and motivation for the role.' },
  { title: 'Resume Screening', copy: 'Our talent team reviews applications against the role requirements.' },
  { title: 'Technical Assessment', copy: 'A practical exercise relevant to the role you applied for.' },
  { title: 'Technical Interview', copy: 'A deeper conversation about your craft with the hiring team.' },
  { title: 'Team Discussion', copy: 'Meet the people you would work with and explore mutual fit.' },
  { title: 'Offer', copy: 'If it is a match, we align on the details and welcome you aboard.' },
];

export function ApplicationJourney() {
  return (
    <Box component="section" className="journey-section" aria-label="Typical hiring journey at Astron">
      <Reveal>
        <ParallaxImage src="/careers/astron-journey.jpg" fallback="/careers/hero-poster.jpg" alt="Reviewing a career opportunity at Astron" className="journey-media" />
        <Typography className="career-label" variant="overline">THE ROAD AHEAD</Typography>
        <Typography variant="h5" fontWeight={800} mt={.5}>Our typical hiring journey</Typography>
        <Typography className="career-muted" variant="body2" mt={.75} sx={{ maxWidth: 680, lineHeight: 1.7 }}>
          Every role is a little different, but most candidates move through six stages. This overview is general information about our process — your personal progress is shown above.
        </Typography>
      </Reveal>
      <Reveal delay={120}>
        <Box className="journey-rail" component="ol">
          {journeyStages.map((s, i) => (
            <Box key={s.title} className="journey-stage" component="li" sx={{ '--stagger': `${i * 90}ms` } as CSSProperties}>
              <span className="journey-node" aria-hidden="true">{i + 1}</span>
              <Box className="journey-text">
                <Typography fontWeight={800} variant="body2">{s.title}</Typography>
                <Typography className="career-muted journey-copy" variant="caption">{s.copy}</Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </Reveal>
    </Box>
  );
}
