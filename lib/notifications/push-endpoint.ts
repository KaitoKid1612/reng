// A browser's PushSubscription points at its vendor's push service. The cron sends to every saved
// endpoint, so an endpoint elsewhere would let anyone make the server POST to a host they choose,
// or stall the evening run on a host that never answers.
const PUSH_SERVICE_HOSTS = [
  "fcm.googleapis.com", // Chrome, Edge on Android, Samsung Internet, Opera, Brave
  "android.googleapis.com", // Older Chrome subscriptions
  "push.services.mozilla.com", // Firefox (updates.push.services.mozilla.com)
  "notify.windows.com", // Edge on Windows (wns2-*.notify.windows.com)
  "push.apple.com", // Safari on macOS and iOS (web.push.apple.com)
] as const;

// Each person keeps at most this many devices; a new one replaces the oldest.
export const MAX_PUSH_DEVICES_PER_USER = 10;

// One push service request may take this long before the device counts as failed.
export const PUSH_SEND_TIMEOUT_MS = 5_000;

// Notifications stop being sent after this part of the cron run, leaving the rest for email.
export const PUSH_RUN_BUDGET_MS = 15_000;

export function isKnownPushEndpoint(endpoint: string) {
  let url: URL;
  try {
    url = new URL(endpoint);
  } catch {
    return false;
  }
  if (url.protocol !== "https:" || url.port !== "" || url.username || url.password) {
    return false;
  }
  const host = url.hostname.toLowerCase();
  return PUSH_SERVICE_HOSTS.some((service) => host === service || host.endsWith(`.${service}`));
}
