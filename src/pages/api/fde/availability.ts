import type { APIRoute } from "astro";
import { handleAvailability, json } from "../../../lib/fde/handlers";

export const prerender = false;

/** Open 30-minute triage slots (UTC instants with their Vietnam date and time). */
export const GET: APIRoute = () => handleAvailability();
export const ALL: APIRoute = () => json(405, { error: "method_not_allowed" });
