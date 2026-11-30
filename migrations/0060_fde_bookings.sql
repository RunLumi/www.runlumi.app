-- FDE triage calls booked on runlumi.app/fde. Each booking is also a CRM lead
-- (crm_lead_records, source inbound_web) so the sales team assigns and works it
-- like any other website enquiry. This table holds only what the booking needs:
-- the slot, who to email, delivery state of the invitation and reminders, and
-- the hash of the private manage link (the link itself is never stored).
--
-- Additive only.
CREATE TABLE fde_bookings (
  id TEXT PRIMARY KEY,
  lead_id TEXT NOT NULL REFERENCES crm_lead_records(id) ON DELETE RESTRICT,
  manage_token_hash TEXT NOT NULL UNIQUE,
  -- UTC instants (ISO 8601). Slots are 30 minutes, Vietnam time on the page.
  starts_at TEXT NOT NULL,
  ends_at TEXT NOT NULL,
  locale TEXT NOT NULL CHECK (locale IN ('en', 'vi')),
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 80),
  email TEXT NOT NULL CHECK (length(email) BETWEEN 3 AND 254),
  email_norm TEXT NOT NULL,
  company TEXT NOT NULL CHECK (length(trim(company)) BETWEEN 1 AND 160),
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
  -- iCalendar SEQUENCE: raised when the event changes (cancellation).
  sequence INTEGER NOT NULL DEFAULT 0 CHECK (sequence >= 0),
  invite_state TEXT NOT NULL DEFAULT 'pending' CHECK (invite_state IN ('pending', 'sending', 'sent', 'failed')),
  invite_attempts INTEGER NOT NULL DEFAULT 0 CHECK (invite_attempts >= 0),
  invite_error TEXT NOT NULL DEFAULT '',
  invite_message_id TEXT,
  -- Reminders: the day before and one hour before. "skipped" = booked too late
  -- for that reminder, or the slot passed. "sending" is never retried
  -- automatically, so an ambiguous failure cannot send twice.
  reminder_day_state TEXT NOT NULL DEFAULT 'pending' CHECK (reminder_day_state IN ('pending', 'sending', 'sent', 'failed', 'skipped')),
  reminder_hour_state TEXT NOT NULL DEFAULT 'pending' CHECK (reminder_hour_state IN ('pending', 'sending', 'sent', 'failed', 'skipped')),
  cancel_notice_state TEXT NOT NULL DEFAULT 'none' CHECK (cancel_notice_state IN ('none', 'pending', 'sending', 'sent', 'failed')),
  -- SHA-256 of the client IP and the day, for rate limiting only.
  ip_hash TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  cancelled_at TEXT
);
-- One confirmed booking per slot: two people racing for a slot cannot both win.
CREATE UNIQUE INDEX fde_bookings_slot ON fde_bookings(starts_at) WHERE status = 'confirmed';
CREATE INDEX fde_bookings_due ON fde_bookings(status, starts_at);
CREATE INDEX fde_bookings_email ON fde_bookings(email_norm, status, starts_at);
CREATE INDEX fde_bookings_ip ON fde_bookings(ip_hash, created_at);
CREATE INDEX fde_bookings_lead ON fde_bookings(lead_id);
