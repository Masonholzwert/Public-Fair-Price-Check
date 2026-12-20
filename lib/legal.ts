// Your contact details for the Impressum, privacy policy, support and
// delete-account pages. This is the ONLY place they live: to switch the
// e-mail (e.g. to an @preisotter.com address later) just change `email` below.
// (Required by § 5 DDG for a German site that is run as a business.)
//
// While a field still starts with "[", the pages show it as a placeholder.

export const LEGAL = {
  name: "[Your name]",
  /** Summonable address via the Dein-Impressum service. Leave "" if none. */
  careOf: "[Address line]",
  street: "[Street and number]",
  city: "[Postcode and city]",
  country: "Deutschland",
  email: "[contact e-mail]",
  /** International format; shown as written and used for the tel: link. */
  phone: "[Phone]",
  /** Optional, e.g. "USt-IdNr.: DE123456789" once you have one. Leave "" if none. */
  vatId: "",
  /** Date shown as "last updated" on the privacy policy. */
  privacyUpdated: "2026-12-19",
};

export const legalFilledIn = () =>
  ![LEGAL.name, LEGAL.street, LEGAL.city, LEGAL.email].some((v) => v.startsWith("["));

/** Country name in the page language (LEGAL.country is the German name). */
export const legalCountry = (locale: string) =>
  locale === "de" || LEGAL.country !== "Deutschland" ? LEGAL.country : "Germany";

/** The phone number as a tel: link target (no spaces). */
export const legalTel = () => `tel:${LEGAL.phone.replace(/[^+\d]/g, "")}`;
