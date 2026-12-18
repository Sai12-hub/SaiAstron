/* Split-screen auth shell — identical to the Astron website's admin
   sign-in screen (animated brand panel left, form card right). */
import type { ReactNode } from 'react';
import { Box, IconButton, Stack, Typography } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import AdminPanelSettingsRoundedIcon from '@mui/icons-material/AdminPanelSettingsRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import { AstronLogo } from './AstronLogo';
import { WEBSITE_URL } from '../config';

function BrandPanel({ eyebrow, lines, copy }: { eyebrow: string; lines: string[]; copy: string }) {
  return (
    <Box className="auth-brand">
      <span className="auth-orb o1" />
      <span className="auth-orb o2" />
      <span className="auth-orb o3" />

      {/* Orbit system with glowing core — shield for admin, A for user */}
      <Box className="auth-orbit-wrap">
        <span className="auth-ring" />
        <span className="auth-ring r2" />
        <span className="auth-ring r3" />
        <span className="auth-ring-spin"><i className="auth-sat" /></span>
        <span className="auth-ring-spin rev"><i className="auth-sat s2" /></span>
        <Box className="auth-core">
          <span className="auth-core-mark">
            <AstronLogo size={58} />
          </span>
        </Box>
      </Box>

      {/* Tagline — masked line reveal */}
      <Box className="auth-tagline">
        <Typography variant="overline" sx={{ color: '#4fb3da', fontWeight: 700, letterSpacing: '.3em' }}>
          {eyebrow}
        </Typography>
        <Box className="auth-headline" component="h2">
          {lines.map((line, index) => (
            <span key={line} style={{ animationDelay: `${0.25 + index * 0.14}s` }}>{line}</span>
          ))}
        </Box>
        <Typography className="auth-copy">{copy}</Typography>
        <a href={WEBSITE_URL} className="auth-story">
          {`Back to the site `}
          <ArrowForwardRoundedIcon sx={{ fontSize: 15 }} />
        </a>
      </Box>
    </Box>
  );
}

export function AuthLayout({
  title,
  description,
  onClose,
  children,
  variant = 'user',
  backdrop,
}: {
  title: ReactNode;
  description: ReactNode;
  onClose?: () => void;
  children: ReactNode;
  variant?: 'user' | 'admin';
  backdrop?: ReactNode;
}) {
  const admin = variant === 'admin';
  return (
    <Box className={`auth-screen blueprint${admin ? ' auth-admin' : ''}${backdrop ? ' has-backdrop' : ''}`}>
      {backdrop}
      <BrandPanel
        eyebrow={admin ? 'Administrator Access' : 'AstronUp'}
        lines={admin ? ['Control', 'center.'] : ['Whoa, new', 'look.']}
        copy={admin
          ? 'Restricted area. Manage jobs, applications, messages and site content — everything that powers the Astron website.'
          : "Our fresh look is inspired by you — the people who build what's next. One account for careers, updates and everything Astron."}
      />
      <Box className="auth-form-side">
        {onClose && (
          <IconButton className="auth-close" onClick={onClose} aria-label="Close">
            <CloseRoundedIcon />
          </IconButton>
        )}
        <Box className="auth-form-card">
          {/* Role pill — instantly shows which side you are on */}
          <Stack direction="row" justifyContent="center" sx={{ mb: 1.25 }}>
            <Stack
              direction="row"
              alignItems="center"
              spacing={1}
              className={`auth-role-pill${admin ? ' admin' : ''}`}
            >
              {admin
                ? <AdminPanelSettingsRoundedIcon sx={{ fontSize: 15 }} />
                : <PersonRoundedIcon sx={{ fontSize: 15 }} />}
              <Typography component="span" sx={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '.22em' }}>
                {admin ? 'ADMIN PORTAL' : 'USER PORTAL'}
              </Typography>
            </Stack>
          </Stack>
          <Typography className="auth-title" variant="h4">{title}</Typography>
          <Typography className="auth-sub">{description}</Typography>
          {children}
        </Box>
      </Box>
    </Box>
  );
}

