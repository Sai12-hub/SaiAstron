import { Box } from '@mui/material';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { PageTransition } from '../public/PublicPageComponents';
import { SiteBackground, variantForPath } from '../SiteBackground';
import { RouteTransition } from '../ModuleVisual';

export function PublicLayout() {
  const { pathname } = useLocation();
  /* Hook for styles that align the careers screens with the rest of the site
     (see "Careers typography alignment" in globals.css). */
  const area = pathname.startsWith('/careers') ? 'careers-area' : undefined;

  return (
    <Box className="astron-ui" sx={{ position: 'relative' }}>
      {/* Fixed animated backdrop shared by every public page; the motif
          changes per page group (see SiteBackground.variantForPath). */}
      <SiteBackground variant={variantForPath(pathname)} />
      <Header />
      <RouteTransition />
      <Box component="main" className={area} sx={{ position: 'relative', zIndex: 1 }}>
        <PageTransition>
          <Outlet />
        </PageTransition>
      </Box>
      <Box sx={{ position: 'relative', zIndex: 1 }}>
        <Footer />
      </Box>
    </Box>
  );
}
