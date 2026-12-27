export type Validation = { ok: true; value: string } | { ok: false; error: string };

const ok = (value: string): Validation => ({ ok: true, value });
const fail = (error: string): Validation => ({ ok: false, error });

export const EXAMPLES = {
  github: 'https://github.com/your-username',
  githubRepo: 'https://github.com/your-username/project-name',
  linkedin: 'https://www.linkedin.com/in/your-name',
  demo: 'https://your-project.vercel.app',
};

export function validateRequired(raw: string, label: string): Validation {
  const v = raw.trim();
  return v ? ok(v) : fail(`Enter ${label}.`);
}

export function validateName(raw: string): Validation {
  const v = raw.trim().replace(/\s+/g, ' ');
  if (!v) return fail('Enter your name.');
  if (v.length < 2) return fail('Name must be at least 2 characters.');
  if (v.length > 60) return fail('Name must be 60 characters or fewer.');
  return ok(v);
}

export function validateEmail(raw: string): Validation {
  const v = raw.trim().toLowerCase();
  if (!v) return fail('Enter your email address.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return fail('Enter an email address in the format name@example.com.');
  return ok(v);
}

export function validatePassword(raw: string, mode: 'signin' | 'join'): Validation {
  if (!raw) return fail('Enter a password.');
  if (mode === 'join' && raw.length < 8) return fail('Password must be at least 8 characters.');
  return ok(raw);
}

/**
 * Parse a link and require https. Returns a URL or an actionable error.
 * Rejects non-ASCII input (look-alike characters), embedded credentials and custom ports.
 */
function parseHttps(raw: string, example: string): URL | string {
  const v = raw.trim();
  if (/^http:\/\//i.test(v)) return `Use a secure link that starts with https:// (not http://). For example ${example}`;
  if (!/^https:\/\//i.test(v)) return `Start the link with https://. For example ${example}`;
  // eslint-disable-next-line no-control-regex
  if (/[^\x21-\x7E]/.test(v)) return 'This link contains spaces or look-alike characters. Type the address using standard letters only.';
  let url: URL;
  try {
    url = new URL(v);
  } catch {
    return `This is not a complete link. For example ${example}`;
  }
  if (url.username || url.password) return 'Remove the text before the @ sign. Links must not include sign-in details.';
  if (url.port) return 'Remove the port number (the colon and digits after the domain).';
  return url;
}

function hostHint(host: string, real: string): string {
  return `"${host}" is not ${real}. Check the spelling: the address must be exactly ${real}.`;
}

const GITHUB_HOSTS = new Set(['github.com', 'www.github.com']);
const GITHUB_NAME = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
const GITHUB_RESERVED = new Set(['settings', 'login', 'join', 'orgs', 'explore', 'marketplace', 'features', 'about']);

function pathSegments(url: URL): string[] {
  return url.pathname.split('/').filter(Boolean);
}

/** Optional GitHub profile link: https://github.com/username */
export function validateGithubProfile(raw: string): Validation {
  if (!raw.trim()) return ok('');
  const url = parseHttps(raw, EXAMPLES.github);
  if (typeof url === 'string') return fail(url);
  if (!GITHUB_HOSTS.has(url.hostname)) return fail(hostHint(url.hostname, 'github.com'));
  const segs = pathSegments(url);
  if (segs.length === 0) return fail(`Add your username after github.com/. For example ${EXAMPLES.github}`);
  if (segs.length > 1) return fail(`Use your profile link, not a repository or page link. For example ${EXAMPLES.github}`);
  if (!GITHUB_NAME.test(segs[0]) || GITHUB_RESERVED.has(segs[0].toLowerCase()))
    return fail('That does not look like a GitHub username. Usernames use letters, numbers and hyphens.');
  return ok(`https://github.com/${segs[0]}`);
}

/** Required GitHub repository link: https://github.com/owner/repo */
export function validateGithubRepo(raw: string): Validation {
  if (!raw.trim()) return fail(`Enter the link to your GitHub repository. For example ${EXAMPLES.githubRepo}`);
  const url = parseHttps(raw, EXAMPLES.githubRepo);
  if (typeof url === 'string') return fail(url);
  if (!GITHUB_HOSTS.has(url.hostname)) return fail(hostHint(url.hostname, 'github.com'));
  const segs = pathSegments(url);
  if (segs.length < 2) return fail(`Link to the repository itself, including its name. For example ${EXAMPLES.githubRepo}`);
  if (!GITHUB_NAME.test(segs[0])) return fail('The repository owner name is not valid. Check the link and try again.');
  return ok(`https://github.com/${segs.join('/')}`);
}

const LINKEDIN_HOST = /^(?:www\.|[a-z]{2}\.)?linkedin\.com$/;

/** Optional LinkedIn profile link: https://www.linkedin.com/in/name */
export function validateLinkedin(raw: string): Validation {
  if (!raw.trim()) return ok('');
  const url = parseHttps(raw, EXAMPLES.linkedin);
  if (typeof url === 'string') return fail(url);
  if (!LINKEDIN_HOST.test(url.hostname)) return fail(hostHint(url.hostname, 'linkedin.com'));
  const segs = pathSegments(url);
  if (segs[0] !== 'in' || !segs[1])
    return fail(`Use your personal profile link, which contains /in/. For example ${EXAMPLES.linkedin}`);
  if (!/^[A-Za-z0-9\-_%]{3,100}$/.test(segs[1])) return fail('The profile name in this link is not valid. Copy it from your LinkedIn profile page.');
  return ok(`https://www.linkedin.com/in/${segs[1]}`);
}

/** Optional live demo link: any https address. */
export function validateOptionalHttps(raw: string): Validation {
  if (!raw.trim()) return ok('');
  const url = parseHttps(raw, EXAMPLES.demo);
  if (typeof url === 'string') return fail(url);
  if (!url.hostname.includes('.')) return fail(`Enter a full web address. For example ${EXAMPLES.demo}`);
  return ok(url.toString());
}

export function validateSummary(raw: string): Validation {
  const v = raw.trim();
  if (!v) return fail('Write a short summary of your project.');
  if (v.length < 30) return fail(`Write at least 30 characters so judges understand your project (${v.length} so far).`);
  if (v.length > 600) return fail(`Keep the summary to 600 characters or fewer (${v.length} now).`);
  return ok(v);
}
