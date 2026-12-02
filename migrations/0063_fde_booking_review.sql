-- FDE bookings wait for the team's approval in the CRM (owner, 2026-12-02).
-- A booking holds its slot at once (status 'confirmed' still means "slot
-- held"), but nothing is emailed to the person until a Sales Manager or Admin
-- approves it on the lead page; approval sends the calendar invitation.
-- Rejected and expired requests free the slot (status 'cancelled') and send
-- nothing: the team follows up itself if it wants to.
--
-- Existing rows were invited when they were booked, so they default to
-- 'approved'. Additive only.
ALTER TABLE fde_bookings ADD COLUMN review_state TEXT NOT NULL DEFAULT 'approved' CHECK (review_state IN ('pending', 'approved', 'rejected', 'expired'));
ALTER TABLE fde_bookings ADD COLUMN reviewed_by TEXT;
ALTER TABLE fde_bookings ADD COLUMN reviewed_at TEXT;
-- Lark reminder for a request still waiting a day after booking.
ALTER TABLE fde_bookings ADD COLUMN review_nudged_at TEXT;
CREATE INDEX fde_bookings_review ON fde_bookings(review_state, status, starts_at);
