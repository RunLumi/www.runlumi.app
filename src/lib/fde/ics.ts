// iCalendar (RFC 5545) invitations for FDE triage calls. REQUEST adds or
// updates the event in the client's calendar; CANCEL removes it. The UID stays
// the same for a booking, so a repeated invitation updates rather than duplicates.

import { company } from "../../data/company";

/** Sender, organizer and reply address: the site's public contact mailbox. */
export const ORGANIZER = { name: "Lumi FDE", email: company.email } as const;

export interface IcsEvent {
  uid: string;
  sequence: number;
  start: string;
  end: string;
  summary: string;
  description: string;
  location: string;
  url: string;
  attendee: { name: string; email: string };
}

/** Escapes a TEXT value (backslash, semicolon, comma, newline). */
export function icsText(value: string): string {
  return value.replace(/\r\n?/g, "\n").replace(/[\\;,]/g, (char) => `\\${char}`).replace(/\n/g, "\\n");
}

/** A quoted parameter value: no quotes, control characters, colons or semicolons. */
function paramValue(value: string): string {
  return `"${value.replace(/[\p{Cc}";:]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 80)}"`;
}

function stamp(iso: string): string {
  return new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

/** Folds a content line at 75 octets without splitting a UTF-8 character. */
export function foldLine(line: string): string {
  const encoder = new TextEncoder();
  const parts: string[] = [];
  let current = "";
  let size = 0;
  for (const char of line) {
    const bytes = encoder.encode(char).length;
    const limit = parts.length === 0 ? 75 : 74;
    if (size + bytes > limit) { parts.push(current); current = ""; size = 0; }
    current += char;
    size += bytes;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

export function buildIcs(method: "REQUEST" | "CANCEL", event: IcsEvent, now = new Date()): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "PRODID:-//Lumi//FDE triage//EN",
    "VERSION:2.0",
    "CALSCALE:GREGORIAN",
    `METHOD:${method}`,
    "BEGIN:VEVENT",
    `UID:${event.uid}`,
    `SEQUENCE:${event.sequence}`,
    `DTSTAMP:${stamp(now.toISOString())}`,
    `DTSTART:${stamp(event.start)}`,
    `DTEND:${stamp(event.end)}`,
    `SUMMARY:${icsText(event.summary)}`,
    `DESCRIPTION:${icsText(event.description)}`,
    `LOCATION:${icsText(event.location)}`,
    `URL:${event.url}`,
    `ORGANIZER;CN=${paramValue(ORGANIZER.name)}:mailto:${ORGANIZER.email}`,
    `ATTENDEE;CN=${paramValue(event.attendee.name)};ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION;RSVP=TRUE:mailto:${event.attendee.email}`,
    `STATUS:${method === "CANCEL" ? "CANCELLED" : "CONFIRMED"}`,
    "TRANSP:OPAQUE",
    ...(method === "REQUEST" ? ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsText(event.summary)}`, "TRIGGER:-PT15M", "END:VALARM"] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `${lines.map(foldLine).join("\r\n")}\r\n`;
}

/** Base64 of UTF-8 text (the email binding accepts base64 strings everywhere, including local dev). */
export function base64Utf8(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}
