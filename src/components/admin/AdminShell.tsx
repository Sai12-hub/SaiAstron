import { useEffect, useMemo, useRef, useState, type ElementType } from 'react';
import { Autocomplete, Avatar, Badge, Box, Breadcrumbs, Container, Divider, Drawer, IconButton, InputAdornment, Link as MuiLink, List, ListItemButton, ListItemIcon, ListItemText, Menu, MenuItem, Popover, Stack, TextField, ThemeProvider, Tooltip, Typography, useMediaQuery } from '@mui/material';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import GroupRoundedIcon from '@mui/icons-material/GroupRounded';
import WorkOutlineRoundedIcon from '@mui/icons-material/WorkOutlineRounded';
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
import EventNoteRoundedIcon from '@mui/icons-material/EventNoteRounded';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import BadgeRoundedIcon from '@mui/icons-material/BadgeRounded';
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded';
import MarkEmailReadRoundedIcon from '@mui/icons-material/MarkEmailReadRounded';
import ManageAccountsRoundedIcon from '@mui/icons-material/ManageAccountsRounded';
import AssignmentIndRoundedIcon from '@mui/icons-material/AssignmentIndRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import NotificationsNoneRoundedIcon from '@mui/icons-material/NotificationsNoneRounded';
import KeyboardDoubleArrowLeftRoundedIcon from '@mui/icons-material/KeyboardDoubleArrowLeftRounded';
import KeyboardDoubleArrowRightRoundedIcon from '@mui/icons-material/KeyboardDoubleArrowRightRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import NavigateNextRoundedIcon from '@mui/icons-material/NavigateNextRounded';
import { Link as RouterLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AstronBrand } from '../AstronLogo';
import { WEBSITE_URL } from '../../config';
import { currentAdmin } from '../../server/session';
import { useGetApplicationsQuery, useGetEmployeesQuery, useGetJobsQuery, useGetMessagesQuery } from '../../server/client';
import { adminDarkTheme } from '../../styles/adminTheme';

type NavItem = { label: string; to: string; Icon: ElementType; end?: boolean };
const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  { title: 'Workspace', items: [
    { label: 'Overview', to: '/', Icon: DashboardRoundedIcon, end: true },
    { label: 'Job management', to: '/jobs', Icon: WorkOutlineRoundedIcon },
    { label: 'Applications', to: '/applications', Icon: AssignmentIndRoundedIcon },
    { label: 'Employees', to: '/employees', Icon: BadgeRoundedIcon },
    { label: 'Messages', to: '/contact-messages', Icon: MailOutlineRoundedIcon },
  ] },
  { title: 'Website', items: [
    { label: 'Activities', to: '/activities', Icon: EventNoteRoundedIcon },
    { label: 'Site content', to: '/site-content', Icon: TuneRoundedIcon },
    { label: 'Subscribers', to: '/subscribers', Icon: MarkEmailReadRoundedIcon },
  ] },
  { title: 'Administration', items: [
    { label: 'People', to: '/users', Icon: GroupRoundedIcon },
    { label: 'Audit log', to: '/audit-log', Icon: HistoryRoundedIcon },
    { label: 'My account', to: '/account', Icon: ManageAccountsRoundedIcon },
  ] },
];
const ALL_ITEMS = NAV_GROUPS.flatMap((g) => g.items);
const SEGMENT_LABELS: Record<string, string> = { add: 'New', edit: 'Edit' };
const COLLAPSE_KEY = 'astron-admin-sidebar-collapsed';
const EXPANDED = 264;
const COLLAPSED = 84;

type SearchHit = { group: string; label: string; sub: string; to: string };

export function AdminShell({ onSignOut }: { onSignOut: () => void }) {
  const navigate = useNavigate();
  const location = useLocation();
  const desktop = useMediaQuery('(min-width:900px)');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === '1');
  const [notifAnchor, setNotifAnchor] = useState<HTMLElement | null>(null);
  const [profileAnchor, setProfileAnchor] = useState<HTMLElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const admin = currentAdmin();

  const jobs = useGetJobsQuery().data ?? [];
  const applications = useGetApplicationsQuery().data ?? [];
  const messages = useGetMessagesQuery().data ?? [];
  const employees = useGetEmployeesQuery().data ?? [];

  const newApplications = applications.filter((a) => a.status === 'New');
  const unreadMessages = messages.filter((m) => m.status === 'Unread');
  const attention = newApplications.length + unreadMessages.length;

  useEffect(() => { localStorage.setItem(COLLAPSE_KEY, collapsed ? '1' : '0'); }, [collapsed]);
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);
  /* Ctrl/⌘+K or "/" focuses global search */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest('input, textarea, select, [contenteditable="true"]');
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) { e.preventDefault(); searchRef.current?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const isActive = (to: string, end?: boolean) => (end ? location.pathname === to : location.pathname.startsWith(to));
  const countFor = (to: string) => (to === '/applications' ? newApplications.length : to === '/contact-messages' ? unreadMessages.length : 0);

  const searchHits = useMemo<SearchHit[]>(() => [
    ...jobs.map((j) => ({ group: 'Jobs', label: j.title, sub: `${j.team} · ${j.location} · ${j.status}`, to: `/jobs/edit/${j.id}` })),
    ...applications.map((a) => ({ group: 'Applications', label: a.candidateName, sub: `${a.jobTitle} · ${a.status}`, to: `/applications/${a.id}` })),
    ...employees.map((e) => ({ group: 'Employees', label: e.fullName, sub: `${e.designation} · ${e.department}`, to: `/employees/edit/${e.id}` })),
    ...messages.map((m) => ({ group: 'Messages', label: m.subject || m.name, sub: `${m.name} · ${m.status}`, to: `/contact-messages/${m.id}` })),
    ...ALL_ITEMS.map((i) => ({ group: 'Pages', label: i.label, sub: 'Go to page', to: i.to })),
  ], [jobs, applications, employees, messages]);

  /* Breadcrumbs from the route */
  const crumbs = useMemo(() => {
    const parts = location.pathname.split('/').filter(Boolean);
    const out: { label: string; to: string }[] = [{ label: 'Overview', to: '/' }];
    let path = '';
    parts.forEach((part) => {
      path += `/${part}`;
      const nav = ALL_ITEMS.find((i) => i.to === path);
      const label = nav?.label ?? SEGMENT_LABELS[part] ?? (/^\d+$/.test(part) ? 'Details' : part);
      if (part === 'edit') return; // "edit/:id" reads better as one crumb
      out.push({ label: /^\d+$/.test(part) && parts.includes('edit') ? 'Edit' : label, to: path });
    });
    return out;
  }, [location.pathname]);

  const width = desktop ? (collapsed ? COLLAPSED : EXPANDED) : EXPANDED;
  const mini = desktop && collapsed;
  const initials = (admin?.username ?? 'A').split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();

  const sidebar = (
    <ThemeProvider theme={adminDarkTheme}>
      <Box className="ax-side" sx={{ width, height: '100%', display: 'flex', flexDirection: 'column', background: 'linear-gradient(180deg, #071D36 0%, #0B2942 70%, #0A3C55 100%)', color: 'text.primary', transition: 'width .26s cubic-bezier(.22,1,.36,1)', overflowX: 'hidden' }}>
        <Box className="ax-side-brand" sx={{ m: 1.5, mb: 1, borderRadius: 3, bgcolor: '#fff', display: 'grid', placeItems: 'center', height: 64, boxShadow: '0 8px 24px rgba(0,0,0,.18)' }}>
          {mini ? <AstronBrand variant="mark" height={38} /> : <AstronBrand variant="lockup" height={40} />}
        </Box>
        <Box component="nav" aria-label="Admin sections" sx={{ flex: 1, overflowY: 'auto', px: 1.25, pb: 2 }}>
          {NAV_GROUPS.map((group) => (
            <Box key={group.title} sx={{ mt: 2 }}>
              {!mini && <Typography sx={{ px: 1.5, mb: .75, fontSize: 10.5, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'rgba(152,213,238,.7)' }}>{group.title}</Typography>}
              <List disablePadding>
                {group.items.map(({ label, to, Icon, end }) => {
                  const active = isActive(to, end);
                  const count = countFor(to);
                  const button = (
                    <ListItemButton key={to} component={RouterLink} to={to} selected={active} aria-current={active ? 'page' : undefined} className="ax-side-item"
                      sx={{ mb: .5, minHeight: 44, px: mini ? 0 : 1.5, justifyContent: mini ? 'center' : 'flex-start', color: active ? '#fff' : 'rgba(225,242,250,.78)', '&.Mui-selected, &.Mui-selected:hover': { background: 'linear-gradient(110deg, rgba(23,134,180,.55), rgba(15,94,131,.35))', boxShadow: 'inset 3px 0 0 #4FB3DA' }, '&:hover': { bgcolor: 'rgba(152,213,238,.08)' } }}>
                      <ListItemIcon sx={{ minWidth: mini ? 0 : 36, color: active ? '#98D5EE' : 'rgba(152,213,238,.75)' }}>
                        <Badge color="info" variant="dot" invisible={!mini || count === 0}><Icon fontSize="small" /></Badge>
                      </ListItemIcon>
                      {!mini && <ListItemText primary={label} slotProps={{ primary: { fontWeight: active ? 700 : 500, fontSize: 14 } }} />}
                      {!mini && count > 0 && <Box component="span" sx={{ minWidth: 22, height: 20, px: .75, borderRadius: 10, bgcolor: '#4FB3DA', color: '#071D36', fontSize: 11.5, fontWeight: 800, display: 'grid', placeItems: 'center' }} aria-label={`${count} new`}>{count}</Box>}
                    </ListItemButton>
                  );
                  return mini ? <Tooltip key={to} title={count ? `${label} · ${count} new` : label} placement="right">{button}</Tooltip> : button;
                })}
              </List>
            </Box>
          ))}
        </Box>
        {desktop && (
          <Box sx={{ p: 1.25, borderTop: '1px solid rgba(152,213,238,.12)' }}>
            <ListItemButton onClick={() => setCollapsed((c) => !c)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} sx={{ minHeight: 40, justifyContent: mini ? 'center' : 'flex-start', px: mini ? 0 : 1.5, color: 'rgba(225,242,250,.7)' }}>
              <ListItemIcon sx={{ minWidth: mini ? 0 : 36, color: 'inherit' }}>{collapsed ? <KeyboardDoubleArrowRightRoundedIcon fontSize="small" /> : <KeyboardDoubleArrowLeftRoundedIcon fontSize="small" />}</ListItemIcon>
              {!mini && <ListItemText primary="Collapse" slotProps={{ primary: { fontSize: 13 } }} />}
            </ListItemButton>
          </Box>
        )}
      </Box>
    </ThemeProvider>
  );

  return (
    <Box className="admin-shell ax-admin" sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <a className="ax-skip-link" href="#admin-main">Skip to content</a>
      {desktop ? (
        <Box component="aside" sx={{ width, flexShrink: 0, position: 'sticky', top: 0, height: '100vh', transition: 'width .26s cubic-bezier(.22,1,.36,1)' }}>{sidebar}</Box>
      ) : (
        <Drawer open={mobileOpen} onClose={() => setMobileOpen(false)} slotProps={{ paper: { sx: { width: EXPANDED, border: 'none' } } }}>{sidebar}</Drawer>
      )}

      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <Box component="header" className="ax-topbar" sx={{ position: 'sticky', top: 0, zIndex: 20, display: 'flex', alignItems: 'center', gap: { xs: 1, md: 2 }, px: { xs: 1.5, sm: 3 }, height: 68, bgcolor: 'rgba(255,255,255,.86)', backdropFilter: 'blur(12px)', borderBottom: '1px solid', borderColor: 'divider' }}>
          {!desktop && <IconButton onClick={() => setMobileOpen(true)} aria-label="Open navigation"><MenuRoundedIcon /></IconButton>}
          <Breadcrumbs aria-label="Breadcrumb" separator={<NavigateNextRoundedIcon sx={{ fontSize: 16 }} />} sx={{ display: { xs: 'none', sm: 'flex' }, minWidth: 0, '& ol': { flexWrap: 'nowrap' } }}>
            {crumbs.map((c, i) => i === crumbs.length - 1
              ? <Typography key={c.to} fontWeight={700} fontSize={14} color="text.primary" noWrap aria-current="page">{c.label}</Typography>
              : <MuiLink key={c.to} component={RouterLink} to={c.to} underline="hover" fontSize={14} color="text.secondary" noWrap>{c.label}</MuiLink>)}
          </Breadcrumbs>
          <Box sx={{ flex: 1 }} />
          <Autocomplete
            size="small"
            options={searchHits}
            groupBy={(o) => o.group}
            getOptionLabel={(o) => o.label}
            filterOptions={(opts, state) => { const q = state.inputValue.trim().toLowerCase(); if (!q) return opts.filter((o) => o.group === 'Pages'); return opts.filter((o) => `${o.label} ${o.sub}`.toLowerCase().includes(q)).slice(0, 30); }}
            onChange={(_, hit) => { if (hit) navigate(hit.to); }}
            value={null}
            blurOnSelect
            clearOnBlur
            noOptionsText="No matches in jobs, applications, employees or messages"
            renderOption={(props, o) => { const { key, ...rest } = props as typeof props & { key: string }; return <li key={key} {...rest}><Box sx={{ minWidth: 0 }}><Typography fontSize={14} fontWeight={600} noWrap>{o.label}</Typography><Typography fontSize={12} color="text.secondary" noWrap>{o.sub}</Typography></Box></li>; }}
            sx={{ width: { xs: 170, sm: 260, md: 340 } }}
            renderInput={(params) => (
              <TextField {...params} inputRef={searchRef} placeholder="Search everything…" aria-label="Global search"
                slotProps={{ input: { ...params.InputProps, startAdornment: <InputAdornment position="start"><SearchRoundedIcon fontSize="small" sx={{ color: 'text.secondary' }} /></InputAdornment>, endAdornment: desktop ? <Box component="kbd" sx={{ fontSize: 11, px: .75, py: .1, borderRadius: 1, border: '1px solid', borderColor: 'divider', color: 'text.secondary', fontFamily: 'inherit' }}>Ctrl K</Box> : null } }} />
            )}
          />
          <Tooltip title="Notifications">
            <IconButton onClick={(e) => setNotifAnchor(e.currentTarget)} aria-label={`Notifications, ${attention} need attention`} aria-haspopup="true">
              <Badge badgeContent={attention} color="primary" max={99}><NotificationsNoneRoundedIcon /></Badge>
            </IconButton>
          </Tooltip>
          <IconButton onClick={(e) => setProfileAnchor(e.currentTarget)} aria-label="Account menu" aria-haspopup="true" sx={{ p: .5 }}>
            <Avatar sx={{ width: 36, height: 36, fontSize: 14, fontWeight: 700, background: 'linear-gradient(135deg, #0F5E83, #1786B4)' }}>{initials}</Avatar>
          </IconButton>
        </Box>

        <Popover open={Boolean(notifAnchor)} anchorEl={notifAnchor} onClose={() => setNotifAnchor(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }} slotProps={{ paper: { sx: { width: 360, maxWidth: 'calc(100vw - 24px)' } } }}>
          <Box sx={{ px: 2.25, py: 1.75 }}><Typography fontWeight={700}>Notifications</Typography><Typography variant="body2" color="text.secondary">{attention ? `${attention} item${attention === 1 ? '' : 's'} need your attention` : 'You are all caught up.'}</Typography></Box>
          <Divider />
          <List dense sx={{ maxHeight: 360, overflowY: 'auto', py: 0 }}>
            {newApplications.slice(0, 6).map((a) => (
              <ListItemButton key={`a${a.id}`} onClick={() => { setNotifAnchor(null); navigate(`/applications/${a.id}`); }}>
                <ListItemIcon sx={{ minWidth: 40 }}><AssignmentIndRoundedIcon sx={{ color: 'primary.light' }} /></ListItemIcon>
                <ListItemText primary={`New application — ${a.candidateName}`} secondary={a.jobTitle} slotProps={{ primary: { fontSize: 13.5, fontWeight: 600 } }} />
              </ListItemButton>
            ))}
            {unreadMessages.slice(0, 6).map((m) => (
              <ListItemButton key={`m${m.id}`} onClick={() => { setNotifAnchor(null); navigate(`/contact-messages/${m.id}`); }}>
                <ListItemIcon sx={{ minWidth: 40 }}><MailOutlineRoundedIcon sx={{ color: 'primary.light' }} /></ListItemIcon>
                <ListItemText primary={`Unread message — ${m.name}`} secondary={m.subject} slotProps={{ primary: { fontSize: 13.5, fontWeight: 600 } }} />
              </ListItemButton>
            ))}
          </List>
          {attention > 0 && <><Divider /><Stack direction="row" justifyContent="space-between" sx={{ px: 2, py: 1 }}>
            <MuiLink component={RouterLink} to="/applications" onClick={() => setNotifAnchor(null)} fontSize={13} underline="hover">All applications</MuiLink>
            <MuiLink component={RouterLink} to="/contact-messages" onClick={() => setNotifAnchor(null)} fontSize={13} underline="hover">All messages</MuiLink>
          </Stack></>}
        </Popover>

        <Menu anchorEl={profileAnchor} open={Boolean(profileAnchor)} onClose={() => setProfileAnchor(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
          <Box sx={{ px: 2, py: 1.25, minWidth: 240 }}><Typography fontWeight={700}>{admin?.username ?? 'Administrator'}</Typography><Typography variant="body2" color="text.secondary">{admin?.email}</Typography></Box>
          <Divider />
          <MenuItem onClick={() => { setProfileAnchor(null); navigate('/account'); }}><ListItemIcon><ManageAccountsRoundedIcon fontSize="small" /></ListItemIcon>My account</MenuItem>
          <MenuItem component="a" href={WEBSITE_URL} target="_blank" rel="noopener" onClick={() => setProfileAnchor(null)}><ListItemIcon><OpenInNewRoundedIcon fontSize="small" /></ListItemIcon>View website</MenuItem>
          <Divider />
          <MenuItem onClick={() => { setProfileAnchor(null); onSignOut(); }} sx={{ color: 'error.main' }}><ListItemIcon><LogoutRoundedIcon fontSize="small" sx={{ color: 'error.main' }} /></ListItemIcon>Sign out</MenuItem>
        </Menu>

        <Container component="main" id="admin-main" tabIndex={-1} maxWidth="xl" sx={{ py: { xs: 3, md: 4 }, outline: 'none' }} key={location.pathname} className="ax-admin-main">
          <Outlet />
        </Container>
      </Box>
    </Box>
  );
}
