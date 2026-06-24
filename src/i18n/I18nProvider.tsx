/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react'

import en from '../locales/en.json'
import am from '../locales/am.json'

export type Language = 'en' | 'am'

const STORAGE_KEY = 'safecircle_lang'

type Dictionaries = Record<string, unknown>

const dictionaries: Record<Language, Dictionaries> = { en, am }

type I18nContextValue = {
  lang: Language
  setLang: (l: Language) => void
  toggleLang: () => void
  t: (key: string) => string
}

const I18nContext = createContext<I18nContextValue | null>(null)

function getStoredLang(): Language {
  const stored = localStorage.getItem(STORAGE_KEY)
  return stored === 'am' ? 'am' : 'en'
}

function lookup(dict: Dictionaries, key: string): unknown {
  return key.split('.').reduce<unknown>((acc, part) => {
    if (acc && typeof acc === 'object' && part in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[part]
    }
    return undefined
  }, dict)
}

export function I18nProvider({ children }: PropsWithChildren) {
  const [lang, setLangState] = useState<Language>(() => getStoredLang())

  const setLang = useCallback((l: Language) => {
    setLangState(l)
    localStorage.setItem(STORAGE_KEY, l)
  }, [])

  const toggleLang = useCallback(() => setLang(lang === 'en' ? 'am' : 'en'), [lang, setLang])

  const t = useCallback(
    (key: string) => {
      const dict = dictionaries[lang]
      const val = lookup(dict, key)
      return typeof val === 'string' ? val : key
    },
    [lang],
  )

  const value = useMemo(() => ({ lang, setLang, toggleLang, t }), [lang, setLang, toggleLang, t])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
}

