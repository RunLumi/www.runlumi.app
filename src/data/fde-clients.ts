// Organisations shown on /fde and /fde/clients.
//
// Rule (AGENTS.md: never invent customer logos or names): an entry must point
// to a public source where the client relationship is already stated, or to a
// written permission. These 19 are the list Cloudjet Solutions (the company
// behind Lumi) publishes on its own site as businesses that have worked with
// Cloudjet. They are not FDE engagements or results, and the page says so.
//
// Logos are the ones Cloudjet shows on that page; a test checks each file exists.
// Four more (BAGA, HotPrint, VICHEM, PrintUp) were confirmed by the owner.
// Owner, 2026-12-08: the label above the logos names Lumi (the brand of
// Cloudjet Solutions, which signs the company identity on every FDE page).

export interface FdeClient {
  name: string;
  logo?: { src: string; width: number; height: number; /** Light artwork shown as a dark single-colour mark on white. */ dark?: boolean };
  /** Where the relationship is published, or who gave written permission. */
  basis: { kind: "published" | "written_permission" | "owner_confirmed"; ref: string; checkedOn: string };
}

// Confirmed as clients by the owner in chat on 2026-11-30, with the request to
// list them; logos copied from each company's own website header that day.
const ownerConfirmed = { kind: "owner_confirmed", ref: "Owner instruction in the Lumi build session, 2026-11-30", checkedOn: "2026-11-30" } as const;
const recent: FdeClient[] = [
  { name: "BAGA", logo: { src: "/clients/baga.webp", width: 204, height: 84, dark: true }, basis: ownerConfirmed },
  { name: "HotPrint", logo: { src: "/clients/hotprint.png", width: 334, height: 67 }, basis: ownerConfirmed },
  { name: "VICHEM", logo: { src: "/clients/vichem.webp", width: 261, height: 72 }, basis: ownerConfirmed },
  { name: "PrintUp", logo: { src: "/clients/printup.webp", width: 209, height: 76 }, basis: ownerConfirmed },
];

const cloudjet = { kind: "published", ref: "https://cjs.vn/products/crm/ (\"Một số doanh nghiệp đã làm việc với Cloudjet\")", checkedOn: "2026-11-30" } as const;

// Logo files: public/clients/, copied from the same cjs.vn page (2026-11-30),
// trimmed of empty margins; `width`/`height` are the files' pixel sizes.
const logos: Record<string, [file: string, width: number, height: number]> = {
  "Vmax": ["vmax.webp", 191, 48], "DXG Group": ["dxg.webp", 80, 38], "Levi's": ["levis.webp", 115, 48], "Dat Hoa": ["dathoa.webp", 90, 13],
  "Vinh Phat": ["vinhphat.webp", 36, 36], "EVN HCMC": ["evnhcm.webp", 82, 58], "PV Trans": ["pvtransqn.webp", 32, 48], "Ashico": ["ashico.webp", 66, 48],
  "Đại học Y Dược": ["daihocyduoc.webp", 96, 96], "Acet": ["acet.webp", 66, 43], "Golden Gate": ["goldengate.webp", 40, 48], "MobiFone": ["mobifone.webp", 299, 66],
  "Cao Minh": ["caominh.webp", 145, 48], "Handspan": ["handspan.webp", 182, 48], "IDP": ["idp.webp", 31, 47], "Yakult": ["yakult.svg", 213, 61],
  "Genco3": ["genco3.webp", 78, 48], "Biti's": ["bitis.webp", 72, 38], "Domino": ["domino.webp", 48, 48],
};

export const fdeClients: readonly FdeClient[] = [
  ...recent,
  ...Object.entries(logos).map(([name, [file, width, height]]) => ({ name, logo: { src: `/clients/${file}`, width, height }, basis: cloudjet })),
];

// Owner, 2026-12-08: only these four are Lumi's own clients. The request page
// shows their logos, then the others as a count; /fde keeps the full list.
export const lumiClients: readonly FdeClient[] = recent;
export const otherClientCount = fdeClients.length - lumiClients.length;
// Shown after the four logos. The owner set "20+" on 2026-12-08 (the list above
// holds 19 others; the owner counts more than the published list).
export const otherClientsLabel = "20+";

export const fdeClientsSource = { label: "cjs.vn", href: "https://cjs.vn/products/crm/", checkedOn: "2026-11-30" } as const;
