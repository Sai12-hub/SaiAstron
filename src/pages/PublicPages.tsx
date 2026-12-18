// @ts-nocheck

import { useEffect, useState } from 'react';
import { ModuleVisual } from '../components/ModuleVisual';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Divider,
  Grid,
  MenuItem,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import { PlayArrowRounded as PlayArrowRoundedIcon } from '@mui/icons-material';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import HealthAndSafetyOutlinedIcon from '@mui/icons-material/HealthAndSafetyOutlined';
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import HomeWorkOutlinedIcon from '@mui/icons-material/HomeWorkOutlined';
import LuggageOutlinedIcon from '@mui/icons-material/LuggageOutlined';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import LightbulbRoundedIcon from '@mui/icons-material/LightbulbRounded';
import VerifiedUserRoundedIcon from '@mui/icons-material/VerifiedUserRounded';
import WorkspacePremiumRoundedIcon from '@mui/icons-material/WorkspacePremiumRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import Grid3x3RoundedIcon from '@mui/icons-material/Grid3x3Rounded';
import QueryStatsRoundedIcon from '@mui/icons-material/QueryStatsRounded';

import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded';
import RocketLaunchRoundedIcon from '@mui/icons-material/RocketLaunchRounded';
import CodeRoundedIcon from '@mui/icons-material/CodeRounded';
import PhoneIphoneRoundedIcon from '@mui/icons-material/PhoneIphoneRounded';
import PaletteRoundedIcon from '@mui/icons-material/PaletteRounded';
import EventAvailableRoundedIcon from '@mui/icons-material/EventAvailableRounded';
import EventNoteRoundedIcon from '@mui/icons-material/EventNoteRounded';
import VolunteerActivismRoundedIcon from '@mui/icons-material/VolunteerActivismRounded';
import CelebrationRoundedIcon from '@mui/icons-material/CelebrationRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import HandshakeRoundedIcon from '@mui/icons-material/HandshakeRounded';
import PrivacyTipRoundedIcon from '@mui/icons-material/PrivacyTipRounded';
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import CookieRoundedIcon from '@mui/icons-material/CookieRounded';

import { Link, useParams, useLocation } from 'react-router-dom';
import type { RootState } from '../redux/store';
import { useGetJobsQuery, useGetActivitiesQuery, useGetSettingsQuery, useCreateMessageMutation, apiErrorMessage } from '../server/client';

import {
  CallToAction,
  CountUp,
  Kicker,
  Marquee,
  PageBanner,
  PatternDivider,
  PhotoStrip,
  Reveal,
  ScrollCapsule,
  TextLink,
  Section,
  ServiceRows,
  SilberButton,
} from '../components/public/PublicPageComponents';

/* ============================
   HOME — legacy AstronUp landing
   Superseded by src/pages/HomeLanding.tsx (the software landing page that
   carries the reference motion language), which AppRoutes mounts at "/".
   Kept as a fallback so the original copy is not lost.
   ============================ */

export function Home() {
  const homeServices = [
    ['Web development', CodeRoundedIcon, 'Responsive, fast and scalable websites that present your brand professionally and convert visitors into customers.'],
    ['UI / UX design', PaletteRoundedIcon, 'Clean interfaces, intuitive journeys and polished visual systems designed around real users.'],
    ['Cloud solutions', PhoneIphoneRoundedIcon, 'Cloud-ready solutions that support flexible workflows, reliable access and future growth.'],
    ['Software solutions', CodeRoundedIcon, 'Practical business applications built around your processes, requirements and long-term goals.'],
  ];

  const whyUs = [
    ['01', 'Purpose first', 'Every screen and feature starts with a clear user or business requirement.'],
    ['02', 'Modern approach', 'We use current development practices to create responsive, maintainable experiences.'],
    ['03', 'Long-term thinking', 'Our solutions are planned with future updates, scalability and improvement in mind.'],
  ];

  return (
    <>
      {/* ── Hero — Silber ── */}
      <Box
        className="blueprint"
        sx={{
          position: 'relative',
          overflow: 'hidden',
          background: 'linear-gradient(160deg, rgba(6,46,65,.55) 0%, rgba(5,39,55,.5) 58%, rgba(6,46,65,.55) 100%)',
          borderBottom: '1px solid rgba(224,236,244,.16)',
        }}
      >
        <Box data-drift="7" sx={{ position: 'absolute', width: 760, height: 760, borderRadius: '50%', background: 'radial-gradient(circle, rgba(23,134,180,.16), transparent 62%)', top: -340, right: -240, filter: 'blur(8px)', pointerEvents: 'none' }} />
        <Box data-drift="4" sx={{ position: 'absolute', width: 420, height: 420, borderRadius: '50%', background: 'radial-gradient(circle, rgba(23,134,180,.1), transparent 60%)', bottom: -220, left: -160, filter: 'blur(10px)', pointerEvents: 'none' }} />

        <Container sx={{ position: 'relative', py: { xs: 9, md: 14 } }}>
          <Grid container spacing={{ xs: 6, md: 4 }} alignItems="center">
            <Grid size={{ xs: 12, md: 7 }}>
              <Kicker>Digital solutions — Technology — Innovation</Kicker>

              <Typography
                variant="h1"
                className="display-hero"
                sx={{ mt: 3, fontSize: { xs: 'clamp(34px, 8.4vw, 76px)', md: 'clamp(44px, 6vw, 82px)' } }}
              >
                <Box component="span" className="mask-line"><Box component="span" sx={{ animationDelay: '.05s' }}>Turning ideas</Box></Box>
                <Box component="span" className="mask-line"><Box component="span" sx={{ animationDelay: '.18s', color: '#4fb3da' }}>into digital</Box></Box>
                <Box component="span" className="mask-line"><Box component="span" sx={{ animationDelay: '.31s' }}>experiences.</Box></Box>
              </Typography>

              <Typography
                className="fade-up-load"
                sx={{ maxWidth: 600, color: 'text.secondary', fontSize: { xs: 16, md: 17.5 }, lineHeight: 1.8, mt: 3.5, opacity: 0, animationDelay: '.45s' }}
              >
                At Astron, we combine creativity, technology and business thinking to create modern digital solutions that are practical, reliable and ready to grow.
              </Typography>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 4.5 }}>
                <SilberButton to="/services" data-magnetic="10">Explore services</SilberButton>

                <SilberButton to="/contact" variant="outlined" white data-magnetic="10">
                  Talk to us
                </SilberButton>
              </Stack>

              <Grid container spacing={{ xs: 3, md: 5 }} sx={{ mt: { xs: 5, md: 8 }, maxWidth: 560 }}>
                {[
                  ['01', 'Smart solutions'],
                  ['02', 'Modern technology'],
                  ['03', 'Client focused'],
                ].map(([num, label]) => (
                  <Grid size={{ xs: 4 }} key={label}>
                    <Box className="stat-block">
                      <Typography className="card-index">{num}</Typography>
                      <Typography sx={{ fontSize: { xs: 11, md: 12.5 }, fontWeight: 600, letterSpacing: '.08em', textTransform: 'uppercase', mt: 0.75, lineHeight: 1.4 }}>
                        {label}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Grid>

            {/* Geometric orbit art */}
            <Grid size={{ xs: 12, md: 5 }} className="tilt-scene" sx={{ display: { xs: 'none', md: 'block' } }}>
              <Box data-parallax="0.05" data-tilt className="tilt-target" sx={{ position: 'relative', height: 480, display: 'grid', placeItems: 'center' }}>
                <Box sx={{ position: 'absolute', width: 430, height: 430, border: '1px solid rgba(38,156,204,.26)', borderRadius: '50%' }} />
                <Box sx={{ position: 'absolute', width: 310, height: 310, border: '1px dashed rgba(38,156,204,.22)', borderRadius: '50%', animation: 'spin-slow 46s linear infinite' }} />
                <Box sx={{ position: 'absolute', width: 560, height: 560, border: '1px solid rgba(38,156,204,.1)', borderRadius: '50%' }} />

                {/* Pulsing glow halo behind the logo */}
                <Box
                  className="hero-glow"
                  sx={{
                    position: 'absolute', zIndex: 1, width: 320, height: 320, borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(23,134,180,.35), transparent 65%)',
                  }}
                />

                {/* Orbiting satellite dot */}
                <Box
                  className="hero-orbiter"
                  sx={{ position: 'absolute', zIndex: 3, width: 310, height: 310, pointerEvents: 'none' }}
                >
                  <Box
                    sx={{
                      width: 12, height: 12, borderRadius: '50%', bgcolor: '#4fb3da',
                      boxShadow: '0 0 14px #4fb3da, 0 0 30px rgba(23,134,180,.6)',
                    }}
                  />
                </Box>

                {/* Animated logo tile */}
                <Box
                  className="hero-logo-tile"
                  sx={{
                    position: 'relative', zIndex: 2, width: 205, height: 205, borderRadius: '10px',
                    background: 'linear-gradient(145deg, #ffffff, #c2e6f5)', color: '#062e41',
                    boxShadow: '0 40px 90px rgba(2,16,24,.5)', display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  <Typography sx={{ fontWeight: 600, fontSize: 66, lineHeight: 1, animation: 'logo-breathe 3.2s ease-in-out infinite' }}>
                    A
                  </Typography>
                  <Typography sx={{ fontSize: 10, fontWeight: 700, letterSpacing: '.34em', color: '#4fb3da', mt: 1.25 }}>
                    ASTRON
                  </Typography>
                </Box>

                <Box
                  className="fade-up-load"
                  sx={{
                    position: 'absolute', zIndex: 3, top: 54, right: 10, px: 2.25, py: 1.25,
                    background: 'rgba(6,46,65,.8)', border: '1px solid rgba(38,156,204,.35)',
                    backdropFilter: 'blur(10px)', borderRadius: '3px', animationDelay: '.6s',
                  }}
                >
                  <Typography sx={{ fontSize: 11, fontWeight: 700, letterSpacing: '.22em', textTransform: 'uppercase' }}>✦ Innovation</Typography>
                </Box>

                <Box
                  className="fade-up-load"
                  sx={{
                    position: 'absolute', zIndex: 3, bottom: 46, left: 0, px: 2.25, py: 1.25,
                    background: 'rgba(6,46,65,.8)', border: '1px solid rgba(38,156,204,.35)',
                    backdropFilter: 'blur(10px)', borderRadius: '3px', animationDelay: '.75s',
                  }}
                >
                  <Typography sx={{ fontSize: 11, fontWeight: 700, letterSpacing: '.22em', textTransform: 'uppercase' }}>↗ Growth</Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>

          <Box
            className="fade-up-load"
            sx={{ display: 'flex', justifyContent: 'center', mt: { xs: 6, md: 9 }, animationDelay: '.9s' }}
          >
            <ScrollCapsule label="Scroll" />
          </Box>
        </Container>
      </Box>

      {/* ── Capability marquee ── */}
      <Marquee items={['Web development', 'UI / UX design', 'Cloud solutions', 'Software engineering', 'Digital marketing', 'Product strategy']} />
      <PatternDivider />

      {/* ── Intro statement ── */}
      <Section
        eyebrow="Welcome to Astron"
        title={
          <>
            Technology with a
            <Box component="span" sx={{ color: '#4fb3da' }}> clear purpose.</Box>
          </>
        }
        copy="We help businesses turn ideas into useful digital products. From websites and user interfaces to software and automation, our focus is simple: understand the need, build thoughtfully and deliver an experience people can use with confidence."
      />

      {/* ── Why choose us ── */}
      <Box className="rule-top" sx={{ background: 'linear-gradient(180deg, rgba(6,46,65,.55), rgba(5,39,55,.5))' }}>
        <Section
          eyebrow="Why choose us"
          title="Built for clarity, performance and growth."
          copy="We believe technology should make business simpler — not more complicated."
        >
          <Grid className="stagger-grid" container spacing={2.5} sx={{ mt: 3 }}>
            {whyUs.map(([num, title, copy]) => (
              <Grid size={{ xs: 12, md: 4 }} key={title}>
                <Card className="silber-card" sx={{ height: '100%', backgroundImage: 'none', bgcolor: 'transparent' }}>
                  <CardContent sx={{ p: { xs: 3, md: 4 } }}>
                    <Typography className="card-index">{num}</Typography>

                    <Typography variant="h6" className="display-title" mt={2.5} sx={{ fontSize: 19 }}>
                      {title}
                    </Typography>

                    <Typography color="text.secondary" mt={1.25} sx={{ lineHeight: 1.75 }}>
                      {copy}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Section>
      </Box>

      {/* ── Capabilities index — editorial rows ── */}
      <Box className="rule-top">
        <Section
          eyebrow="What we do"
          title="Digital solutions that move ideas forward."
          copy="Four core disciplines, one standard of craft. Explore how each capability turns business problems into dependable software."
        >
          <ServiceRows
            items={[
              ['Web development', 'Responsive, fast and scalable websites engineered to present your brand professionally and convert visitors into customers.'],
              ['UI / UX design', 'Clean interfaces, intuitive journeys and polished visual systems designed around real user behaviour.'],
              ['Cloud solutions', 'Cloud-ready architecture that supports flexible workflows, reliable access and future growth.'],
              ['Software solutions', 'Practical business applications built around your processes, requirements and long-term goals.'],
            ]}
          />
        </Section>
      </Box>

      {/* ── What we do — quick cards ── */}
      <Section eyebrow="How we deliver" title="From first call to final release." pad="sm">
        <Grid className="stagger-grid" container spacing={2.5} sx={{ mt: 3 }}>
          {homeServices.map(([title, Icon, copy]) => (
            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={title as string}>
              <Card className="silber-card" sx={{ height: '100%', backgroundImage: 'none', bgcolor: 'transparent' }}>
                <CardContent sx={{ p: { xs: 3, md: 3.5 } }}>
                  <Icon sx={{ fontSize: 28, color: '#4fb3da' }} />

                  <Typography variant="h6" className="display-title" mt={2.5} sx={{ fontSize: 17 }}>
                    {title}
                  </Typography>

                  <Typography color="text.secondary" mt={1.25} sx={{ lineHeight: 1.7, fontSize: 14.5 }}>
                    {copy}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Stack alignItems="center" sx={{ mt: 5 }}>
          <SilberButton to="/services" variant="outlined">View all services</SilberButton>
        </Stack>
      </Section>

      {/* ── Image strip CTA ── */}
      <Box
        className="diag-texture"
        sx={{
          position: 'relative',
          minHeight: 420,
          display: 'grid',
          placeItems: 'center',
          textAlign: 'center',
          color: '#fff',
          background:
            'linear-gradient(90deg, rgba(5,39,55,.88), rgba(5,39,55,.55)), url(https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1800&q=80) center/cover',
          borderTop: '1px solid rgba(224,236,244,.16)',
          borderBottom: '1px solid rgba(224,236,244,.16)',
        }}
      >
        <Container sx={{ position: 'relative', py: { xs: 8, md: 11 } }}>
          <Kicker noRule>Innovate — Build — Grow</Kicker>

          <Typography
            variant="h2"
            className="display-hero"
            sx={{ fontSize: { xs: 'clamp(26px, 5vw, 46px)', md: 'clamp(32px, 4.4vw, 56px)' }, my: 3 }}
          >
            Let&apos;s create something meaningful.
          </Typography>

          <SilberButton to="/contact" white>Start a conversation</SilberButton>
        </Container>
      </Box>

      {/* ── Careers band ── */}
      <Box sx={{ background: 'linear-gradient(120deg, rgba(6,46,65,.72), rgba(5,39,55,.72) 70%)', color: '#fff' }}>
        <Container sx={{ py: { xs: 7, md: 10 } }}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={4}
            alignItems={{ xs: 'flex-start', md: 'center' }}
            justifyContent="space-between"
          >
            <Box>
              <Kicker>Careers</Kicker>

              <Typography variant="h3" className="display-title" sx={{ fontSize: { xs: 'clamp(24px, 4vw, 38px)' }, mt: 2, maxWidth: 640 }}>
                Build your next chapter with us.
              </Typography>

              <Typography sx={{ color: 'rgba(231,244,250,.7)', maxWidth: 640, mt: 1.5, lineHeight: 1.8 }}>
                We value curious minds, continuous learning and people who enjoy solving problems together.
              </Typography>
            </Box>

            <SilberButton to="/careers" white sx={{ flexShrink: 0 }}>
              View opportunities
            </SilberButton>
          </Stack>
        </Container>
      </Box>
    </>
  );
}

/* ============================
   ABOUT — AstronUp design
   ============================ */

export function About() {
  const missionGrid = [
    ['01', 'Our mission', 'Deliver reliable, user-friendly digital solutions that create measurable value for businesses and their customers.'],
    ['02', 'Our vision', 'Become a trusted technology partner known for thoughtful design, dependable execution and continuous innovation.'],
    ['03', 'Our values', 'Integrity, learning, collaboration, creativity and a commitment to doing useful work well.'],
  ];

  const stats = [
    ['50+', 'Projects delivered', 'Successful projects across web, software and design.'],
    ['30+', 'Happy clients', 'Businesses we have helped grow through digital solutions.'],
    ['3+', 'Years experience', 'Building reliable digital products and experiences.'],
    ['100%', 'Commitment', 'Dedicated to quality and continuous improvement.'],
  ];

  const timeline = [
    ['THE BEGINNING', 'Founded with a vision', 'Started with a simple goal: help businesses use technology more effectively through thoughtful design and clean development.'],
    ['EARLY GROWTH', 'Expanding our services', 'Grew from web development to include UI/UX design, cloud solutions and digital automation to serve a wider range of business needs.'],
    ['BUILDING TRUST', 'Trusted by businesses', 'Established long-term partnerships with clients who value reliable execution, clear communication and continuous improvement.'],
    ['LOOKING AHEAD', 'Innovating for the future', 'Continuously exploring new technologies and approaches to deliver even more impactful digital solutions for modern businesses.'],
  ];

  return (
    <>
      {/* ── Page banner — Silber ── */}
      <PageBanner
        eyebrow="About us"
        title="Building useful technology for real-world needs."
        copy="A practical, collaborative approach to digital products, user experiences and business solutions."
        crumb="About"
        imageSrc="/images/about-office.png"
        imageAlt="People collaborating in Astron's bright, modern office"
      />

      {/* ── Who we are ── */}
      <Section eyebrow="Who we are" title="Technology that connects people, ideas and business goals.">
        <Grid container spacing={{ xs: 4, md: 8 }} sx={{ mt: 2 }}>
          <Grid size={{ xs: 12, md: 10 }}>
            <Typography color="text.secondary" sx={{ lineHeight: 1.85, fontSize: 16 }}>
              Astron is a technology-focused company delivering digital
              solutions for modern businesses. We believe good technology
              begins by understanding the problem clearly and ends with a
              solution that is simple to use.
            </Typography>

            <Typography color="text.secondary" sx={{ lineHeight: 1.85, fontSize: 16, mt: 2.5 }}>
              Our work brings together design thinking, frontend development,
              software concepts and continuous improvement. We focus on
              creating digital experiences that feel professional today while
              leaving room to evolve tomorrow.
            </Typography>
          </Grid>
        </Grid>
      </Section>

      {/* ── PhotoStrip — the people behind the work ── */}
      <PhotoStrip
        eyebrow="Inside Astron"
        title="A team that ships together."
        copy="Studios, workshops and working sessions — the human side of every product we deliver."
        images={[
          { src: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=80', caption: 'Stand-ups that keep decisions close to the work', tag: 'Team' },
          { src: 'https://images.unsplash.com/photo-1552581234-26160f608093?auto=format&fit=crop&w=900&q=80', caption: 'Pair sessions across design and engineering', tag: 'Craft' },
          { src: 'https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&w=900&q=80', caption: 'Learning time we protect every single week', tag: 'Growth' },
        ]}
      />

      {/* ── Mission / vision / values ── */}
      <Box className="rule-top" sx={{ background: 'linear-gradient(180deg, rgba(6,46,65,.55), rgba(5,39,55,.5))' }}>
        <Section eyebrow="Our foundation" title="Mission, vision and values.">
          <Grid className="stagger-grid" container spacing={3} sx={{ mt: 3 }}>
            {missionGrid.map(([num, title, copy]) => (
              <Grid size={{ xs: 12, md: 4 }} key={title}>
                <Box className="reveal-item" sx={{ borderTop: '1px solid rgba(38,156,204,.5)', pt: 2.5 }}>
                  <Typography className="card-index">{num}</Typography>

                  <Typography variant="h5" className="display-title" mt={1} sx={{ fontSize: 21 }}>
                    {title}
                  </Typography>

                  <Typography color="text.secondary" mt={1} sx={{ lineHeight: 1.7 }}>
                    {copy}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Section>
      </Box>

      {/* ── Impact in numbers — Silber stat row ── */}
      <Section
        eyebrow="By the numbers"
        title="Our impact in numbers."
        copy="We let our work speak through measurable results and lasting partnerships."
      >
        <Grid className="stagger-grid" container spacing={{ xs: 3, md: 2 }} sx={{ mt: 3 }}>
          {stats.map(([num, label, copy], index) => (
            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={label}>
              <Box
                className="stat-block reveal-item"
                sx={{ py: { xs: 2, md: 3 }, borderLeft: index > 0 || true ? '1px solid rgba(224,236,244,.25)' : 'none', pl: 3, height: '100%' }}
              >
                <CountUp value={num} className="stat-number" style={{ color: '#4fb3da' }} />

                <Typography className="display-title" sx={{ fontSize: 15, mt: 1.5 }}>
                  {label}
                </Typography>

                <Typography color="text.secondary" mt={1} sx={{ fontSize: 14, lineHeight: 1.7 }}>
                  {copy}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Section>

      {/* ── Journey timeline — Silber ── */}
      <Box className="rule-top" sx={{ background: 'linear-gradient(180deg, rgba(6,46,65,.55), rgba(5,39,55,.5))' }}>
        <Section
          eyebrow="Our journey"
          title="How we have grown."
          copy="Every milestone reflects our commitment to learning, improving and delivering value."
        >
          <Box sx={{ position: 'relative', maxWidth: 760, mt: 4 }}>
            <Stack spacing={4.5} className="timeline-rail" sx={{ pl: { xs: 4, md: 5 } }}>
              {timeline.map(([eyebrowText, title, copy], index) => (
                <Reveal key={title} dir={index % 2 === 0 ? 'left' : 'up'} delay={index * 90} sx={{ position: 'relative' }}>
                  <Box className="timeline-dot" />

                  <Typography className="card-index" sx={{ fontSize: 11, letterSpacing: '.28em' }}>
                    {eyebrowText}
                  </Typography>

                  <Typography variant="h6" className="display-title" mt={1} sx={{ fontSize: 20 }}>
                    {title}
                  </Typography>

                  <Typography color="text.secondary" mt={1} sx={{ lineHeight: 1.75, maxWidth: 640 }}>
                    {copy}
                  </Typography>
                </Reveal>
              ))}
            </Stack>
          </Box>
        </Section>
      </Box>

      {/* ── Image strip CTA — Silber ── */}
      <Box
        className="diag-texture"
        sx={{
          position: 'relative',
          minHeight: 420,
          display: 'grid',
          placeItems: 'center',
          textAlign: 'center',
          color: '#fff',
          background:
            'linear-gradient(90deg, rgba(5,39,55,.88), rgba(5,39,55,.55)), url(https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1800&q=80) center/cover',
          borderTop: '1px solid rgba(224,236,244,.16)',
        }}
      >
        <Container sx={{ position: 'relative', py: { xs: 8, md: 11 } }}>
          <Kicker noRule>Let&apos;s work together</Kicker>

          <Typography
            variant="h2"
            className="display-hero"
            sx={{ fontSize: { xs: 'clamp(26px, 5vw, 46px)', md: 'clamp(32px, 4.4vw, 56px)' }, my: 3 }}
          >
            Ready to start your project?
          </Typography>

          <SilberButton to="/contact" white>Get in touch</SilberButton>
        </Container>
      </Box>

      {/* ── PhotoStrip — life at Astron ── */}
      <PhotoStrip
        eyebrow="Life at Astron"
        title="The people behind the work."
        copy="Teams, milestones and everyday moments that shape how we build."
        images={[
          { src: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80', caption: 'One team, many disciplines', tag: 'Culture' },
          { src: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=900&q=80', caption: 'Working sessions with real outcomes', tag: 'Collaboration' },
          { src: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80', caption: 'Celebrating the wins together', tag: 'Milestones' },
        ]}
      />
    </>
  );
}

/* ============================
   SERVICES — from Akhil
   ============================ */

const servicesData = [
  [
    'Digital transformation',
    'Modernize legacy systems, automate workflows, and adopt cloud-first strategies to accelerate business growth.',
  ],
  [
    'Experience design',
    'Human-centered UX/UI, product design, and brand experiences that turn users into loyal customers.',
  ],
  [
    'Data & intelligence',
    'Turn raw data into decisions with analytics, BI dashboards, AI/ML models, and data engineering.',
  ],
  [
    'Cloud engineering',
    'Scalable AWS, Azure, GCP architecture, DevOps, CI/CD, and secure cloud migrations.',
  ],
  [
    'Growth strategy',
    'Market research, GTM strategy, product positioning, and revenue growth frameworks for startups & enterprises.',
  ],
  [
    'Managed delivery',
    'Dedicated teams for ongoing product development, QA, support, and 24/7 monitoring.',
  ],
];

const servicesReference = [
  { title: 'Digital transformation', description: 'Modernize processes, integrate platforms, and scale operations with intelligent workflows.', Icon: SupportAgentRoundedIcon },
  { title: 'Experience design', description: 'Craft intuitive interfaces and experiences that delight users and drive engagement.', Icon: PaletteRoundedIcon },
  { title: 'Data & Intelligence', description: 'Turn raw data into actionable insights with ML, analytics, and predictive modeling.', Icon: LightbulbRoundedIcon },
  { title: 'Cloud engineering', description: 'Build resilient, scalable cloud architecture with secure DevOps and automation.', Icon: AccountBalanceOutlinedIcon },
  { title: 'Growth strategy', description: 'Data-driven strategies to accelerate growth, acquisition, and retention.', Icon: RocketLaunchRoundedIcon },
  { title: 'Managed delivery', description: 'End-to-end delivery and support with 24/7 ops, monitoring, and reliability.', Icon: VerifiedUserRoundedIcon },
];

const productsReference = [
  { name: 'Atlas Platform', desc: 'Unified data platform for integrations, governance, and automation across stacks.', tag: 'Platform • API • Integrations', Icon: Grid3x3RoundedIcon },
  { name: 'AstronUP Analytics', desc: 'Real-time analytics and dashboards for metrics that matter, powered by AI.', tag: 'Analytics • AI • Dashboards', Icon: QueryStatsRoundedIcon },
  { name: 'Astron CRM', desc: 'Customer relationship management built for modern revenue teams.', tag: 'CRM • Sales • Automation', Icon: GroupsRoundedIcon },
];

export function Services() {
  return (
    <main className="ak-page ak-services-page">
      <div className="ak-ambient" aria-hidden="true"><i className="ak-nebula" /><i className="ak-stars" /><i className="ak-stars ak-stars-2" /><i className="ak-grid" /></div>
      <section className="ak-container ak-services-hero ax-split-hero">
        <div className="ax-split-visual"><ModuleVisual variant="core" /></div>
        <span className="ak-pill ak-pill-cyan">✦ WHAT WE DO</span>
        <h1>Capability that compounds.</h1>
        <p>We build intelligent systems that scale expertise, automate growth, and compound value across product, data, and cloud.</p>
      </section>
      <section className="ak-container ak-services-grid" aria-label="Our services">
        {servicesReference.map(({ title, description, Icon }, index) => (
          <article className="ak-glass-card ak-service-card" key={title}>
            <div className="ak-service-top"><span className="ak-service-number">{String(index + 1).padStart(2, '0')}</span><Icon className="ak-icon-glow" /></div>
            <h2>{title}</h2><p>{description}</p>
          </article>
        ))}
      </section>
      <section className="ak-container ak-products-section">
        <span className="ak-pill ak-pill-purple">◇ OUR PRODUCTS</span>
        <h2>Products that scale with you.</h2>
        <div className="ak-products-grid">
          {productsReference.map(({ name, desc, tag, Icon }) => <article className="ak-glass-card ak-product-card" key={name}><span className="ak-product-icon"><Icon /></span><h3>{name}</h3><p>{desc}</p><small>{tag}</small></article>)}
        </div>
      </section>
    </main>
  );
}
/* =======================
   PRODUCTS - Added as per Shiva
   ======================= */
const productsData = [
  {
    name: 'Atlas Platform',
    desc: 'Internal project delivery & tracking platform used across client engagements.',
    tech: 'React + Node + Postgres',
    img: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'AstronUp Analytics',
    desc: 'AI-powered BI dashboard that turns raw data into decisions.',
    tech: 'Python + AI/ML',
    img: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Astron CRM',
    desc: 'Custom CRM for startups to manage leads and growth.',
    tech: 'React + Express',
    img: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80',
  },
];
export function Products() {
  return (
    <Section
      eyebrow="Our products"
      title="Products that scale with you."
      copy="From internal tools to SaaS products, we build products that AstronUp uses. Admin can upload new products — dynamic from products table."
    >
      <Grid className="stagger-list" container spacing={2.5} sx={{ mt: 3 }}>
        {productsData.map(({ name, desc, tech, img }, index) => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={name}>
            <Card
              className="silber-card hover-slide svc-card"
              sx={{
                height: '100%',
                backgroundImage: 'none',
                bgcolor: 'transparent',
                cursor: 'pointer',
                overflow: 'hidden',
                transitionDelay: `${index * 90}ms`,
              }}
              onClick={() => alert(`Product: ${name} - Will call GET /api/products/${name}`)}
            >
              <Box className="svc-media prod-media">
                <Box component="img" className="svc-media-img" src={img} alt={name} loading="lazy" />
                <Box className="svc-media-veil" />
                <Typography className="card-index svc-media-index">0{index + 1}</Typography>
              </Box>
              <CardContent sx={{ p: { xs: 3, md: 3.5 } }}>
                <Typography variant="h6" className="display-title" sx={{ mt: 1.5, fontSize: 19 }}>{name}</Typography>
                <Typography color="text.secondary" sx={{ mt: 1, lineHeight: 1.7, fontSize: 14.5 }}>{desc}</Typography>
                <Chip label={tech} size="small" sx={{ mt: 2.5 }} />
              </CardContent>
              {/* Reference card hover — panel slides in from −101%, underline grows, arrow scales up */}
              <Box className="hs-panel">
                <Typography className="hs-panel-title display-title">{name}</Typography>
                <ArrowOutwardRoundedIcon className="hs-arrow" sx={{ fontSize: 22, color: '#4fb3da' }} />
              </Box>
              <Box className="hs-underline" />
              <Box className="hs-scan" />
            </Card>
          </Grid>
        ))}
      </Grid>
    </Section>
  );
}
/* ============================
   ACTIVITIES — from Akhil
   ============================ */
/* DB activity images are stored as friendly names (admin-editable).
   Resolve them to real photos; unknown names get a stable themed fallback
   so admin-created activities never render a broken image. */
const ACTIVITY_IMAGES: Record<string, string> = {
  'future-of-work.jpg': 'photo-1505373877841-8d25f7d46678',
  'design-for-impact.jpg': 'photo-1556761175-b413da4baf72',
  'community-day.jpg': 'photo-1531482615713-2afd69097998',
  'prototype-lab.jpg': 'photo-1552664730-d307ca884978',
  'urban-green.jpg': 'photo-1469474968028-56623f02e42e',
  'five-years.jpg': 'photo-1519167758481-83f550bb49b3',
};
const ACTIVITY_FALLBACKS = [
  'photo-1497366811353-6870744d04b2',
  'photo-1556761175-b413da4baf72',
  'photo-1519389950473-47ba0277781c',
];
const activityImage = (name: string | undefined, index = 0) => {
  /* Admin-uploaded images are stored as data URLs (or full URLs) — show them directly. */
  if (name && (name.startsWith('data:') || name.startsWith('http'))) return name;
  const id = (name && ACTIVITY_IMAGES[name]) || ACTIVITY_FALLBACKS[index % ACTIVITY_FALLBACKS.length];
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=700&q=80`;
};
export function ActivitiesLegacy() {
  const activitiesQuery = useGetActivitiesQuery();
  const activities = activitiesQuery.data ?? [];
  /* Group the live database activities by category, skipping drafts.
     Dates render in the site's "Month YYYY · City" style. */
  const formatDate = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const groupIcons: Record<string, React.ReactNode> = {
    Events: <EventAvailableRoundedIcon />,
    Workshops: <EventNoteRoundedIcon />,
    'Team Activities': <GroupsRoundedIcon />,
    'CSR Activities': <VolunteerActivismRoundedIcon />,
    'Company Celebrations': <CelebrationRoundedIcon />,
  };
  const groupDescriptions: Record<string, string> = {
    Events: 'Big conversations and fresh perspectives, brought together.',
    Workshops: 'Hands-on sessions for learning, making and moving ideas forward.',
    'Team Activities': 'Moments that help our people connect beyond the work.',
    'CSR Activities': 'Initiatives that create positive, lasting impact in our communities.',
    'Company Celebrations': 'The milestones and people we are proud to celebrate together.',
  };
  const activityGroups = ['Events', 'Workshops', 'Team Activities', 'CSR Activities', 'Company Celebrations']
    .map((category) => ({
      title: category,
      description: groupDescriptions[category],
      icon: groupIcons[category],
      layout: category === 'Company Celebrations' ? 'scroll' : undefined,
      items: activities
        .filter((activity) => activity.category === category && activity.status !== 'Draft')
        .map((activity) => ({
          title: activity.title,
          date: `${formatDate(activity.date)}${activity.location ? ` · ${activity.location}` : ''}`,
          status: activity.status,
          description: activity.description,
          image: activity.imageName,
        })),
    }))
    .filter((group) => group.items.length > 0);
  return (
    <>
      <PageBanner
        eyebrow="In motion"
        title="Ideas worth gathering around."
        copy="Events, workshops and community moments that bring fresh perspectives into the room."
        crumb="Activities"
      />
      {/* ── PhotoStrip — a year of gatherings ── */}
      <PhotoStrip
        eyebrow="In pictures"
        title="Where the ideas actually landed."
        copy="Summits, workshops and the community moments that shaped our year."
        images={[
          { src: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80', caption: 'Future of Work Summit — Bengaluru', tag: 'Events' },
          { src: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=900&q=80', caption: 'Design for Impact workshop in full flow', tag: 'Workshops' },
          { src: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=900&q=80', caption: 'Community Day — our people, off the clock', tag: 'Community' },
        ]}
      />
      <Section eyebrow="Activities" title="Life in motion.">
        <Stack spacing={{ xs: 7, md: 10 }} sx={{ mt: 4 }}>
          {activityGroups.map((group) => (
            <Box key={group.title} className="rule-top" sx={{ pt: { xs: 5, md: 7 } }}>
              <Stack className="reveal-dir reveal-left" direction="row" spacing={2} alignItems="center">
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: '4px',
                    display: 'grid',
                    placeItems: 'center',
                    bgcolor: 'rgba(23,134,180,.14)',
                    border: '1px solid rgba(38,156,204,.3)',
                    color: '#4fb3da',
                  }}
                >
                  {group.icon}
                </Box>
                <Box>
                  <Typography variant="h4" className="display-title" sx={{ fontSize: { xs: 22, md: 28 } }}>
                    {group.title}
                  </Typography>
                  <Typography color="text.secondary" sx={{ fontSize: 14.5 }}>
                    {group.description}
                  </Typography>
                </Box>
              </Stack>
              {group.layout === 'scroll' ? (
                <Box
                  className="reveal-dir reveal-scale"
                  sx={{
                    display: 'flex',
                    gap: 2.5,
                    overflowX: 'auto',
                    mt: 3.5,
                    pb: 1.5,
                    scrollSnapType: 'x mandatory',
                    '&::-webkit-scrollbar': { height: 6 },
                    '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(224,236,244,.3)', borderRadius: 10 },
                  }}
                >
                  {group.items.map((item, cardIndex) => (
                    <Card
                      className="silber-card reveal-item"
                      key={item.title}
                      sx={{
                        minWidth: { xs: 280, sm: 330 },
                        maxWidth: 360,
                        flex: '0 0 auto',
                        scrollSnapAlign: 'start',
                        backgroundImage: 'none',
                        bgcolor: 'transparent',
                        transitionDelay: `${cardIndex * 90}ms`,
                      }}
                    >
                      <Box sx={{ overflow: 'hidden' }}>
                        <Box
                          component="img"
                          src={activityImage(item.image, cardIndex)}
                          alt={item.title}
                          sx={{
                            width: '100%',
                            height: 190,
                            objectFit: 'cover',
                            filter: 'grayscale(24%)',
                            transition: 'filter .5s var(--ease), transform .8s var(--ease)',
                            '&:hover': { filter: 'grayscale(0%)', transform: 'scale(1.04)' },
                          }}
                        />
                      </Box>
                      <CardContent sx={{ p: 3 }}>
                        <Chip size="small" label={item.status} sx={{ color: '#4fb3da', borderColor: 'rgba(38,156,204,.4)' }} variant="outlined" />
                        <Typography variant="h6" className="display-title" mt={2} sx={{ fontSize: 17 }}>
                          {item.title}
                        </Typography>
                        <Typography color="text.secondary" variant="body2" mt={1} lineHeight={1.65}>
                          {item.description}
                        </Typography>
                        <Typography sx={{ color: '#4fb3da' }} fontWeight={600} variant="body2" mt={2} letterSpacing=".06em">
                          {item.date}
                        </Typography>
                      </CardContent>
                    </Card>
                  ))}
                </Box>
              ) : (
                <Grid className="stagger-grid" container spacing={2.5} sx={{ mt: 3.5 }}>
                      {group.items.map((item, cardIndex) => (
                        <Grid
                          size={{
                            xs: 12,
                            md: group.title === 'CSR Activities' ? 6 : 4,
                          }}
                          key={item.title}
                        >
                          <Card className="silber-card reveal-item" sx={{ height: '100%', backgroundImage: 'none', bgcolor: 'transparent', transitionDelay: `${cardIndex * 90}ms` }}>
                        <Box sx={{ overflow: 'hidden' }}>
                          <Box
                            component="img"
                            src={activityImage(item.image, cardIndex)}
                            alt={item.title}
                            sx={{
                              width: '100%',
                              height: 200,
                              objectFit: 'cover',
                              filter: 'grayscale(24%)',
                              transition: 'filter .5s var(--ease), transform .8s var(--ease)',
                              '&:hover': { filter: 'grayscale(0%)', transform: 'scale(1.04)' },
                            }}
                          />
                        </Box>
                        <CardContent>
                          <Chip size="small" label={item.status} sx={{ color: '#4fb3da', borderColor: 'rgba(38,156,204,.4)' }} variant="outlined" />
                          <Typography variant="h6" className="display-title" mt={2} sx={{ fontSize: 17 }}>
                            {item.title}
                          </Typography>
                          <Typography color="text.secondary" mt={1} lineHeight={1.65}>
                            {item.description}
                          </Typography>
                          <Typography sx={{ color: '#4fb3da' }} fontWeight={600} variant="body2" mt={2} letterSpacing=".06em">
                            {item.date}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}
            </Box>
          ))}
        </Stack>
      </Section>
      <PatternDivider />
      <CallToAction
        eyebrow="Join the room"
        title="Come see what we&apos;re building next."
        copy="From community meetups to hands-on workshops, there is always something happening at Astron."
        buttonText="Get in touch"
        buttonTo="/contact"
      />
      {/* ── PhotoStrip — moments from past gatherings ── */}
      <PhotoStrip
        eyebrow="Highlights"
        title="Recent moments."
        copy="A few scenes from the events, workshops and celebrations we have hosted."
        images={[
          { src: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80', caption: 'Summit conversations that stick', tag: 'Events' },
          { src: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80', caption: 'Hands-on learning, together', tag: 'Workshops' },
          { src: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=900&q=80', caption: 'Community beyond the office', tag: 'People' },
        ]}
      />
    </>
  );
}
const activityCategory = (category = '') => {
  const value = category.toLowerCase();
  if (value.includes('workshop')) return 'workshop';
  if (value.includes('csr')) return 'community';
  if (value.includes('celebration')) return 'launch';
  if (value.includes('team')) return 'community';
  return 'hackathon';
};

const activityTag: Record<string, string> = { hackathon: 'Tech • Innovation', workshop: 'Learning • Community', community: 'Outreach • Social', launch: 'Launch • Product' };

export function Activities() {
  const { data = [], isLoading } = useGetActivitiesQuery();
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState(false);
  const visible = data.filter(item => item.status !== 'Draft' && (filter === 'all' || activityCategory(item.category) === filter));
  const labels: Record<string, string> = { all: 'All Activities', hackathon: 'Hackathons & Sprints', workshop: 'Tech Talks & Workshops', community: 'Community Impact', launch: 'Product Launch Days' };
  const shortDate = (date: string) => new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: '2-digit' }).toUpperCase();
  return <main className="ak-page ak-activities-page">
    <div className="ak-ambient" aria-hidden="true"><i className="ak-nebula" /><i className="ak-stars" /><i className="ak-stars ak-stars-2" /><i className="ak-grid" /></div>
    <section className="ak-container ak-activities-head ax-split-hero">
      <div className="ax-split-visual"><ModuleVisual variant="ecosystem" /></div>
      <div><h1>Activities</h1><p>Explore upcoming events, programs, and milestones across AstronUP — from <strong>hackathons to product launches</strong> and community builds.</p></div>
      <div className="ak-filter-wrap"><button className="ak-filter-button" aria-expanded={open} onClick={() => setOpen(value => !value)}>▣ <span>Filter: {labels[filter]}</span><b>{visible.length}</b>⌄</button>{open && <div className="ak-filter-menu" role="listbox">{Object.entries(labels).map(([key, label]) => <button role="option" aria-selected={filter === key} className={filter === key ? 'active' : ''} onClick={() => { setFilter(key); setOpen(false); }} key={key}>{label}<span>{key === 'all' ? data.filter(x => x.status !== 'Draft').length : data.filter(x => x.status !== 'Draft' && activityCategory(x.category) === key).length}</span></button>)}</div>}</div>
    </section>
    <section className="ak-container ak-timeline-wrap">
      <div className={`ak-timeline ${filter !== 'all' ? 'filtered' : ''}`}>
        {visible.map((item, index) => { const group = activityCategory(item.category); return <article className="ak-glass-card ak-activity-card" key={item.id} style={{ '--ak-side': index % 2 ? 'right' : 'left' } as React.CSSProperties}>
          <div className="ak-activity-image"><img src={activityImage(item.imageName, index)} alt={item.title} loading="lazy" /><span>{shortDate(item.date)}</span></div>
          <div className="ak-activity-body"><h2>⚡ {item.title}</h2><p>{item.description}</p><div><small>{activityTag[group]}</small><Link to="/contact">View Details →</Link></div></div>
        </article>; })}
      </div>
      {!isLoading && !visible.length && <p className="ak-empty">No published activities match this filter.</p>}
      <div className="ak-count">Showing <strong>{visible.length}</strong> of {data.filter(x => x.status !== 'Draft').length} activities <span>•</span> Scroll for more</div>
      <div className="ak-activity-actions"><Link to="/services">Explore Services →</Link><Link to="/">Back to Home</Link></div>
    </section>
  </main>;
}

/* ============================
   JOB DETAIL — kept from existing
   ============================ */
export function JobDetail(){const {id}=useParams();const jobsQuery=useGetJobsQuery();const jobs=jobsQuery.data ?? [];const job=jobs.find(item=>item.id===Number(id)) ?? jobs[0];const info=[['Compensation',job.salary ?? 'Discussed during the interview'],['Experience',job.experience ?? 'Relevant experience'],['Work style',job.workMode ?? 'Flexible']];return <Section eyebrow="OPEN ROLE" title={job.title} copy={job.description}><Stack direction={{xs:'column',sm:'row'}} spacing={2} mt={4}><Chip label={job.location}/><Chip label={job.type}/><Chip label={job.team}/></Stack><Grid container spacing={2} sx={{mt:4}}>{info.map(([label,value])=><Grid key={label} size={{xs:12,sm:4}}><Card variant="outlined" sx={{height:'100%',borderColor:'rgba(224,236,244,.25)'}}><CardContent><Typography variant="overline" color="primary" fontWeight={800}>{label}</Typography><Typography fontWeight={800} mt={.5}>{value}</Typography></CardContent></Card></Grid>)}</Grid><Grid container spacing={{xs:4,md:8}} sx={{mt:2}}><Grid size={{xs:12,md:7}}><Typography variant="h4" mt={4} fontWeight={800}>What you'll do</Typography><Stack spacing={1.5} mt={2}>{(job.responsibilities ?? ['Collaborate across disciplines, turn customer insight into thoughtful decisions and raise the bar for every experience we ship.']).map(item=><Stack key={item} direction="row" spacing={1.25}><CheckCircleRoundedIcon color="secondary" fontSize="small"/><Typography color="text.secondary" lineHeight={1.7}>{item}</Typography></Stack>)}</Stack><Typography variant="h4" mt={5} fontWeight={800}>What you'll bring</Typography><Stack spacing={1.5} mt={2}>{(job.requirements ?? ['Curiosity, craft and a collaborative mindset.']).map(item=><Stack key={item} direction="row" spacing={1.25}><CheckCircleRoundedIcon color="secondary" fontSize="small"/><Typography color="text.secondary" lineHeight={1.7}>{item}</Typography></Stack>)}</Stack><Button component={Link} to="/apply" variant="contained" size="large" sx={{mt:5}}>Apply for this role</Button></Grid><Grid size={{xs:12,md:5}}><Card sx={{mt:{xs:0,md:4},bgcolor:'#062e41'}}><CardContent sx={{p:3}}><Typography variant="h6" fontWeight={800}>What we offer</Typography><Stack spacing={1.5} mt={2}>{(job.benefits ?? ['A supportive, growth-focused team.']).map(item=><Typography key={item} color="text.secondary">{item}</Typography>)}</Stack></CardContent></Card></Grid></Grid></Section>}
/* ============================
   CONTACT — Redesigned (from Priya)
   ============================ */
type ContactForm = { fullName:string; email:string; company:string; phone:string; topic:string; message:string; website:string };
const contactTopics = ['Sales inquiry','Partnership','Existing customer support','Billing','Privacy or legal','Other'];
const contactPaths = [
  { title:'Sales & partnerships', copy:'For new business conversations and collaboration opportunities.', topic:'Sales inquiry', action:'Talk to sales', Icon:HandshakeRoundedIcon },
  { title:'Customer support', copy:'For existing customers, account help, and billing questions.', topic:'Existing customer support', action:'Get support', Icon:SupportAgentRoundedIcon },
  { title:'Privacy & legal', copy:'For questions about data, terms, or notices.', topic:'Privacy or legal', action:'Ask a legal question', Icon:PrivacyTipRoundedIcon },
];
const contactDetails = [
  { label:'Office address', value:'Astron HQ — Bengaluru, India', Icon:LocationOnRoundedIcon },
  { label:'Email', value:'hello@astron.io', Icon:EmailOutlinedIcon },
  { label:'Phone', value:'+91 80 4719 0000', Icon:PhoneOutlinedIcon },
  { label:'Working hours', value:'Mon – Fri, 9 AM – 6 PM IST', Icon:ScheduleOutlinedIcon },
];
const emptyContactForm: ContactForm = { fullName:'', email:'', company:'', phone:'', topic:'', message:'', website:'' };
export function Contact(){
  const [form,setForm] = useState<ContactForm>(emptyContactForm); const [errors,setErrors] = useState<Partial<Record<keyof ContactForm,string>>>({}); const [successOpen,setSuccessOpen] = useState(false);
  const [createMessage,{isLoading:sending}] = useCreateMessageMutation(); const [submitError,setSubmitError] = useState('');
  const update = (field:keyof ContactForm, value:string) => { setForm(current=>({...current,[field]:value})); if(field==='message') { setErrors(current=>({...current,message:value.trim().length<15?'Message must be at least 15 characters.':undefined})); return; } if(errors[field]) setErrors(current=>({...current,[field]:undefined})); };
  const choosePath = (topic:string) => { update('topic',topic); document.getElementById('contact-form')?.scrollIntoView({behavior:'smooth',block:'start'}); };
  const validate = () => { const next:Partial<Record<keyof ContactForm,string>> = {}; if(!form.fullName.trim()) next.fullName='Please enter your full name.'; if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email='Please enter a valid work email address.'; if(!form.topic) next.topic='Please choose a topic so we can route your message correctly.'; if(form.message.trim().length<15) next.message='Message must be at least 15 characters.'; setErrors(next); return Object.keys(next).length===0; };
  const submit = async (event:React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); if(!validate()) return; if(form.website) return;
    setSubmitError('');
    try {
      await createMessage({
        name: form.fullName, email: form.email, phone: form.phone || undefined,
        company: form.company || undefined, subject: form.topic, message: form.message,
        topic: form.topic, source: 'contact', website: form.website || undefined,
      }).unwrap();
      setForm(emptyContactForm); setSuccessOpen(true);
    } catch (err) {
      setSubmitError(apiErrorMessage(err, 'We could not send your message. Please try again.'));
    }
  };
  return (
    <>
      {/* ===== Hero banner ===== */}
      <PageBanner
        eyebrow="Contact"
        title="Let&apos;s start a conversation."
        copy="Talk to our team. Questions about our company, services, or partnership opportunities? Send us a message and we will connect you with the right person."
        crumb="Contact"
        badge="Typical response: within 1 business day"
      />
      {/* ===== Contact categories ===== */}
      <Container maxWidth="xl" sx={{ maxWidth: 1400, mt:{xs:6,md:8} }}>
        <Grid className="stagger-grid" container spacing={4}>
          {contactPaths.map(path=>(
            <Grid key={path.title} size={{xs:12,md:4}}>
              <Card sx={{ height:'100%', position:'relative', overflow:'hidden', border:'1px solid rgba(23,134,180,.16)', bgcolor:'rgba(5,39,55,.72)', transition:'transform .3s ease, box-shadow .3s ease, border-color .3s ease', '&:hover':{ transform:'translateY(-5px)', borderColor:'rgba(23,134,180,.45)', boxShadow:'0 18px 44px rgba(23,134,180,.12)' } }}>
                <Box sx={{ position:'absolute', width:150, height:150, borderRadius:'50%', background:'radial-gradient(circle, rgba(23,134,180,.12), transparent 60%)', top:-60, right:-50 }} />
                <CardContent sx={{ p:4, position:'relative' }}>
                  <Box sx={{ width:48, height:48, borderRadius:2.5, display:'grid', placeItems:'center', bgcolor:'rgba(23,134,180,.1)', border:'1px solid rgba(23,134,180,.25)', color:'#4fb3da', mb:2.5 }}>
                    <path.Icon fontSize="medium" />
                  </Box>
                  <Typography variant="h6" fontWeight={800}>{path.title}</Typography>
                  {path.topic==='Privacy or legal' ? <Typography component={Link} to="/privacy" color="text.secondary" sx={{ display:'block', mt:1, lineHeight:1.7, fontSize:14, textDecoration:'none', '&:hover':{ color:'#4fb3da' } }}>{path.copy}</Typography> : <Typography color="text.secondary" sx={{ mt:1, lineHeight:1.7, fontSize:14 }}>{path.copy}</Typography>}
                  {path.topic==='Privacy or legal' ? <Button component={Link} to="/privacy" endIcon={<ArrowOutwardRoundedIcon sx={{ fontSize:16 }} />} sx={{ mt:2.5, p:0, color:'#4fb3da', fontWeight:800, fontSize:14, '&:hover':{ bgcolor:'transparent', color:'#fff' } }}>{path.action}</Button> : <Button onClick={()=>choosePath(path.topic)} endIcon={<ArrowOutwardRoundedIcon sx={{ fontSize:16 }} />} sx={{ mt:2.5, p:0, color:'#4fb3da', fontWeight:800, fontSize:14, '&:hover':{ bgcolor:'transparent', color:'#fff' } }}>{path.action}</Button>}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
      {/* ===== Form + contact details ===== */}
      <Container maxWidth="xl" sx={{ maxWidth: 1400, mt:{xs:7,md:10}, pb:{xs:8,md:12} }}>
        <Grid container spacing={{ xs:5, md:7 }} alignItems="flex-start">
          {/* Left: intro + contact details */}
          <Grid className="reveal-dir reveal-left" size={{ xs:12, md:5 }}>
            <Typography variant="overline" color="primary" fontWeight={800} letterSpacing=".14em">GET IN TOUCH</Typography>
            <Typography variant="h2" sx={{ mt:1, fontSize:{xs:30,md:38}, lineHeight:1.15 }}>Let's start the conversation.</Typography>
            <Typography color="text.secondary" sx={{ mt:2, lineHeight:1.75 }}>
              From early-stage startups to global enterprises, we build software that grows with you. Tell us about your project and we'll get back to you shortly.
            </Typography>
            <Grid className="stagger-grid" container spacing={2.5} sx={{ mt:3.5 }}>
              {contactDetails.map(detail=>(
                <Grid key={detail.label} size={{ xs:12, sm:6 }}>
                  <Card sx={{ height:'100%', border:'1px solid rgba(23,134,180,.15)', bgcolor:'rgba(5,39,55,.72)', transition:'transform .3s ease, border-color .3s ease', '&:hover':{ transform:'translateY(-3px)', borderColor:'rgba(23,134,180,.4)' } }}>
                    <CardContent sx={{ p:3, display:'flex', gap:1.75, alignItems:'flex-start' }}>
                      <Box sx={{ width:38, height:38, flexShrink:0, borderRadius:2, display:'grid', placeItems:'center', bgcolor:'rgba(23,134,180,.1)', border:'1px solid rgba(23,134,180,.22)', color:'#4fb3da' }}>
                        <detail.Icon fontSize="small" />
                      </Box>
                      <Box>
                        <Typography variant="caption" sx={{ color:'#7bc0df', fontWeight:700, letterSpacing:'.08em', textTransform:'uppercase', fontSize:10 }}>{detail.label}</Typography>
                        <Typography sx={{ mt:.5, fontSize:14, fontWeight:600, lineHeight:1.5 }}>{detail.value}</Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
            <Typography variant="body2" color="text.secondary" sx={{ mt:4, lineHeight:1.7, fontSize:13 }}>
              Live support is available only through an approved, human-staffed support platform. Until one is connected, please use the secure contact form.
            </Typography>
          </Grid>
          {/* Right: contact form */}
          <Grid className="reveal-dir reveal-right" size={{ xs:12, md:7 }}>
            <Card id="contact-form" sx={{ border:'1px solid rgba(23,134,180,.18)', bgcolor:'rgba(5,39,55,.72)', boxShadow:'0 24px 70px rgba(2,16,24,.35)' }}>
            <CardContent sx={{p:{xs:3,md:4.5}}}>
              <Stack component="form" spacing={3} noValidate onSubmit={submit}>
                <Box>
                  <Typography variant="h4" fontWeight={800} sx={{ fontSize:{xs:24,md:28} }}>Send us a message</Typography>
                  <Typography color="text.secondary" sx={{ mt:.75, fontSize:14 }}>Fill out the form below and we'll get back to you shortly.</Typography>
                </Box>
                {Object.keys(errors).length>0 && <Alert severity="error" role="alert">Please review the highlighted fields and try again.</Alert>}
                {submitError && <Alert severity="error" role="alert">{submitError}</Alert>}
                <Stack direction={{xs:'column',sm:'row'}} spacing={2.5}>
                  <TextField fullWidth required label="Full name" value={form.fullName} onChange={e=>update('fullName',e.target.value)} error={Boolean(errors.fullName)} helperText={errors.fullName}/>
                  <TextField fullWidth required type="email" label="Work email" value={form.email} onChange={e=>update('email',e.target.value)} error={Boolean(errors.email)} helperText={errors.email}/>
                </Stack>
                <Stack direction={{xs:'column',sm:'row'}} spacing={2.5}>
                  <TextField fullWidth label="Company" value={form.company} onChange={e=>update('company',e.target.value)}/>
                  <TextField fullWidth type="tel" label="Phone number" value={form.phone} onChange={e=>update('phone',e.target.value)}/>
                </Stack>
                <TextField select required label="Topic" value={form.topic} onChange={e=>update('topic',e.target.value)} error={Boolean(errors.topic)} helperText={errors.topic}>
                  {contactTopics.map(topic=><MenuItem key={topic} value={topic}>{topic}</MenuItem>)}
                </TextField>
                <TextField required multiline minRows={4} label="Message" value={form.message} onChange={e=>update('message',e.target.value)} error={Boolean(errors.message)} helperText={errors.message}/>
                {/* Honeypot */}
                <TextField tabIndex={-1} autoComplete="off" name="website" value={form.website} onChange={e=>update('website',e.target.value)} sx={{position:'absolute',left:'-10000px',width:1,height:1,overflow:'hidden'}} aria-hidden="true"/>
                <Typography variant="body2" color="text.secondary" sx={{lineHeight:1.6,fontSize:13}}>We use your information only to respond to your request. Please do not include passwords, payment information, or other sensitive details.</Typography>
                <Button type="submit" variant="contained" size="large" disabled={form.message.trim().length<15 || sending} endIcon={<ArrowOutwardRoundedIcon />} sx={{alignSelf:'flex-start',mt:1,px:4,py:1.25}}>{sending?'Sending…':'Send message'}</Button>
              </Stack>
            </CardContent>
          </Card>
            <Snackbar open={successOpen} autoHideDuration={4000} onClose={()=>setSuccessOpen(false)} anchorOrigin={{ vertical:'bottom', horizontal:'center' }}>
              <Alert severity="success" variant="filled" onClose={()=>setSuccessOpen(false)} role="status">Message sent successfully!</Alert>
            </Snackbar>
          </Grid>
        </Grid>
        <Typography variant="body2" color="text.secondary" sx={{ mt:5, textAlign:'center', fontSize:13 }}>
          For information about how we handle personal data, please read our <Link to="/privacy#privacy-policy" style={{ color:'#4fb3da' }}>Privacy Policy</Link>.
        </Typography>
      </Container>
    </>
  );
}
/* ============================
   APPLY & PRIVACY — kept from existing
   ============================ */
export function Apply() {
  const navigate = useNavigate();
  const [createMessage, { isLoading }] = useCreateMessageMutation();
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', note: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [sent, setSent] = useState(false);
  const update = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: '' }));
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (form.fullName.trim().length < 2) next.fullName = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Please enter a valid email address.';
    if (form.note.trim().length < 15) next.note = 'Please tell us a little more (at least 15 characters).';
    setErrors(next);
    setSubmitError('');
    if (Object.keys(next).length) return;
    try {
      await createMessage({
        name: form.fullName,
        email: form.email,
        phone: form.phone || undefined,
        subject: 'General application',
        message: form.note,
        topic: 'Careers',
        source: 'contact',
      }).unwrap();
      setSent(true);
      setForm({ fullName: '', email: '', phone: '', note: '' });
    } catch (err) {
      setSubmitError(apiErrorMessage(err, 'We could not send your application. Please try again.'));
    }
  };
  return (
    <Section eyebrow="APPLICATION" title="Let's build what's next." copy="Share a few details and our talent team will be in touch.">
      <Card sx={{ maxWidth: 760, mt: 5 }}>
        <CardContent sx={{ p: 4 }}>
          {sent ? (
            <Stack spacing={2} alignItems="flex-start">
              <Alert severity="success" sx={{ width: '100%' }}>Application received — our talent team will be in touch shortly.</Alert>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <Button variant="contained" onClick={() => setSent(false)}>Send another</Button>
                <Button variant="outlined" onClick={() => navigate('/careers/jobs')}>Browse open roles</Button>
              </Stack>
            </Stack>
          ) : (
            <Stack component="form" spacing={2} onSubmit={submit} noValidate>
              {submitError && <Alert severity="error" role="alert">{submitError}</Alert>}
              <TextField label="Full name" required fullWidth value={form.fullName} onChange={(e) => update('fullName', e.target.value)} error={Boolean(errors.fullName)} helperText={errors.fullName} />
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField label="Email" type="email" required fullWidth value={form.email} onChange={(e) => update('email', e.target.value)} error={Boolean(errors.email)} helperText={errors.email} />
                <TextField label="Phone" type="tel" fullWidth value={form.phone} onChange={(e) => update('phone', e.target.value)} />
              </Stack>
              <TextField multiline minRows={3} label="What excites you about Astron?" required value={form.note} onChange={(e) => update('note', e.target.value)} error={Boolean(errors.note)} helperText={errors.note} />
              <Button type="submit" variant="contained" disabled={isLoading} sx={{ alignSelf: 'flex-start' }}>{isLoading ? 'Sending…' : 'Submit application'}</Button>
            </Stack>
          )}
        </CardContent>
      </Card>
    </Section>
  );
}
/* ============================
   PRIVACY & LEGAL — Redesigned
   ============================ */
const privacyQuickLinks = [
  { title:'Privacy policy', copy:'How we collect, use and protect your information.', id:'privacy-policy', Icon:PrivacyTipRoundedIcon },
  { title:'Terms & conditions', copy:'The rules that govern the use of our website and services.', id:'terms-conditions', Icon:VerifiedUserRoundedIcon },
  { title:'Cookie policy', copy:'How cookies and similar technologies work on this site.', id:'cookie-policy', Icon:CookieRoundedIcon },
];
const privacySections = [
  {
    id:'privacy-policy', eyebrow:'SECTION 01', title:'Privacy policy',
    intro:'We respect your information and only collect what is necessary to respond to you, deliver our services, and improve Astron.',
    items:[
      ['Information we collect','We collect the information you provide directly through this website — such as your name, email address, phone number and message when you contact us or apply for a role. We also collect limited technical data, such as browser type and pages visited, to understand how the site is used.'],
      ['How we use your information','We use your information only to respond to your requests, process applications, improve our website and communicate with you about our services. We do not sell or rent your personal information to third parties.'],
      ['Legal bases','Where required by law, we process personal data based on your consent, our legitimate interest in operating and improving the website, or compliance with a legal obligation.'],
      ['Data sharing','We share information only with service providers who help us operate the website — for example hosting or email delivery — and only to the extent needed to provide their services. They are bound to protect your data.'],
      ['Data retention & security','We keep personal information only as long as needed for the purposes described here, and we apply reasonable technical and organisational safeguards to protect it. No method of transmission over the internet is completely secure, but we work hard to keep your information safe.'],
      ['Your rights','You may request access to, correction of, or deletion of your personal information, and you can withdraw consent for marketing communications at any time. To exercise any of these rights, contact hello@astron.io.'],
      ['Changes to this policy','We may update this policy from time to time. The latest version will always be posted on this page, with the revision date shown at the top.'],
    ],
  },
  {
    id:'terms-conditions', eyebrow:'SECTION 02', title:'Terms & conditions',
    intro:'These terms govern your use of the Astron website. By using the site you accept them.',
    items:[
      ['Acceptance of terms','By accessing or using the Astron website you agree to these terms. If you do not agree, please do not use the site.'],
      ['Use of the website','You agree to use the website only for lawful purposes, and in a way that does not infringe the rights of, restrict or inhibit anyone else\u2019s use of the site.'],
      ['Intellectual property','All content on this site — including text, graphics, logos and design — is the property of Astron or its licensors and is protected by applicable intellectual-property laws.'],
      ['Third-party links','The site may contain links to third-party websites. We are not responsible for the content or privacy practices of those sites.'],
      ['Disclaimers','The website is provided on an \u201cas is\u201d basis. While we work to keep the information accurate and up to date, we make no warranties of any kind about its completeness, accuracy or availability.'],
      ['Limitation of liability','To the fullest extent permitted by law, Astron will not be liable for any indirect or consequential loss arising from your use of the website.'],
      ['Governing law','These terms are governed by the laws of India, and any disputes will be subject to the exclusive jurisdiction of the courts of Bengaluru, Karnataka.'],
    ],
  },
  {
    id:'cookie-policy', eyebrow:'SECTION 03', title:'Cookie policy',
    intro:'This site uses a small number of cookies to work properly and to understand how it is used.',
    items:[
      ['What cookies are','Cookies are small text files stored on your device when you visit a website. They help sites work properly and give owners insight into how they are used.'],
      ['How we use cookies','We use essential cookies to keep the site working — for example remembering your sign-in state — and optional analytics cookies to understand which pages are most helpful.'],
      ['Managing cookies','You can control or delete cookies through your browser settings at any time. Disabling some cookies may affect parts of the site experience.'],
    ],
  },
];
export function Privacy(){
  const location = useLocation();
  useEffect(()=>{ if(location.hash){ const target=document.getElementById(location.hash.slice(1)); if(target) setTimeout(()=>target.scrollIntoView({behavior:'smooth',block:'start'}),150); } },[location.hash]);
  const jump = (id:string) => document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'start'});
  return (
    <>
      {/* ===== Hero banner ===== */}
      <PageBanner
        eyebrow="Legal"
        title="Privacy & Legal."
        copy="How we handle your data, the terms that govern this website, and everything in between — written in plain language."
        crumb="Privacy & Legal"
        badge="Last updated: September 2026"
      />
      {/* ===== Quick links ===== */}
      <Container maxWidth="xl" sx={{ maxWidth: 1400, mt:{xs:6,md:8} }}>
        <Grid className="stagger-grid" container spacing={4}>
          {privacyQuickLinks.map(link=>(
            <Grid key={link.id} size={{xs:12,md:4}}>
              <Card onClick={()=>jump(link.id)} sx={{ height:'100%', cursor:'pointer', position:'relative', overflow:'hidden', border:'1px solid rgba(23,134,180,.16)', bgcolor:'rgba(5,39,55,.72)', transition:'transform .3s ease, box-shadow .3s ease, border-color .3s ease', '&:hover':{ transform:'translateY(-5px)', borderColor:'rgba(23,134,180,.45)', boxShadow:'0 18px 44px rgba(23,134,180,.12)' } }}>
                <Box sx={{ position:'absolute', width:150, height:150, borderRadius:'50%', background:'radial-gradient(circle, rgba(23,134,180,.12), transparent 60%)', top:-60, right:-50 }} />
                <CardContent sx={{ p:4, position:'relative' }}>
                  <Box sx={{ width:48, height:48, borderRadius:2.5, display:'grid', placeItems:'center', bgcolor:'rgba(23,134,180,.1)', border:'1px solid rgba(23,134,180,.25)', color:'#4fb3da', mb:2.5 }}>
                    <link.Icon fontSize="medium" />
                  </Box>
                  <Typography variant="h6" fontWeight={800}>{link.title}</Typography>
                  <Typography color="text.secondary" sx={{ mt:1, lineHeight:1.7, fontSize:14 }}>{link.copy}</Typography>
                  <Box sx={{ mt:2.5 }}><TextLink>Read the policy</TextLink></Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
      {/* ===== Policy sections ===== */}
      <Container maxWidth="xl" sx={{ maxWidth: 1400, mt:{xs:7,md:10}, pb:{xs:8,md:12} }}>
        {privacySections.map(section=>(
          <Box key={section.id} id={section.id} className="reveal-dir reveal-up" sx={{ scrollMarginTop:110, mb:{xs:6,md:8} }}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box sx={{ width:42, height:42, borderRadius:2, display:'grid', placeItems:'center', bgcolor:'rgba(23,134,180,.1)', border:'1px solid rgba(23,134,180,.25)', color:'#4fb3da' }}>
                <Typography fontWeight={800} sx={{ fontSize:14 }}>{section.eyebrow.replace('SECTION ','')}</Typography>
              </Box>
              <Box>
                <Typography variant="h4" fontWeight={900}>{section.title}</Typography>
                <Typography color="text.secondary" sx={{ fontSize:15 }}>{section.intro}</Typography>
              </Box>
            </Stack>
            <Stack spacing={1.5} sx={{ mt:3 }}>
              {section.items.map(([heading,copy])=>(
                <Accordion key={heading} disableGutters elevation={0} sx={{ bgcolor:'rgba(5,39,55,.72)', border:'1px solid rgba(23,134,180,.14)', borderRadius:'4px !important', overflow:'hidden', '&:before':{ display:'none' }, '&.Mui-expanded':{ margin:0 } }}>
                  <AccordionSummary expandIcon={<ExpandMoreRoundedIcon sx={{ color:'#4fb3da' }} />} sx={{ px:{xs:2,md:3}, py:1, '& .MuiAccordionSummary-content':{ my:1.5 } }}>
                    <Typography fontWeight={800} sx={{ fontSize:16 }}>{heading}</Typography>
                  </AccordionSummary>
                  <AccordionDetails sx={{ px:{xs:2,md:3}, pt:0, pb:2.5 }}>
                    <Typography color="text.secondary" sx={{ lineHeight:1.75, fontSize:14.5 }}>{copy}</Typography>
                  </AccordionDetails>
                </Accordion>
              ))}
            </Stack>
          </Box>
        ))}
        {/* ===== CTA ===== */}
        <Card className="reveal-dir reveal-scale" sx={{ mt:{xs:2,md:4}, bgcolor:'#062e41', color:'white', overflow:'hidden', border:'1px solid rgba(23,134,180,.2)' }}>
          <CardContent sx={{ p:{xs:3,md:5} }}>
            <Grid container spacing={3} alignItems="center">
              <Grid size={{ xs:12, md:8 }}>
                <Typography variant="overline" color="secondary" fontWeight={800} letterSpacing=".14em">STILL HAVE QUESTIONS?</Typography>
                <Typography variant="h3" fontWeight={900} mt={1} sx={{ fontSize:{xs:28,md:40} }}>Ask a legal question.</Typography>
                <Typography sx={{ mt:1.5, color:'rgba(255,255,255,.72)', maxWidth:620, lineHeight:1.7 }}>
                  If anything here is unclear or you would like to exercise your data rights, our team is one message away.
                </Typography>
              </Grid>
              <Grid size={{ xs:12, md:4 }}>
                <Button component={Link} to="/contact" variant="contained" color="secondary" size="large" endIcon={<ArrowOutwardRoundedIcon />} sx={{ transition:'transform .3s ease, box-shadow .3s ease', '&:hover':{ transform:'scale(1.05)', boxShadow:'0 12px 24px rgba(2,16,24,.28)' } }}>
                  Contact our team
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Container>
    </>
  );
}
