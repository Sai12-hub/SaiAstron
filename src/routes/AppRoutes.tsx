import { Route, Routes } from 'react-router-dom';
import { NotFound } from '../pages/NotFound';
import { RouteMeta } from '../components/layout/RouteMeta';
import { ThemeProvider } from '@mui/material/styles';
import { PublicLayout } from '../components/layout/PublicLayout';
import { About, Activities, Apply, Contact, JobDetail, Privacy, Services } from '../pages/PublicPages';
import { HomeLanding as Home } from '../pages/HomeLanding';
import { OurThoughts } from '../pages/OurThoughts';
import { ApplicationWizard, ApplicationStatus, CandidateSignup, CareersFaq, CareersLanding, JobDetailPlatform, Jobs, LifeAtAstron, LinkedInGate } from '../pages/CareersPlatform';
import { UserSignIn, UserSignUp, UserForgotPassword } from '../pages/UserAuth';
import { adminTheme } from '../styles/adminTheme';
import { useEffect } from 'react';
import { ADMIN_URL } from '../config';

/* /admin now lives in its own app — forward old links and bookmarks there. */
function GoToAdmin() {
  useEffect(() => { window.location.replace(ADMIN_URL); }, []);
  return null;
}

export function AppRoutes() {
  return <><RouteMeta /><Routes>
    <Route element={<PublicLayout />}><Route path="/" element={<><Home /><LinkedInGate /></>} /><Route path="/about" element={<About />} /><Route path="/services" element={<Services />} /><Route path="/activities" element={<Activities />} /><Route path="/careers" element={<CareersLanding />} /><Route path="/careers/jobs" element={<Jobs />} /><Route path="/careers/jobs/:id" element={<JobDetailPlatform />} /><Route path="/careers/apply/:id" element={<ApplicationWizard />} /><Route path="/careers/signup/:id" element={<CandidateSignup />} /><Route path="/careers/application-status" element={<ApplicationStatus />} /><Route path="/careers/application-status/:id" element={<ApplicationStatus />} /><Route path="/careers/faq" element={<CareersFaq />} /><Route path="/careers/life-at-astron" element={<LifeAtAstron />} /><Route path="/careers/:id" element={<JobDetail />} /><Route path="/apply" element={<Apply />} /><Route path="/contact" element={<Contact />} /><Route path="/our-thoughts" element={<OurThoughts />} /><Route path="/privacy" element={<Privacy />} /><Route path="*" element={<><RouteMeta notFound /><NotFound /></>} /></Route>
    <Route path="/user/sign-in" element={<ThemeProvider theme={adminTheme}><UserSignIn /></ThemeProvider>} /><Route path="/user/sign-up" element={<ThemeProvider theme={adminTheme}><UserSignUp /></ThemeProvider>} /><Route path="/user/forgot-password" element={<ThemeProvider theme={adminTheme}><UserForgotPassword /></ThemeProvider>} />
    <Route path="/admin/*" element={<GoToAdmin />} />
  </Routes></>;
}