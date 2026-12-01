-- Data correction (owner, 2026-12-01): leads booked on runlumi.app/fde before
-- the `lumi-fde` product line existed were created with playbook
-- `lumi-solution`. Move the open and disqualified ones to `lumi-fde`, and
-- record the change on each lead's history with a system actor. Converted
-- leads are frozen by design (trigger crm_lead_records_converted_frozen) and
-- stay as they are; the CRM's project filter still counts them, and the
-- opportunities converted from them, as Lumi FDE through their
-- runlumi.app/fde enquiry.
--
-- The event kind `lead_updated` is not announced in Lark. Additive only: no
-- schema change, no rows deleted. Re-running it changes nothing.
INSERT INTO crm_events (id, lead_id, actor_id, actor_name, kind, body, created_at)
SELECT 'evt_m0062_' || l.id, l.id, 'system:migration-0062', 'Hệ thống (sửa dữ liệu)', 'lead_updated',
  '{"changed":["playbook_key"],"from":"lumi-solution","to":"lumi-fde","reason":"FDE booking form lead moved to the Lumi FDE product line"}',
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
FROM crm_lead_records l
WHERE l.state != 'converted' AND l.playbook_key = 'lumi-solution'
  AND EXISTS (SELECT 1 FROM crm_inbound i WHERE i.lead_id = l.id AND i.source = 'runlumi.app/fde')
  AND NOT EXISTS (SELECT 1 FROM crm_events e WHERE e.id = 'evt_m0062_' || l.id);

UPDATE crm_lead_records
SET playbook_key = 'lumi-fde', version = version + 1, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
WHERE state != 'converted' AND playbook_key = 'lumi-solution'
  AND EXISTS (SELECT 1 FROM crm_inbound i WHERE i.lead_id = crm_lead_records.id AND i.source = 'runlumi.app/fde');
