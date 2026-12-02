export function hasWebhookSecret(req: Request, secret: string, headerName = "x-webhook-secret"): boolean {
  const provided = req.headers.get(headerName);
  if (!provided || provided.length !== secret.length) return false;

  let difference = 0;
  for (let i = 0; i < secret.length; i++) {
    difference |= provided.charCodeAt(i) ^ secret.charCodeAt(i);
  }
  return difference === 0;
}
