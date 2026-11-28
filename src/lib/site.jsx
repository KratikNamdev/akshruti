import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const LANGUAGE_KEY = "site-language";
const CONTENT_OVERRIDE_KEY = "wedding-content-override";
const UPDATES_OVERRIDE_KEY = "wedding-updates-override";
const SiteContext = createContext(null);

const isLanguage = (value) => value === "en" || value === "hi";

const readInitialLanguage = () => {
  if (typeof window === "undefined") return "en";
  const fromUrl = new URLSearchParams(window.location.search).get("lang");
  if (isLanguage(fromUrl)) return fromUrl;
  const saved = window.localStorage.getItem(LANGUAGE_KEY);
  return isLanguage(saved) ? saved : "en";
};

const reloadToLanguage = (language) => {
  window.localStorage.setItem(LANGUAGE_KEY, language);
  const url = new URL(window.location.href);
  if (language === "hi") url.searchParams.set("lang", "hi");
  else url.searchParams.delete("lang");
  window.location.href = url.toString();
};

const readOverride = (key) => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const pick = (value, language) => {
  if (value == null) return "";
  if (typeof value === "string" || typeof value === "number") return value;
  if (Array.isArray(value)) return value;
  return value[language] ?? value.en ?? "";
};

export function SiteProvider({ children }) {
  const [language] = useState(readInitialLanguage);
  const [content, setContent] = useState(null);
  const [updates, setUpdates] = useState([]);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      const [contentRes, updatesRes] = await Promise.all([
        fetch("/data/wedding.json", { cache: "no-store" }),
        fetch("/data/updates.json", { cache: "no-store" }),
      ]);
      if (!contentRes.ok) throw new Error(`Content request failed (${contentRes.status})`);
      const baseContent = await contentRes.json();
      const baseUpdates = updatesRes.ok ? await updatesRes.json() : [];
      setContent(readOverride(CONTENT_OVERRIDE_KEY) ?? baseContent);
      setUpdates(readOverride(UPDATES_OVERRIDE_KEY) ?? baseUpdates);
      setError(null);
    } catch (err) {
      setError(err);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dataset.uiLang = language;
    window.localStorage.setItem(LANGUAGE_KEY, language);
    if (!content?.meta) return;
    document.title = pick(content.meta.title, language);
    const description = pick(content.meta.description, language);
    for (const selector of ['meta[name="description"]', 'meta[property="og:description"]']) {
      document.querySelector(selector)?.setAttribute("content", description);
    }
  }, [language, content]);

  const saveContent = useCallback(
    async (next) => {
      window.localStorage.setItem(CONTENT_OVERRIDE_KEY, JSON.stringify(next));
      setContent(next);
    },
    [],
  );

  const saveUpdates = useCallback(async (next) => {
    window.localStorage.setItem(UPDATES_OVERRIDE_KEY, JSON.stringify(next));
    setUpdates(next);
  }, []);

  const value = useMemo(
    () => ({
      language,
      isHindi: language === "hi",
      t: (field) => pick(field, language),
      content,
      updates,
      error,
      reload: load,
      reloadToLanguage,
      saveContent,
      saveUpdates,
    }),
    [language, content, updates, error, load, saveContent, saveUpdates],
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export const useSite = () => {
  const context = useContext(SiteContext);
  if (!context) throw new Error("useSite must be used within a SiteProvider");
  return context;
};
