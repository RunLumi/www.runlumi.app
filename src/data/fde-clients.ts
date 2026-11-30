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
  { name: "BAGA", logo: { src: "/clients/baga.png", width: 116, height: 48, dark: true }, basis: ownerConfirmed },
  { name: "HotPrint", logo: { src: "/clients/hotprint.png", width: 221, height: 48 }, basis: ownerConfirmed },
  { name: "VICHEM", logo: { src: "/clients/vichem.png", width: 175, height: 48 }, basis: ownerConfirmed },
  { name: "PrintUp", logo: { src: "/clients/printup.png", width: 110, height: 48 }, basis: ownerConfirmed },
];

const cloudjet = { kind: "published", ref: "https://cjs.vn/products/crm/ (\"Một số doanh nghiệp đã làm việc với Cloudjet\")", checkedOn: "2026-11-30" } as const;

// Logo files: public/clients/, copied from the same cjs.vn page (2026-11-30)
// and resized for 48px display; `width`/`height` are the 48px-tall box.
const logos: Record<string, [file: string, width: number]> = {
  "Vmax": ["vmax.webp", 191], "DXG Group": ["dxg.png", 102], "Levi's": ["levis.webp", 115], "Dat Hoa": ["dathoa.webp", 103],
  "Vinh Phat": ["vinhphat.webp", 48], "EVN HCMC": ["evnhcm.png", 102], "PV Trans": ["pvtransqn.webp", 32], "Ashico": ["ashico.webp", 66],
  "Đại học Y Dược": ["daihocyduoc.png", 48], "Acet": ["acet.webp", 66], "Golden Gate": ["goldengate.webp", 47], "MobiFone": ["mobifone.png", 217],
  "Cao Minh": ["caominh.webp", 145], "Handspan": ["handspan.webp", 182], "IDP": ["idp.webp", 32], "Yakult": ["yakult.svg", 169],
  "Genco3": ["genco3.webp", 78], "Biti's": ["bitis.png", 102], "Domino": ["domino.webp", 48],
};

export const fdeClients: readonly FdeClient[] = [
  ...recent,
  ...Object.entries(logos).map(([name, [file, width]]) => ({ name, logo: { src: `/clients/${file}`, width, height: 48 }, basis: cloudjet })),
];

export const fdeClientsSource = { label: "cjs.vn", href: "https://cjs.vn/products/crm/", checkedOn: "2026-11-30" } as const;
