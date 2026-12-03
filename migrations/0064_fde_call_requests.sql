-- FDE call requests without a time (owner, 2026-12-03): the booking form no
-- longer offers a calendar. A submission creates the CRM lead (as before) and
-- one row here; the CRM team calls the person to agree the time. This table
-- exists only for abuse limits and duplicate detection: per connection, per
-- hour site-wide, and one open request per email or phone.
--
-- fde_bookings stays as it is: bookings made before this change keep their
-- review, invitation, reminder and cancellation flow. Additive only.
CREATE TABLE fde_call_requests (
  id TEXT PRIMARY KEY,
  lead_id TEXT NOT NULL REFERENCES crm_lead_records(id) ON DELETE RESTRICT,
  locale TEXT NOT NULL CHECK (locale IN ('en', 'vi')),
  email_norm TEXT NOT NULL,
  phone_norm TEXT NOT NULL,
  -- SHA-256 of the client IP and the Vietnam day, for rate limiting only.
  ip_hash TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);
CREATE INDEX fde_call_requests_created ON fde_call_requests(created_at);
CREATE INDEX fde_call_requests_ip ON fde_call_requests(ip_hash, created_at);
CREATE INDEX fde_call_requests_email ON fde_call_requests(email_norm, created_at);
CREATE INDEX fde_call_requests_phone ON fde_call_requests(phone_norm, created_at);
