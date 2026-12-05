import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { LANGUAGE_OPTIONS, translateText } from './translations';

const STORAGE_KEY = 'minasan_language_v1';
const VALID = new Set(LANGUAGE_OPTIONS.map((item) => item.id));
const LanguageContext = createContext(null);
const SKIP_SELECTOR = '[data-no-translate], .jp, code, pre, script, style, textarea, [contenteditable="true"]';
const TRANSLATABLE_ATTRIBUTES = ['placeholder', 'title', 'aria-label', 'alt'];

function readLanguage() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return VALID.has(value) ? value : 'bn';
  } catch {
    return 'bn';
  }
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(readLanguage);
  const textState = useRef(new WeakMap());
  const attributeState = useRef(new WeakMap());

  useEffect(() => {
    const sync = () => setLanguageState(readLanguage());
    window.addEventListener('storage', sync);
    window.addEventListener('minasan-language-updated', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('minasan-language-updated', sync);
    };
  }, []);

  const setLanguage = useCallback((next) => {
    if (!VALID.has(next)) return;
    setLanguageState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
      window.dispatchEvent(new CustomEvent('minasan-language-updated'));
    } catch {
      /* the in-memory language still applies */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : language === 'ja' ? 'ja' : language === 'en' ? 'en' : 'bn';
    document.documentElement.setAttribute('data-language', language);
  }, [language]);

  useEffect(() => {
    const renderText = (node) => {
      if (node.nodeType !== Node.TEXT_NODE || !node.parentNode) return;
      const parent = node.parentElement;
      if (parent?.closest(SKIP_SELECTOR)) return;
      const current = node.nodeValue || '';
      if (!current.trim()) return;
      let state = textState.current.get(node);
      if (!state || (current !== state.rendered && current !== state.source)) {
        state = { source: current, rendered: current };
        textState.current.set(node, state);
      }
      const output = translateText(state.source, language);
      if (current !== output) node.nodeValue = output;
      state.rendered = output;
    };

    const renderAttributes = (element) => {
      if (!(element instanceof Element) || element.closest(SKIP_SELECTOR)) return;
      let states = attributeState.current.get(element);
      if (!states) {
        states = {};
        attributeState.current.set(element, states);
      }
      for (const attribute of TRANSLATABLE_ATTRIBUTES) {
        if (!element.hasAttribute(attribute)) continue;
        const current = element.getAttribute(attribute) || '';
        if (!current.trim()) continue;
        let state = states[attribute];
        if (!state || (current !== state.rendered && current !== state.source)) {
          state = { source: current, rendered: current };
          states[attribute] = state;
        }
        const output = translateText(state.source, language);
        if (current !== output) element.setAttribute(attribute, output);
        state.rendered = output;
      }
    };

    const renderTree = (root) => {
      if (!root) return;
      if (root.nodeType === Node.TEXT_NODE) {
        renderText(root);
        return;
      }
      if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return;
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
      let node = walker.currentNode;
      while (node) {
        if (node.nodeType === Node.TEXT_NODE) renderText(node);
        else if (node.nodeType === Node.ELEMENT_NODE) renderAttributes(node);
        node = walker.nextNode();
      }
    };

    renderTree(document.body);
    if (language === 'bn') return undefined;

    let scheduled = false;
    const pending = new Set();
    const flush = () => {
      scheduled = false;
      const nodes = [...pending];
      pending.clear();
      nodes.forEach(renderTree);
    };
    const schedule = () => {
      if (scheduled) return;
      scheduled = true;
      queueMicrotask(flush);
    };
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'characterData') pending.add(mutation.target);
        else if (mutation.type === 'attributes') pending.add(mutation.target);
        mutation.addedNodes.forEach((node) => pending.add(node));
      }
      if (pending.size) schedule();
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: TRANSLATABLE_ATTRIBUTES,
    });
    return () => observer.disconnect();
  }, [language]);

  const t = useCallback((source, variables) => {
    let output = translateText(source, language);
    if (variables && typeof output === 'string') {
      if (Array.isArray(variables)) {
        variables.forEach((value) => { output = output.replace('{}', String(value)); });
      } else {
        Object.entries(variables).forEach(([key, value]) => {
          output = output.replaceAll(`{${key}}`, String(value));
        });
      }
    }
    return output;
  }, [language]);

  const value = useMemo(() => ({
    language,
    setLanguage,
    languages: LANGUAGE_OPTIONS,
    t,
    isBengali: language === 'bn',
  }), [language, setLanguage, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
}

export { STORAGE_KEY as LANGUAGE_STORAGE_KEY };
