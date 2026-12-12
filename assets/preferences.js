(() => {
  const languageMeta = {
    en: { lang: 'en', dir: 'ltr' },
    'zh-Hans': { lang: 'zh-Hans', dir: 'ltr' },
    'zh-Hant': { lang: 'zh-Hant', dir: 'ltr' },
    ja: { lang: 'ja', dir: 'ltr' },
    ko: { lang: 'ko', dir: 'ltr' },
    ar: { lang: 'ar', dir: 'rtl' }
  };
  const canonicalLanguage = (value) => {
    if (typeof value !== 'string') return null;
    const normalized = value.trim().replace(/_/g, '-').toLowerCase();
    if (!normalized) return null;
    if (normalized === 'zh' || normalized.startsWith('zh-')) {
      const tags = normalized.split('-');
      const traditional = tags.includes('hant') || tags.some((tag) => ['tw', 'hk', 'mo'].includes(tag));
      return traditional ? 'zh-Hant' : 'zh-Hans';
    }
    return ['en', 'ja', 'ko', 'ar'].find((code) => normalized === code || normalized.startsWith(`${code}-`)) || null;
  };
  const preferredLanguage = () => {
    const candidates = [];
    if (Array.isArray(window.navigator?.languages)) candidates.push(...window.navigator.languages);
    if (window.navigator?.language) candidates.push(window.navigator.language);
    return candidates.map(canonicalLanguage).find((candidate) => languageMeta[candidate]) || 'en';
  };
  let language = preferredLanguage();
  let queryLanguage = null;
  try {
    queryLanguage = canonicalLanguage(new URL(window.location.href).searchParams.get('lang'));
  } catch (error) { /* malformed or restricted file URL */ }
  const pathLanguage = document.documentElement.dataset.locale;
  if (languageMeta[pathLanguage]) language = pathLanguage;
  else if (languageMeta[queryLanguage]) language = queryLanguage;
  else {
    try {
      const storedLanguage = canonicalLanguage(window.localStorage.getItem('chongzhi-yin-language'));
      if (languageMeta[storedLanguage]) language = storedLanguage;
    } catch (error) { /* file privacy mode */ }
  }

  let mode = 'system';
  try {
    const saved = window.localStorage.getItem('chongzhi-yin-theme');
    if (saved === 'light' || saved === 'dark' || saved === 'system') mode = saved;
  } catch (error) { /* file privacy mode */ }
  const systemDark = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const root = document.documentElement;
  root.lang = languageMeta[language].lang;
  root.dir = languageMeta[language].dir;
  root.dataset.language = language;
  root.dataset.themeMode = mode;
  root.dataset.theme = mode === 'system' ? (systemDark ? 'dark' : 'light') : mode;
})();
