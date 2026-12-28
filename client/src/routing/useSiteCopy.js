import { useLocation } from "react-router-dom";
import { getLanguageFromPath } from "./paths";
import vi from "./copy.vi.json";
import nl from "./copy.nl.json";

const copy = { vi, nl };

export function useSiteLanguage() {
  const { pathname } = useLocation();
  return getLanguageFromPath(pathname);
}

export function useSiteCopy() {
  const messages = copy[useSiteLanguage()];
  return (english, values) => {
    if (typeof english !== "string") return english;
    const text = messages && Object.hasOwn(messages, english) ? messages[english] : english;
    return values
      ? text.replace(/\{(\w+)\}/g, (placeholder, name) => values[name] ?? placeholder)
      : text;
  };
}
