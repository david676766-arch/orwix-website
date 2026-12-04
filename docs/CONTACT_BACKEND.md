# Connecting the contact form

The site posts the brief form as JSON to `VITE_CONTACT_ENDPOINT`. Until that variable is set at build time, the form is disabled and shows that no backend is connected. It never reports a message as sent unless the server confirms it.

## Request

`POST {VITE_CONTACT_ENDPOINT}` with `Content-Type: application/json`:

```json
{
  "name": "string, required",
  "email": "string, required, valid address",
  "company": "string, optional",
  "service": "one of the service names in the form",
  "brief": "string, required, 20+ characters",
  "budget": "one of the budget ranges in the form, optional",
  "consent": true,
  "submittedAt": "ISO 8601 timestamp",
  "source": "page path the form was sent from"
}
```

## Response

- Success: `200` with `{ "ok": true }`.
- Failure: any non-2xx status with `{ "ok": false, "error": "short reason" }`.

The browser times out after 15 seconds.

## Server requirements

1. Validate every field again on the server. Never trust the client.
2. Reject requests with a non-empty `website` honeypot field, or drop them silently.
3. Rate-limit by IP.
4. Forward the brief to the studio inbox or CRM, and store a copy if you need one.
5. Keep the sender's email out of logs, and do not echo it into error messages.

## Enabling it

```bash
VITE_CONTACT_ENDPOINT=https://your-domain.example/api/contact npm run build
```

Set the variable in your hosting provider's build environment, not in the repository. The endpoint must be an `https://` URL, or the form stays disabled.
