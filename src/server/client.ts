/* ═══════════════════════════════════════════════════════════════
   API CLIENT — RTK Query bindings over the real Express API.

   Every page reads through these hooks: loading and error states come
   free, and any mutation invalidates the tags so ALL views of the same
   data refresh together (admin edit → user page updates instantly).

   Transport: plain fetch against /api/* on the separate backend project
   (astron-portal-backend). In development Vite proxies /api to it
   (vite.config.ts); in production either reverse-proxy /api or build with
   VITE_API_BASE_URL pointing at the API origin. The session cookie rides
   along via `credentials: 'include'` — it is the only credential and
   the server is the only authority on what it grants.

   Replaces the previous `localBaseQuery`, which executed JavaScript
   functions against a localStorage "database" — i.e. fake data.
   ═══════════════════════════════════════════════════════════════ */

import { createApi } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn } from '@reduxjs/toolkit/query/react';
import type {
  Activity, ActivityCategoryRecord, Application, ApplicationStatus, AuthUser,
  ContactMessage, Job, JobStatus, LogEntry, SiteSettings, Subscriber,
  TrackedApplication, UserAccount, UserRole, UserStatus, Employee,
} from '../types/api';
import { cacheAuthUser, clearAuthUser } from './session';

/** Fired when the admin API answers 401 — the session expired or was revoked. */
export const ADMIN_SESSION_EXPIRED_EVENT = 'astron-admin-session-expired';

/* RTK's unwrap() throws the raw { status, message } object — NOT an Error
   instance. Extract the API's real message so users see "An account with
   this email already exists" instead of a generic fallback. */
export function apiErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === 'object' && 'message' in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === 'string' && message) return message;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

/* ── Transport ── */

/** Empty → same origin (/api proxied). Otherwise e.g. https://api.example.com */
const API_BASE_URL = String(import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

export function apiUrl(path: string): string {
  return `${API_BASE_URL}${path}`;
}

export type HttpArgs = {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  params?: Record<string, string | number | void | undefined>;
};

type ApiErrorShape = { status: number; message: string };

function isAuthUser(value: unknown): value is AuthUser {
  return Boolean(
    value && typeof value === 'object' &&
    typeof (value as AuthUser).id === 'number' &&
    typeof (value as AuthUser).email === 'string',
  );
}

const httpBaseQuery: BaseQueryFn<HttpArgs, unknown, ApiErrorShape> = async (args) => {
  let response: Response;
  try {
    const url = new URL(apiUrl(args.url), window.location.origin);
    if (args.params) {
      for (const [key, value] of Object.entries(args.params)) {
        if (value !== undefined && value !== null && value !== '') {
          url.searchParams.set(key, String(value));
        }
      }
    }

    response = await fetch(url.toString(), {
      method: args.method ?? 'GET',
      credentials: 'include',
      headers: args.body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: args.body !== undefined ? JSON.stringify(args.body) : undefined,
    });
  } catch {
    return { error: { status: 0, message: 'Cannot reach the server. Please check your connection and try again.' } };
  }

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }

  if (!response.ok) {
    /* Every server error uses the envelope { error: { status, code, message } }. */
    const envelope =
      payload && typeof payload === 'object' && 'error' in payload
        ? (payload as { error?: { message?: unknown } }).error
        : undefined;
    const message =
      typeof envelope?.message === 'string' && envelope.message
        ? envelope.message
        : typeof payload === 'string' && payload
          ? payload
          : `Request failed (${response.status}).`;
    /* Session expired or revoked server-side: drop the cached profile so the
       panel falls back to the sign-in screen instead of showing empty lists. */
    if (response.status === 401 && !/\/auth\/(signin|change-password)$/.test(args.url)) {
      clearAuthUser('admin');
      window.dispatchEvent(new Event(ADMIN_SESSION_EXPIRED_EVENT));
    }
    return { error: { status: response.status, message } };
  }

  /* A successful sign-in returns the identity AND sets the httpOnly cookie.
     Remember the profile here — before RTK sees the result — so the
     synchronous header/admin views can read it the moment unwrap() resolves. */
  if ((args.method ?? 'GET') === 'POST' && /\/auth\/signin$/.test(args.url) && isAuthUser(payload)) {
    const portal = args.url.includes('/admin/') ? 'admin' : 'user';
    const remember = (args.body as { remember?: boolean } | undefined)?.remember !== false;
    cacheAuthUser(portal, payload, remember);
  }

  return { data: payload };
};


/* ── Input shapes shared by the forms ── */

export type JobSaveInput = {
  title: string;
  location: string;
  type: string;
  team: string;
  description: string;
  status: JobStatus;
  experience?: string;
  workMode?: string;
  salary?: string;
  experienceLevel?: string;
  whyMatters?: string;
  hiringProcess?: string;
  qualifications?: string[];
  skills?: string[];
  responsibilities?: string[];
  requirements?: string[];
  benefits?: string[];
  image?: string;
  postedAt?: string;
  fullDescription?: string;
};

export type ActivitySaveInput = {
  title: string;
  description: string;
  date: string;
  location: string;
  status: Activity['status'];
  category?: string;
  categoryId?: number;
  imageName?: string;
};

/* The auth forms send either first/middle/last name (sign-up page) or a
   single full name (careers portal). The server accepts both. */
export type SignUpInput = { email: string; password: string; confirmPassword: string } & (
  | { firstName: string; lastName: string; middleName?: string; name?: never }
  | { name: string; firstName?: never; middleName?: never; lastName?: never }
);

export type SignInInput = { email: string; password: string; remember?: boolean };

export type CreateApplicationInput = {
  jobId: number;
  email: string;
  phone: string;
  note: string;
} & (
  | { firstName: string; surname: string; middleName?: string; candidateName?: never }
  | { candidateName: string; firstName?: never; middleName?: never; surname?: never }
) & {
  countryCode?: string;
  resumeFile?: string;
  city?: string;
  country?: string;
  addressLine1?: string;
  addressLine2?: string;
  education?: string;
  educationSub?: string;
  workStyle?: string;
  interest?: string;
  whyFit?: string;
  links?: { github?: string; linkedin?: string; portfolio?: string };
  atsScore?: number;
  atsVerdict?: string;
  certifications?: string[];
  referralCode?: string;
};

export type EmployeeSaveInput = Omit<Employee, 'id' | 'applicationId'> & { applicationId?: number | null };

export const astronApi = createApi({
  reducerPath: 'astronApi',
  tagTypes: [
    'Jobs', 'Applications', 'Messages', 'Activities', 'ActivityCategories',
    'Users', 'Settings', 'Subscribers', 'Log', 'Employees',
  ],
  baseQuery: httpBaseQuery,
  endpoints: (builder) => ({
    /* ── Reads (public endpoints serve everyone; admin endpoints require
         the admin session cookie and are enforced server-side) ── */
    getJobs: builder.query<Job[], void>({
      query: () => ({ url: '/api/jobs' }),
      providesTags: ['Jobs'],
    }),
    getApplications: builder.query<Application[], void>({
      query: () => ({ url: '/api/admin/applications' }),
      providesTags: ['Applications'],
    }),
    getMessages: builder.query<ContactMessage[], void>({
      query: () => ({ url: '/api/admin/messages' }),
      providesTags: ['Messages'],
    }),
    getActivities: builder.query<Activity[], void>({
      query: () => ({ url: '/api/activities' }),
      providesTags: ['Activities'],
    }),
    /* Admin sees drafts on the same URL because the cookie makes the server
       treat the request as an admin session (publishedOnly: !req.admin). */
    getActivityCategories: builder.query<ActivityCategoryRecord[], void>({
      query: () => ({ url: '/api/activity-categories' }),
      providesTags: ['ActivityCategories'],
    }),
    getUsers: builder.query<UserAccount[], void>({
      query: () => ({ url: '/api/admin/users' }),
      providesTags: ['Users'],
    }),
    getSettings: builder.query<SiteSettings, void>({
      query: () => ({ url: '/api/settings' }),
      providesTags: ['Settings'],
    }),
    getSubscribers: builder.query<Subscriber[], void>({
      query: () => ({ url: '/api/admin/subscribers' }),
      providesTags: ['Subscribers'],
    }),
    getLog: builder.query<LogEntry[], number | void>({
      query: (limit) => ({ url: '/api/admin/log', params: { limit } }),
      providesTags: ['Log'],
    }),
    /* Public: the candidate looks up their own application by reference code. */
    getApplicationStatus: builder.query<TrackedApplication, string>({
      query: (reference) => ({
        url: `/api/applications/status/${encodeURIComponent(reference)}`,
      }),
      providesTags: ['Applications'],
    }),

    /* ── Auth ──
       Sign-in responses are cached by httpBaseQuery (see above); sign-up and
       password reset never create a session. */
    signUp: builder.mutation<AuthUser, SignUpInput>({
      query: (body) => ({ url: '/api/auth/signup', method: 'POST', body }),
      invalidatesTags: ['Users', 'Log'],
    }),
    signIn: builder.mutation<AuthUser, SignInInput>({
      query: (body) => ({ url: '/api/auth/signin', method: 'POST', body }),
      invalidatesTags: ['Log'],
    }),
    resetUserPassword: builder.mutation<null, { email: string; password: string; confirmPassword: string }>({
      query: (body) => ({ url: '/api/auth/reset-password', method: 'POST', body }),
    }),
    adminSignIn: builder.mutation<AuthUser, SignInInput>({
      /* A fresh admin session must never see lists cached by a previous
         account on this browser — invalidate every admin-owned tag. */
      query: (body) => ({ url: '/api/admin/auth/signin', method: 'POST', body }),
      invalidatesTags: [
        'Log', 'Users', 'Applications', 'Messages', 'Subscribers', 'Jobs', 'Activities',
        'Employees', 'Settings', 'ActivityCategories',
      ],
    }),
    adminSignUp: builder.mutation<AuthUser, { name: string; email: string; password: string; confirmPassword: string }>({
      query: (body) => ({ url: '/api/admin/auth/signup', method: 'POST', body }),
      invalidatesTags: ['Users', 'Log'],
    }),
    adminResetPassword: builder.mutation<null, { email: string; password: string; confirmPassword: string }>({
      query: (body) => ({ url: '/api/admin/auth/reset-password', method: 'POST', body }),
    }),

    /* ── Jobs ── */
    saveJob: builder.mutation<Job, { input: JobSaveInput; id?: number }>({
      query: ({ input, id }) => ({
        url: id ? `/api/admin/jobs/${id}` : '/api/admin/jobs',
        method: id ? 'PUT' : 'POST',
        body: input,
      }),
      invalidatesTags: ['Jobs', 'Log'],
    }),
    deleteJob: builder.mutation<null, number>({
      query: (id) => ({ url: `/api/admin/jobs/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Jobs', 'Log'],
    }),

    /* ── Applications ── */
    createApplication: builder.mutation<Application, CreateApplicationInput>({
      query: (body) => ({ url: '/api/applications', method: 'POST', body }),
      invalidatesTags: ['Applications', 'Log'],
    }),
    updateApplicationStatus: builder.mutation<Application, { id: number; status: ApplicationStatus }>({
      query: ({ id, status }) => ({
        url: `/api/admin/applications/${id}/status`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Applications', 'Log'],
    }),
    deleteApplication: builder.mutation<null, number>({
      query: (id) => ({ url: `/api/admin/applications/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Applications', 'Log'],
    }),

    /* ── Messages ── */
    createMessage: builder.mutation<ContactMessage, Record<string, unknown>>({
      query: (body) => ({ url: '/api/messages', method: 'POST', body }),
      invalidatesTags: ['Messages', 'Log'],
    }),
    markMessageRead: builder.mutation<ContactMessage, number>({
      query: (id) => ({ url: `/api/admin/messages/${id}/read`, method: 'PATCH' }),
      invalidatesTags: ['Messages', 'Log'],
    }),
    replyToMessage: builder.mutation<ContactMessage, { id: number; reply: string }>({
      query: ({ id, reply }) => ({
        url: `/api/admin/messages/${id}/reply`,
        method: 'POST',
        body: { reply },
      }),
      invalidatesTags: ['Messages', 'Log'],
    }),
    deleteMessage: builder.mutation<null, number>({
      query: (id) => ({ url: `/api/admin/messages/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Messages', 'Log'],
    }),

    /* ── Activities ── */
    saveActivity: builder.mutation<Activity, { input: ActivitySaveInput; id?: number }>({
      query: ({ input, id }) => ({
        url: id ? `/api/admin/activities/${id}` : '/api/admin/activities',
        method: id ? 'PUT' : 'POST',
        body: input,
      }),
      invalidatesTags: ['Activities', 'Log'],
    }),
    deleteActivity: builder.mutation<null, number>({
      query: (id) => ({ url: `/api/admin/activities/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Activities', 'Log'],
    }),

    /* ── Users (admin) ── */
    updateUser: builder.mutation<UserAccount, { id: number; username: string; role: UserRole; status: UserStatus }>({
      query: ({ id, ...body }) => ({ url: `/api/admin/users/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Users', 'Log'],
    }),
    deleteUser: builder.mutation<null, number>({
      query: (id) => ({ url: `/api/admin/users/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Users', 'Log'],
    }),

    /* ── Settings (admin) ── */
    updateSettings: builder.mutation<SiteSettings, Partial<SiteSettings>>({
      query: (body) => ({ url: '/api/admin/settings', method: 'PUT', body }),
      invalidatesTags: ['Settings', 'Log'],
    }),

    /* ── Employees ── */
    getEmployees: builder.query<Employee[], void>({
      query: () => ({ url: '/api/admin/employees' }),
      providesTags: ['Employees'],
    }),
    saveEmployee: builder.mutation<Employee, { input: EmployeeSaveInput; id?: number }>({
      query: ({ input, id }) => ({
        url: id ? `/api/admin/employees/${id}` : '/api/admin/employees',
        method: id ? 'PUT' : 'POST',
        body: input,
      }),
      invalidatesTags: ['Employees', 'Log'],
    }),
    deleteEmployee: builder.mutation<null, number>({
      query: (id) => ({ url: `/api/admin/employees/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Employees', 'Log'],
    }),

    /* ── Own account ── */
    adminChangePassword: builder.mutation<null, { currentPassword: string; password: string; confirmPassword: string }>({
      query: (body) => ({ url: '/api/admin/auth/change-password', method: 'POST', body }),
    }),

    /* ── Subscribers ── */
    subscribe: builder.mutation<{ already: boolean }, string>({
      query: (email) => ({ url: '/api/subscribers', method: 'POST', body: { email } }),
      invalidatesTags: ['Subscribers', 'Log'],
    }),
  }),
});

/* ── Sign-out ──
   Lives here (not in session.ts) so both portals share one implementation:
   drop the local profile cache, tell the UI immediately, then let the
   server clear the cookie and invalidate the session row. If the server is
   unreachable the cookie still expires on its own TTL. */

async function signOut(portal: 'user' | 'admin'): Promise<void> {
  clearAuthUser(portal);
  window.dispatchEvent(new Event('astron-user-auth-changed'));
  try {
    const url = portal === 'admin' ? '/api/admin/auth/signout' : '/api/auth/signout';
    await fetch(apiUrl(url), { method: 'POST', credentials: 'include' });
  } catch {
    /* offline — nothing else to do locally */
  }
}

export function signOutUser(): void {
  void signOut('user');
}

export function adminSignOut(): void {
  void signOut('admin');
}

export const {
  useGetJobsQuery, useGetApplicationsQuery, useGetMessagesQuery,
  useGetActivitiesQuery, useGetActivityCategoriesQuery, useGetUsersQuery,
  useGetSettingsQuery, useGetSubscribersQuery, useGetLogQuery,
  useGetApplicationStatusQuery,
  useSignUpMutation, useSignInMutation, useResetUserPasswordMutation,
  useAdminSignInMutation, useAdminSignUpMutation, useAdminResetPasswordMutation,
  useSaveJobMutation, useDeleteJobMutation,
  useCreateApplicationMutation, useUpdateApplicationStatusMutation, useDeleteApplicationMutation,
  useCreateMessageMutation, useMarkMessageReadMutation, useReplyToMessageMutation, useDeleteMessageMutation,
  useSaveActivityMutation, useDeleteActivityMutation,
  useUpdateUserMutation, useDeleteUserMutation,
  useUpdateSettingsMutation, useSubscribeMutation,
  useGetEmployeesQuery, useSaveEmployeeMutation, useDeleteEmployeeMutation,
  useAdminChangePasswordMutation,
} = astronApi;
