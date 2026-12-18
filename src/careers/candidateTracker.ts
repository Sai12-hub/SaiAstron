/* ═══════════════════════════════════════════════════════════════
   CANDIDATE TRACKER — the candidate's own submission receipt.
   When a candidate submits through the ApplicationWizard, the wizard
   stores a mirror record here (keyed by the server reference code) so
   the "Application status" page knows WHICH reference to look up.

   The STAGE shown on that page always comes from the server
   (GET /api/applications/status/:reference) — never from this file and
   never from the admin application list — so a candidate can only see
   their own applications, and an admin pipeline change appears there
   immediately. localStorage is a reference bookmark, not a data source.
   ═══════════════════════════════════════════════════════════════ */

/* Candidate-visible stages of the hiring pipeline. */
export type ApplicationStage = 'Applied' | 'Reviewed' | 'Processing' | 'Selected' | 'Rejected';

export type TrackedApplication = {
  reference: string;      // server reference, e.g. ASTRON-APP-0007
  jobId: number;
  jobTitle: string;
  candidateName: string;
  email: string;
  phone: string;
  stage: ApplicationStage;
  submittedAt: number;    // epoch ms
  statusUpdatedAt: number;
};

const TRACKER_KEY = 'astron_applications';

export function loadTrackedApplications(): TrackedApplication[] {
  try {
    const stored = localStorage.getItem(TRACKER_KEY);
    return stored ? (JSON.parse(stored) as TrackedApplication[]) : [];
  } catch {
    return [];
  }
}

export function trackApplication(app: TrackedApplication) {
  const list = loadTrackedApplications().filter(x => x.reference !== app.reference);
  list.unshift(app);
  localStorage.setItem(TRACKER_KEY, JSON.stringify(list));
  localStorage.setItem('astron_last_application', JSON.stringify({ jobId: app.jobId, stage: app.stage, reference: app.reference, submittedAt: app.submittedAt }));
}

