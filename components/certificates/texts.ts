import type { Locale } from "@/lib/i18n";
import { getMessages, getT } from "@/lib/messages";

/**
 * Every string the certificates page needs, resolved on the server and handed to the client components.
 * Keys marked "template" keep their {placeholders}; the client fills them with formatMessage().
 */
export function certificateTexts(locale: Locale) {
  const m = getMessages(locale);
  const x = getT(locale, "CertificatesExtra");
  const cred = getT(locale, "Credentials");
  return {
    backToHome: getT(locale, "ProjectPage")("backToHome"),
    eyebrow: getT(locale, "SectionHeaders")("credentialsEyebrow"),
    title: getT(locale, "AllCertificatesPage")("title"),
    subtitle: getT(locale, "AllCertificatesPage")("subtitle"),
    all: getT(locale, "SectionHeaders")("all"),
    certificatesTab: getT(locale, "SectionHeaders")("certificatesTab"),
    badgesTab: getT(locale, "SectionHeaders")("badgesTab"),
    yearLabel: getT(locale, "AllProjectsPage")("yearLabel"),
    closeCertificate: getT(locale, "Certifications")("closePreview"),
    closeBadge: getT(locale, "SkillBadges")("closePreview"),

    certificateKind: cred("certificateKind"),
    badgeKind: cred("badgeKind"),
    verifiedStatus: cred("verifiedStatus"),
    archivalStatus: cred("archivalStatus"),
    preview: cred("preview"),
    verifyCertificate: cred("verifyCertificate"),
    verifyBadge: cred("verifyBadge"),
    prevSlide: cred("prevSlide"),
    nextSlide: cred("nextSlide"),
    deckLabel: cred("deckLabel"),
    dragHint: cred("dragHint"),
    copyLink: cred("copyLink"),
    copiedLink: cred("copiedLink"),
    /** template: {name} */
    goToSlide: m.Credentials.goToSlide,
    /** template: {name} */
    openPreview: m.Credentials.openPreview,

    indexLabel: x("indexLabel"),
    total: x("total"),
    issuers: x("issuers"),
    span: x("span"),
    latest: x("latest"),
    issuersInView: x("issuersInView"),
    /** template: {certs} {badges} */
    inViewSummary: m.CertificatesExtra.inViewSummary,
    searchLabel: x("searchLabel"),
    searchPlaceholder: x("searchPlaceholder"),
    clearSearch: x("clearSearch"),
    viewLabel: x("viewLabel"),
    viewPlates: x("viewPlates"),
    viewDeck: x("viewDeck"),
    viewLedger: x("viewLedger"),
    typeLabel: x("typeLabel"),
    /** template: {order} */
    sortLabel: m.CertificatesExtra.sortLabel,
    newestFirst: x("newestFirst"),
    oldestFirst: x("oldestFirst"),
    issuersAndProviders: x("issuersAndProviders"),
    allCredentials: x("allCredentials"),
    results: x("results"),
    /** template: {shown} {total} */
    resultsCount: m.CertificatesExtra.resultsCount,
    /** template: {name} */
    openInViewer: m.CertificatesExtra.openInViewer,
    emptyTitle: x("emptyTitle"),
    emptyHint: x("emptyHint"),
    resetFilters: x("resetFilters"),
    colCredential: x("colCredential"),
    colIssuer: x("colIssuer"),
    colType: x("colType"),
    colDate: x("colDate"),
    close: x("close"),
  };
}

export type CertTexts = ReturnType<typeof certificateTexts>;
