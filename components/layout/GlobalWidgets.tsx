import { href, tr, type Locale } from "@/lib/i18n";
import { getT } from "@/lib/messages";
import { site } from "@/content/site";
import { WhatsAppPopup, type WhatsAppPopupStrings } from "./WhatsAppPopup";
import { CookieConsent, type CookieConsentStrings } from "./CookieConsent";

/**
 * Site-wide floating widgets: WhatsApp chat popup + cookie banner / preferences modal.
 * Strings come from messages/{locale}.json ("WhatsAppPopup", "CookieConsent").
 * getT fills site tokens ({name}, {email} …) only; these namespaces have no other placeholders.
 */
export function GlobalWidgets({ locale }: { locale: Locale }) {
  const wa = getT(locale, "WhatsAppPopup");
  const cc = getT(locale, "CookieConsent");

  const whatsappStrings: WhatsAppPopupStrings = {
    title: wa("title"),
    greeting: wa("greeting"),
    placeholder: wa("placeholder"),
    toggleLabel: wa("toggleLabel"),
    closeLabel: wa("closeLabel"),
    minimizeLabel: wa("minimizeLabel"),
    sendLabel: wa("sendLabel"),
    emojiLabel: wa("emojiLabel"),
    suggestionsLabel: wa("suggestionsLabel"),
    suggestionOne: wa("suggestionOne"),
    suggestionTwo: wa("suggestionTwo"),
    suggestionThree: wa("suggestionThree"),
    sentNote: wa("sentNote"),
    openAgain: wa("openAgain"),
    you: wa("you"),
  };

  const cookieStrings: CookieConsentStrings = {
    title: cc("title"),
    description: cc("description"),
    postConsentNote: cc("postConsentNote"),
    policyLink: cc("policyLink"),
    privacyLink: cc("privacyLink"),
    customize: cc("customize"),
    reject: cc("reject"),
    accept: cc("accept"),
    customizeTitle: cc("customizeTitle"),
    customizeSub: cc("customizeSub"),
    modalIntro: cc("modalIntro"),
    categories: {
      necessary: {
        title: cc("categories.necessary.title"),
        description: cc("categories.necessary.description"),
      },
      analytics: {
        title: cc("categories.analytics.title"),
        description: cc("categories.analytics.description"),
      },
      preferences: {
        title: cc("categories.preferences.title"),
        description: cc("categories.preferences.description"),
      },
    },
    rejectAll: cc("rejectAll"),
    saveSelection: cc("saveSelection"),
    acceptAll: cc("acceptAll"),
  };

  const phone = site.whatsapp.replace(/\D/g, "");

  return (
    <>
      {phone ? (
        <WhatsAppPopup
          strings={whatsappStrings}
          name={tr(site.name, locale)}
          avatar={site.avatar}
          phone={phone}
          locale={locale}
        />
      ) : null}
      <CookieConsent
        strings={cookieStrings}
        policyHref={href(locale, "/cookie-policy")}
        privacyHref={href(locale, "/privacy")}
      />
    </>
  );
}
