/** A credential prepared on the server for the certificates page (plain, serialisable data). */
export type CredentialItem = {
  id: string;
  kind: "certificate" | "badge";
  title: string;
  issuerId: string;
  issuerName: string;
  issuerLogo: string;
  /** ISO date, used for sorting. */
  date: string;
  /** Four-digit year, used by the year filter. */
  year: string;
  /** Date as shown on the card (full date for badges, year for certificates). */
  dateLabel: string;
  image: string;
  verifyUrl?: string;
};

export type ViewMode = "plates" | "deck" | "ledger";
