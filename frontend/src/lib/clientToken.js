// Random id for send idempotency. Letters/digits only, 32 chars: satisfies the server's
// client_token rule (8-64 chars of A-Z a-z 0-9 _ -). A retried request reuses its token,
// so the server returns the original row instead of creating a duplicate.
export function newClientToken() {
  const a = new Uint8Array(16);
  (globalThis.crypto || window.crypto).getRandomValues(a);
  return Array.from(a, (b) => b.toString(16).padStart(2, '0')).join('');
}
