/* ═══════════════════════════════════════════════════════════════
   DOMAIN TYPES — the shared contract.
   The API returns these shapes and the frontend consumes them.
   Mirror of the backend project's types/index.ts (astron-portal-backend).
   Change both files together when the API contract changes.
   ═══════════════════════════════════════════════════════════════ */

/* ── Jobs ── */
export type JobStatus = 'Published' | 'Draft';

export type Job = {
  id: number;
  title: string;
  location: string;
  type: string;
  team: string;
  description: string;
  fullDescription?: string;
  salary?: string;
  experience?: string;
  experienceLevel?: string;
  qualifications?: string[];
  workMode?: string;
  postedAt?: string;
  status: JobStatus;
  responsibilities?: string[];
  requirements?: string[];
  benefits?: string[];
  skills?: string[];
  whyMatters?: string;
  hiringProcess?: string;
  image?: string;
};

export type JobInput = {
  title: string;
  location: string;
  type: string;
  team: string;
  description: string;
  status: JobStatus;
  fullDescription?: string;
  salary?: string;
  experience?: string;
  experienceLevel?: string;
  qualifications?: string[];
  workMode?: string;
  postedAt?: string;
  responsibilities?: string[];
  requirements?: string[];
  benefits?: string[];
  skills?: string[];
  whyMatters?: string;
  hiringProcess?: string;
  image?: string;
};

/* ── Applications ── */
export type ApplicationStatus = 'New' | 'Review' | 'Shortlisted' | 'Rejected';

export type Application = {
  id: number;
  candidateName: string;
  email: string;
  phone: string;
  jobTitle: string;
  jobId: number | null;
  appliedOn: string;
  status: ApplicationStatus;
  resumeFile: string;
  note: string;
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
  reference?: string;
  referralCode?: string;
};

export type ApplicationInput = {
  jobId: number;
  candidateName: string;
  email: string;
  countryCode: string;
  phone: string;
  note: string;
  resumeFile: string;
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

/** What the candidate-facing status page is allowed to see. */
export type TrackedApplication = {
  reference: string;
  jobId: number | null;
  jobTitle: string;
  candidateName: string;
  email: string;
  phone: string;
  stage: ApplicationStage;
  submittedAt: number;
  statusUpdatedAt: number;
};

export type ApplicationStage = 'Applied' | 'Reviewed' | 'Processing' | 'Selected' | 'Rejected';

export type ApplicationStatusHistoryEntry = {
  id: number;
  fromStatus: string | null;
  toStatus: string;
  changedAt: string;
};

/* ── Messages ── */
export type MessageSource = 'contact' | 'inquiry';

export type ContactMessage = {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  receivedOn: string;
  status: 'Unread' | 'Read';
  source: MessageSource;
  company?: string;
  reply?: string;
  repliedOn?: string;
};

/* ── Activities ── */
export type ActivityStatus = 'Upcoming' | 'Draft' | 'Completed';

/** Category names are admin-managed in the database, so this is a string. */
export type ActivityCategory = string;

export type Activity = {
  id: number;
  title: string;
  description: string;
  date: string;
  location: string;
  imageName: string;
  status: ActivityStatus;
  category: ActivityCategory;
};

export type ActivityCategoryRecord = {
  id: number;
  name: string;
  slug: string;
  sortOrder: number;
};

/* ── Users ── */
export type UserStatus = 'Active' | 'Suspended';
export type UserRole = 'user' | 'admin';

/** The public shape — never includes password_hash. */
export type UserAccount = {
  id: number;
  firstName: string;
  middleName: string | null;
  lastName: string;
  username: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  joinedOn: string;
};

export type AuthUser = {
  id: number;
  username: string;
  email: string;
  role: UserRole;
};

/* ── Subscribers ── */
export type Subscriber = { id: number; email: string; subscribedOn: string };

/* ── Site settings ── */
export type Counter = { value: string; label: string };
export type ContactDetail = { label: string; value: string };

export type SiteSettings = {
  counters: Counter[];
  contactDetails: ContactDetail[];
  contactTopics: string[];
  contactMeta: { email: string; phone: string; hours: string; address: string };
  availability: string;
};

/* ── Audit log ── */
export type LogEntry = { id: number; at: string; actor: string; action: string };

/* ── Employees (admin panel only) ── */
export type EmploymentType = 'Full-time' | 'Part-time' | 'Contract' | 'Intern';
export type EmployeeStatus = 'Active' | 'On leave' | 'Exited';
export type Employee = {
  id: number;
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  employmentType: EmploymentType;
  status: EmployeeStatus;
  location: string;
  manager: string;
  joinedOn: string;
  notes: string;
  applicationId: number | null;
};
