// Organisations shown on /fde and /fde/clients.
//
// Rule (AGENTS.md: never invent customer logos or names): an entry must point
// to a public source where the client relationship is already stated, or to a
// written permission. These 19 are the list Cloudjet Solutions (the company
// behind Lumi) publishes on its own site as businesses that have worked with
// Cloudjet. They are not FDE engagements or results, and the page says so.
//
// Names are shown as type, not logos. To add a logo, put an approved file
// under /public/clients/ and set `logo` (tests check the file exists).

export interface FdeClient {
  name: string;
  logo?: { src: string; width: number; height: number };
  /** Where the relationship is published, or who gave written permission. */
  basis: { kind: "published" | "written_permission"; ref: string; checkedOn: string };
}

const cloudjet = { kind: "published", ref: "https://cjs.vn/products/crm/ (\"Một số doanh nghiệp đã làm việc với Cloudjet\")", checkedOn: "2026-11-30" } as const;

export const fdeClients: readonly FdeClient[] = [
  "Vmax", "DXG Group", "Levi's", "Dat Hoa", "Vinh Phat", "EVN HCMC", "PV Trans", "Ashico", "Đại học Y Dược", "Acet",
  "Golden Gate", "MobiFone", "Cao Minh", "Handspan", "IDP", "Yakult", "Genco3", "Biti's", "Domino",
].map((name) => ({ name, basis: cloudjet }));

export const fdeClientsSource = { label: "cjs.vn", href: "https://cjs.vn/products/crm/", checkedOn: "2026-11-30" } as const;
