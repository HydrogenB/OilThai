'use client';

import { useState, useEffect } from 'react';
import clsx from 'clsx';
import type { Locale } from '@/lib/types';

interface LanguageToggleProps {
  currentLocale: Locale;
  onLocaleChange?: (locale: Locale) => void;
}

/**
 * Language Toggle Component
 * Switches between Thai and English languages
 * Persists preference in localStorage
 */
export default function LanguageToggle({ currentLocale, onLocaleChange }: LanguageToggleProps) {
  const [locale, setLocale] = useState<Locale>(currentLocale);

  useEffect(() => {
    // Load saved preference from localStorage
    const saved = localStorage.getItem('locale') as Locale | null;
    if (saved && (saved === 'th' || saved === 'en')) {
      setLocale(saved);
    }
  }, []);

  const handleLocaleChange = (newLocale: Locale) => {
    setLocale(newLocale);
    localStorage.setItem('locale', newLocale);
    onLocaleChange?.(newLocale);
    
    // Reload page to apply new locale (for static export)
    window.location.reload();
  };

  return (
    <div className="lang-toggle" role="group" aria-label="Language selection">
      <button
        className={clsx('lang-toggle-btn', { active: locale === 'th' })}
        onClick={() => handleLocaleChange('th')}
        aria-pressed={locale === 'th'}
        aria-label="เปลี่ยนเป็นภาษาไทย"
      >
        ไทย
      </button>
      <button
        className={clsx('lang-toggle-btn', { active: locale === 'en' })}
        onClick={() => handleLocaleChange('en')}
        aria-pressed={locale === 'en'}
        aria-label="Switch to English"
      >
        EN
      </button>
    </div>
  );
}
