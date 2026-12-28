export const SUPPORTED_LANGUAGES = ["en", "vi", "nl"];

export const MENU_ITEMS = [
  { id: "who-are-we", label: "whoAreWe" },
  { id: "journey", label: "journey" },
  { id: "visits", label: "visits" },
  { id: "walk-with-us", label: "walk" },
  { id: "blog", label: "stories" },
  { id: "hope", label: "hope" },
  { id: "contact-us", label: "contact" },
];

export function getLanguageFromPath(pathname) {
  const pathLanguage = pathname.split("/")[1];
  return SUPPORTED_LANGUAGES.includes(pathLanguage) ? pathLanguage : "en";
}

export function getLocalizedPath(page, language) {
  const languagePrefix =
    language !== "en" && SUPPORTED_LANGUAGES.includes(language)
      ? `/${language}`
      : "";
  const pagePath = !page || page === "home" ? "" : `/${page}`;

  return `${languagePrefix}${pagePath}` || "/";
}

export function getDisplayLocale(language, english = "en-GB") {
  if (language === "vi") return "vi-VN";
  if (language === "nl") return "nl-NL";
  return english;
}
