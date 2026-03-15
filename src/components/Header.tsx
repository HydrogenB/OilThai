import type { Locale } from '@/lib/types';
import { formatDate } from '@/lib/formatters';
import LanguageToggle from './LanguageToggle';

interface HeaderProps {
  locale: Locale;
  messages: {
    header: {
      title: string;
      subtitle: string;
    };
    common: {
      lastUpdated: string;
    };
  };
  buildDate: string;
}

/**
 * Header Component - Sci-Fi Style
 * Displays logo, title, language toggle, and last updated timestamp
 */
export default function Header({ locale, messages, buildDate }: HeaderProps) {
  const { header, common } = messages;
  const formattedDate = formatDate(buildDate, locale);

  return (
    <header className="sticky top-0 z-50 border-b border-[rgba(0,240,255,0.2)] bg-[rgba(10,10,15,0.95)] backdrop-blur-md">
      {/* Top glowing line */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[var(--neon-blue)] to-transparent opacity-80" />
      
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6">
        <div className="flex items-center justify-between h-14">
          {/* Logo and Title */}
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center relative overflow-hidden"
                   style={{
                     background: 'linear-gradient(135deg, rgba(0,240,255,0.2) 0%, rgba(191,0,255,0.2) 100%)',
                     border: '1px solid rgba(0,240,255,0.4)',
                     boxShadow: '0 0 15px rgba(0,240,255,0.3)'
                   }}>
                {/* Animated background */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[rgba(0,240,255,0.1)] to-transparent animate-pulse" />
                <svg
                  className="w-5 h-5 relative z-10"
                  style={{ color: 'var(--neon-blue)', filter: 'drop-shadow(0 0 4px var(--neon-blue))' }}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                  />
                </svg>
              </div>
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-wide"
                  style={{ 
                    color: '#fff',
                    textShadow: '0 0 10px rgba(0,240,255,0.5)',
                    fontFamily: "'Orbitron', sans-serif"
                  }}>
                {header.title}
              </h1>
              <p className="text-xs text-[rgba(255,255,255,0.5)] hidden sm:block tracking-wide">
                {header.subtitle}
              </p>
            </div>
          </div>

          {/* Right side: Language toggle and timestamp */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden md:block">
              <p className="text-xs text-[rgba(255,255,255,0.4)] tracking-wider uppercase"
                 style={{ fontFamily: "'Orbitron', sans-serif" }}>
                <span className="text-[rgba(255,255,255,0.3)]">⬡</span> {common.lastUpdated.replace('{date}', formattedDate)}
              </p>
            </div>
            <LanguageToggle currentLocale={locale} />
          </div>
        </div>

        {/* Mobile timestamp */}
        <div className="pb-2 md:hidden">
          <p className="text-xs text-center text-[rgba(255,255,255,0.4)] tracking-wider uppercase"
             style={{ fontFamily: "'Orbitron', sans-serif" }}>
            <span className="text-[rgba(255,255,255,0.3)]">⬡</span> {common.lastUpdated.replace('{date}', formattedDate)}
          </p>
        </div>
      </div>
      
      {/* Bottom glowing line */}
      <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[var(--neon-purple)] to-transparent opacity-50" />
    </header>
  );
}
