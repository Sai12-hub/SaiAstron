import { Navigate, Route, Routes } from 'react-router-dom';
import { AccountSettings, Admin, AdminOverview } from '../pages/Admin';
import { JobsList, JobEditor } from '../pages/admin/Jobs';
import { ApplicationsList, ApplicationDetails } from '../pages/admin/Applications';
import { EmployeesList, EmployeeEditor } from '../pages/admin/Employees';
import { MessagesList, MessageDetails } from '../pages/admin/Messages';
import { ActivitiesList, ActivityEditor } from '../pages/admin/Activities';
import { SiteContentSettings, UsersList, SubscribersList } from '../pages/admin/Settings';
import { AuditLog } from '../pages/admin/AuditLog';

/* The admin panel owns its whole origin, so its routes start at "/". */
export function AppRoutes() {
  return <Routes>
    <Route path="/" element={<Admin />}>
      <Route index element={<AdminOverview />} />
      <Route path="jobs" element={<JobsList />} />
      <Route path="jobs/add" element={<JobEditor />} />
      <Route path="jobs/edit/:id" element={<JobEditor />} />
      <Route path="applications" element={<ApplicationsList />} />
      <Route path="applications/:id" element={<ApplicationDetails />} />
      <Route path="employees" element={<EmployeesList />} />
      <Route path="employees/add" element={<EmployeeEditor />} />
      <Route path="employees/edit/:id" element={<EmployeeEditor />} />
      <Route path="contact-messages" element={<MessagesList />} />
      <Route path="contact-messages/:id" element={<MessageDetails />} />
      <Route path="activities" element={<ActivitiesList />} />
      <Route path="activities/add" element={<ActivityEditor />} />
      <Route path="activities/edit/:id" element={<ActivityEditor />} />
      <Route path="site-content" element={<SiteContentSettings />} />
      <Route path="users" element={<UsersList />} />
      <Route path="subscribers" element={<SubscribersList />} />
      <Route path="audit-log" element={<AuditLog />} />
      <Route path="account" element={<AccountSettings />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
