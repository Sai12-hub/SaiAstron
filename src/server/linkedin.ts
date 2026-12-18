/* ═══════════════════════════════════════════════════════════════
   LINKEDIN OAUTH — real "Apply with LinkedIn" support.

   Flow (browser side):
   1. The popup ALWAYS opens the real linkedin.com site: the OAuth consent screen
      when the app is configured, otherwise LinkedIn Jobs for the role (so the
      candidate is never shown an in-site setup screen instead of LinkedIn).
   2. LinkedIn redirects back to the site root with ?code=...&state=...
      → LinkedInGate (CareersPlatform) detects it, replays the query into the
      opener window and closes the popup.
   3. The opener calls exchangeLinkedInCode() with the code + the SAME
      redirect_uri used to start the flow. LinkedIn tokens are exchanged
      directly from the browser (api.linkedin.com sends permissive CORS
      headers), so this works in dev (vite) and in any static deployment
      without a backend proxy.

   Setup: create an app at https://www.linkedin.com/developers/apps,
   add product "Sign In with LinkedIn using OpenID Connect", whitelist your
   redirect URL (e.g. http://localhost:5173/ and your production origin),
   then fill the two values below (or set VITE_LINKEDIN_CLIENT_ID / VITE_LINKEDIN_CLIENT_SECRET).
   See linkedinguide.md at the repo root.
   ═══════════════════════════════════════════════════════════════ */

const CLIENT_ID = import.meta.env.VITE_LINKEDIN_CLIENT_ID as string | undefined;
const CLIENT_SECRET = import.meta.env.VITE_LINKEDIN_CLIENT_SECRET as string | undefined;

/* redirect_uri must exactly match one registered in the LinkedIn app console. */
export function linkedinRedirectUri(): string {
  return `${window.location.origin}/`;
}

export function isLinkedInConfigured(): boolean {
  return Boolean(CLIENT_ID && CLIENT_SECRET);
}

const LINKEDIN_STATE_KEY = 'astron_linkedin_oauth_state';

export function buildLinkedInAuthUrl(jobTitle: string): string {
  const state = `astron-${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`;
  try { sessionStorage.setItem(LINKEDIN_STATE_KEY, state); } catch { /* private mode — state check is skipped on read */ }
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: CLIENT_ID ?? '',
    redirect_uri: linkedinRedirectUri(),
    state,
    scope: 'openid profile email',
  });
  return `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`;
}

export function consumeLinkedInState(): string | null {
  try { return sessionStorage.getItem(LINKEDIN_STATE_KEY); } catch { return null; }
}

/* Real LinkedIn destination used when the OAuth app is not configured yet:
   the public LinkedIn Jobs search for this role. Never a local overlay. */
export function buildLinkedInJobsUrl(jobTitle: string): string {
  const query = jobTitle ? `keywords=${encodeURIComponent(jobTitle)}` : '';
  return `https://www.linkedin.com/jobs/search/${query ? `?${query}` : ''}`;
}

export type LinkedInProfile = {
  name: string;
  email: string;
  avatar?: string;
  linkedinUrl?: string;
};

/* Exchange ?code=... for an access token, then fetch /v2/userinfo (OIDC).
   Both calls are CORS-safe from the browser. */
export async function exchangeLinkedInCode(code: string): Promise<LinkedInProfile> {
  if (!isLinkedInConfigured()) throw new Error('LinkedIn is not configured yet.');
  const tokenRes = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      client_id: CLIENT_ID as string,
      client_secret: CLIENT_SECRET as string,
      redirect_uri: linkedinRedirectUri(),
    }),
  });
  if (!tokenRes.ok) throw new Error('LinkedIn authorization failed. Please try again.');
  const token = (await tokenRes.json()) as { access_token?: string };
  if (!token.access_token) throw new Error('LinkedIn did not return an access token.');

  const profileRes = await fetch('https://api.linkedin.com/v2/userinfo', {
    headers: { Authorization: `Bearer ${token.access_token}` },
  });
  if (!profileRes.ok) throw new Error('Could not read your LinkedIn profile. Please try again.');
  const profile = (await profileRes.json()) as {
    name?: string; given_name?: string; family_name?: string;
    email?: string; email_verified?: boolean; picture?: string;
  };
  const email = profile.email ?? '';
  if (!email) throw new Error('Your LinkedIn account did not share an email address.');
  const name = profile.name ?? [profile.given_name, profile.family_name].filter(Boolean).join(' ');
  return {
    name: name || email.split('@')[0],
    email,
    avatar: profile.picture || undefined,
    /* OIDC does not expose the public profile URL; candidates keep or edit
       their LinkedIn link on the Questions step (links.linkedin). */
    linkedinUrl: undefined,
  };
}
