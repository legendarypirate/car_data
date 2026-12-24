export const BRAND_NAME = "AusCars";

export const CONTACT_PHONES = [
  { display: "+976 8831 1791", tel: "+97688311791", digits: "88311791" },
  { display: "+976 8585 5455", tel: "+97685855455", digits: "85855455" },
] as const;

export const INTERNAL_EMAIL_DOMAIN = "@auscars.internal";
export const LEGACY_INTERNAL_EMAIL_DOMAIN = "@autobridge.internal";

export function isPlaceholderUserEmail(email: string) {
  return (
    email.includes(INTERNAL_EMAIL_DOMAIN) || email.includes(LEGACY_INTERNAL_EMAIL_DOMAIN)
  );
}