/** Site-wide contact links: update here when they change */
export const site = {
  email: "prabhupv@mail.uc.edu",
  github: "https://github.com/pratham-2097",
  linkedin: "https://www.linkedin.com/in/pratham-prabhu-a6062a257",
} as const;

/** Opens Gmail compose in the browser, optionally with a subject and message filled in */
export function gmailComposeUrl(
  to: string = site.email,
  subject?: string,
  body?: string,
): string {
  const params = new URLSearchParams({ view: "cm", fs: "1", to });
  if (subject) params.set("su", subject);
  if (body) params.set("body", body);
  return `https://mail.google.com/mail/?${params.toString()}`;
}
