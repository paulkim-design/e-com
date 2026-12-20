import "server-only";

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/*
 * Newsletter sign-up stub. Swap the body for your provider
 * (Mailchimp, Resend, Brevo, ConvertKit...) when the site goes live.
 */
export async function subscribeToNewsletter(email: string, source: string) {
  console.info(`[newsletter] ${email} subscribed via ${source}`);
  return { ok: true as const };
}
