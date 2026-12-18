import { useState, type FormEvent } from 'react';
import { Box, Container, Grid, Stack, Typography } from '@mui/material';

import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';

import { useGetSettingsQuery, useCreateMessageMutation, apiErrorMessage } from '../server/client';
import { Kicker, PageBanner, SilberButton } from '../components/public/PublicPageComponents';

/* ═══════════════════════════════════════════════════════════════
   YOUR THOUGHTS — Astron's ideas, inquiries and open doors.

   This page carries the homepage's contact experience (project inquiry
   form, admin-editable contact details and the availability signal) as a
   proper standalone page, alongside the careers invitation. It reuses the
   exact section markup, classes and motion vocabulary from HomeLanding —
   .reveal-section / .reveal-item / .contact-item / .inquiry-form — so the
   typography, colors and animations stay identical to the rest of the site.
   ═══════════════════════════════════════════════════════════════ */

export function OurThoughts() {
  /* Inquiry form — same flow the homepage used (moved, not rewritten). */
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [createMessage] = useCreateMessageMutation();

  /* Contact details come from the database settings (admin-editable). */
  const settingsQuery = useGetSettingsQuery();
  const contactMeta = settingsQuery.data?.contactMeta ?? { email: '', phone: '', hours: '', address: '' };
  const CONTACT_DETAILS = [
    { Icon: PhoneOutlinedIcon, label: 'Call us', value: contactMeta.phone, href: `tel:${contactMeta.phone.replace(/\s/g, '')}` },
    { Icon: EmailOutlinedIcon, label: 'Email us', value: contactMeta.email, href: `mailto:${contactMeta.email}` },
    { Icon: LocationOnRoundedIcon, label: 'Studio', value: contactMeta.address, href: null },
  ];

  const sendInquiry = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    const data = new FormData(event.currentTarget);
    setSendError('');
    setSending(true);
    try {
      await createMessage({
        name: String(data.get('name')),
        email: String(data.get('email')),
        phone: String(data.get('phone')) || undefined,
        company: String(data.get('company')) || undefined,
        subject: 'Project inquiry',
        message: String(data.get('brief')),
        topic: 'Sales inquiry',
        source: 'inquiry',
      }).unwrap();
      setSent(true);
      (event.target as HTMLFormElement).reset();
      window.setTimeout(() => setSent(false), 5000);
    } catch (error) {
      setSendError(apiErrorMessage(error, 'Could not send the inquiry. Please try again.'));
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* ═══════════════ PAGE HERO ═══════════════ */}
      <PageBanner
        eyebrow="Your thoughts"
        title="Where ideas meet open doors."
        copy="The thinking behind our work, and the fastest way to reach the team behind it. Share a project, ask about building your career here, or simply say hello."
        crumb="Your Thoughts"
        badge="Typical response: within 1 business day"
      />

      <Box component="section" aria-label="Your Thoughts" sx={{ py: { xs: 6, md: 8 }, background: 'linear-gradient(180deg, rgba(6,46,65,.55), rgba(5,39,55,.5))' }}>
        <Container>
          <Grid container spacing={{ xs: 3, md: 6 }} alignItems="center">
            <Grid size={{ xs: 12, md: 6 }}>
              <Box
                component="img"
                src="/images/presentation-meeting.png"
                alt="Team members sharing ideas during a collaborative meeting"
                loading="lazy"
                sx={{ display: 'block', width: '100%', aspectRatio: { xs: '4 / 3', md: '16 / 10' }, objectFit: 'cover', borderRadius: 2, border: '1px solid rgba(224,236,244,.2)' }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Kicker>Your Thoughts</Kicker>
              <Typography variant="h2" className="display-title" sx={{ mt: 2, fontSize: { xs: 28, md: 42 } }}>
                Good ideas grow when they are shared.
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 2, lineHeight: 1.85 }}>
                Tell us what you are thinking about. We are ready to listen, exchange perspectives and explore what we can build together.
              </Typography>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* ═══════════════ CONTACT — moved from the homepage ═══════════════
          Same two-column layout, copy, classes and reveals the homepage
          used: contact details + availability on the left, the project
          inquiry form on the right. */}
      <Box
        component="section"
        className="diag-texture diagonal-section"
        sx={{
          py: { xs: 8, md: 12 },
          background: 'linear-gradient(180deg, rgba(6,46,65,.55), rgba(5,39,55,.5))',
        }}
      >
        <Container>
          <Grid container spacing={{ xs: 6, md: 8 }}>
            <Grid size={{ xs: 12, md: 5 }}>
              <Box className="reveal-section">
                <Kicker>Contact</Kicker>
                <Typography
                  variant="h2"
                  className="display-title reveal-item"
                  sx={{
                    mt: 2.5,
                    fontSize: { xs: 'clamp(24px, 4.4vw, 38px)', md: 'clamp(30px, 3.6vw, 46px)' },
                  }}
                >
                  Tell us about
                  <Box component="span" sx={{ display: 'block', color: '#4fb3da' }}>
                    your project
                  </Box>
                </Typography>
                <Typography
                  className="reveal-item"
                  sx={{ mt: 3, color: 'rgba(231,244,250,.58)', fontSize: 15, lineHeight: 1.85, maxWidth: 400 }}
                >
                  Send a few lines about what you want to build. We reply with next steps and a
                  realistic estimate — usually within one working day.
                </Typography>

                <Stack className="reveal-item" spacing={3} sx={{ mt: 5 }}>
                  {CONTACT_DETAILS.map(({ Icon, label, value, href }) => (
                    <Box
                      key={label}
                      className="contact-item"
                      {...(href ? { component: 'a', href } : {})}
                    >
                      <Icon className="ci-icon" sx={{ fontSize: 20 }} />
                      <Box>
                        <Typography className="ci-label" component="span">
                          {label}
                        </Typography>
                        <Typography sx={{ fontSize: 14, color: 'rgba(231,244,250,.74)' }}>
                          {value}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Stack>

                <Box
                  className="reveal-item"
                  sx={{
                    mt: 5,
                    p: 2.5,
                    border: '1px solid rgba(38,156,204,.2)',
                    borderRadius: 2,
                    bgcolor: 'rgba(23,134,180,.06)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.75,
                  }}
                >
                  <Box
                    sx={{
                      width: 9,
                      height: 9,
                      borderRadius: '50%',
                      bgcolor: '#3ddc97',
                      boxShadow: '0 0 12px rgba(61,220,151,.6)',
                      animation: 'dot-bounce 2.4s ease-in-out infinite',
                    }}
                  />
                  <Box>
                    <Typography
                      sx={{
                        fontSize: 10,
                        fontWeight: 700,
                        letterSpacing: '.26em',
                        textTransform: 'uppercase',
                        color: 'rgba(231,244,250,.45)',
                      }}
                    >
                      Availability
                    </Typography>
                    <Typography sx={{ fontSize: 14, color: 'rgba(231,244,250,.8)', mt: 0.25 }}>
                      Currently booking new engagements
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Grid>

            <Grid size={{ xs: 12, md: 7 }}>
              <Box className="reveal-section" sx={{ pt: { xs: 0, md: 3 } }}>
                <Typography
                  sx={{
                    fontSize: 10.5,
                    fontWeight: 700,
                    letterSpacing: '.3em',
                    textTransform: 'uppercase',
                    color: '#4fb3da',
                    mb: 3.5,
                  }}
                >
                  Project inquiry
                </Typography>

                <form
                  className="inquiry-form"
                  onSubmit={sendInquiry}
                >
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Box className="field">
                        <Box component="label" htmlFor="astron-name">
                          Name
                        </Box>
                        <input id="astron-name" name="name" type="text" placeholder="Your full name" required />
                      </Box>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Box className="field">
                        <Box component="label" htmlFor="astron-email">
                          Email
                        </Box>
                        <input id="astron-email" name="email" type="email" placeholder="you@company.com" required />
                      </Box>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Box className="field">
                        <Box component="label" htmlFor="astron-phone">
                          Mobile number
                        </Box>
                        <input id="astron-phone" name="phone" type="tel" autoComplete="tel" placeholder="Your mobile number" />
                      </Box>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Box className="field">
                        <Box component="label" htmlFor="astron-company">
                          Company
                        </Box>
                        <input id="astron-company" name="company" type="text" placeholder="Organisation (optional)" />
                      </Box>
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <Box className="field">
                        <Box component="label" htmlFor="astron-brief">
                          Project brief
                        </Box>
                        <textarea
                          id="astron-brief"
                          name="brief"
                          placeholder="What do you want to build, and by when?"
                          required
                        />
                      </Box>
                    </Grid>
                  </Grid>

                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={2}
                    alignItems={{ xs: 'stretch', sm: 'center' }}
                    sx={{ mt: 0.5 }}
                  >
                    <SilberButton size="large" data-magnetic="8" {...{ type: 'submit', disabled: sending }}>
                      {sending ? 'Sending…' : 'Send inquiry'}
                    </SilberButton>
                    {sent && (
                      <Typography sx={{ fontSize: 13, color: '#3ddc97', letterSpacing: '.02em' }}>
                        Message sent — we will reply within one working day.
                      </Typography>
                    )}
                    {sendError && (
                      <Typography sx={{ fontSize: 13, color: '#f87171', letterSpacing: '.02em' }}>
                        {sendError}
                      </Typography>
                    )}
                  </Stack>

                  <Typography className="form-note">
                    Or write to hello@astron.io — a human reads every message.
                  </Typography>
                </form>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* ═══════════════ CAREERS BAND ═══════════════
          The careers invitation that lived on the homepage — same copy,
          gradient and sweep-button treatment. */}
      <Box
        component="section"
        sx={{ background: 'linear-gradient(120deg, rgba(6,46,65,.72), rgba(5,39,55,.72) 70%)', color: '#fff' }}
      >
        <Container sx={{ py: { xs: 7, md: 10 } }}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={4}
            alignItems={{ xs: 'flex-start', md: 'center' }}
            justifyContent="space-between"
          >
            <Box>
              <Kicker>Careers</Kicker>

              <Typography variant="h3" className="display-title reveal-item" sx={{ fontSize: { xs: 'clamp(24px, 4vw, 38px)' }, mt: 2, maxWidth: 640 }}>
                Build your next chapter with us.
              </Typography>

              <Typography className="reveal-item" sx={{ color: 'rgba(231,244,250,.7)', maxWidth: 640, mt: 1.5, lineHeight: 1.8 }}>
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
