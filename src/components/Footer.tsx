import type { Locale } from '@/lib/types';

interface FooterProps {
  locale: Locale;
  messages: {
    footer: {
      disclaimer: string;
      sources: string;
      github: string;
      license: string;
      madeWith: string;
    };
  };
}

/**
 * Footer Component - Sci-Fi Style
 * Displays disclaimer, data sources, and license information
 */
export default function Footer({ locale, messages }: FooterProps) {
  const { footer } = messages;
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-[rgba(0,240,255,0.2)] bg-[rgba(10,10,15,0.95)] backdrop-blur-md relative">
      {/* Top glowing line */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[var(--neon-purple)] to-transparent opacity-60" />
      
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-6">
        {/* Disclaimer */}
        <div className="mb-6 p-3 rounded-lg relative overflow-hidden"
             style={{
               background: 'linear-gradient(135deg, rgba(255,140,0,0.1) 0%, rgba(255,51,102,0.05) 100%)',
               border: '1px solid rgba(255,140,0,0.2)'
             }}>
          <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-gradient-to-b from-[var(--neon-orange)] to-transparent" />
          <p className="text-xs text-[rgba(255,255,255,0.5)] pl-2">{footer.disclaimer}</p>
        </div>

        {/* Links and Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          {/* Data Sources */}
          <div>
            <h3 className="text-sm font-semibold mb-3 uppercase tracking-wider"
                style={{ 
                  color: 'var(--neon-blue)',
                  textShadow: '0 0 10px rgba(0,240,255,0.3)',
                  fontFamily: "'Orbitron', sans-serif"
                }}>
              ⬡ {footer.sources}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="https://www.pttor.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[rgba(255,255,255,0.6)] hover:text-[var(--neon-blue)] transition-all duration-300"
                  style={{ transition: 'all 0.3s ease' }}
                >
                  PTT OR
                </a>
              </li>
              <li>
                <a
                  href="https://www.eia.gov"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[rgba(255,255,255,0.6)] hover:text-[var(--neon-blue)] transition-all duration-300"
                >
                  EIA (U.S. Energy Information Administration)
                </a>
              </li>
              <li>
                <a
                  href="https://www.eppo.go.th"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[rgba(255,255,255,0.6)] hover:text-[var(--neon-blue)] transition-all duration-300"
                >
                  EPPO (สนพ.)
                </a>
              </li>
              <li>
                <a
                  href="https://www.offo.or.th"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[rgba(255,255,255,0.6)] hover:text-[var(--neon-blue)] transition-all duration-300"
                >
                  OFFO (กองทุนน้ำมันฯ)
                </a>
              </li>
            </ul>
          </div>

          {/* Project Links */}
          <div>
            <h3 className="text-sm font-semibold mb-3 uppercase tracking-wider"
                style={{ 
                  color: 'var(--neon-purple)',
                  textShadow: '0 0 10px rgba(191,0,255,0.3)',
                  fontFamily: "'Orbitron', sans-serif"
                }}>
              ⬡ Project
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="https://github.com/example/thai-oil-dashboard"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[rgba(255,255,255,0.6)] hover:text-[var(--neon-purple)] transition-all duration-300 flex items-center gap-2"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path
                      fillRule="evenodd"
                      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {footer.github}
                </a>
              </li>
              <li>
                <a href="/about" className="text-[rgba(255,255,255,0.6)] hover:text-[var(--neon-purple)] transition-all duration-300">
                  {locale === 'th' ? 'เกี่ยวกับโครงการ' : 'About'}
                </a>
              </li>
              <li>
                <a
                  href="/data/prices.json"
                  target="_blank"
                  className="text-[rgba(255,255,255,0.6)] hover:text-[var(--neon-purple)] transition-all duration-300"
                >
                  {locale === 'th' ? 'ดาวน์โหลดข้อมูล' : 'Download Data'}
                </a>
              </li>
            </ul>
          </div>

          {/* License */}
          <div>
            <h3 className="text-sm font-semibold mb-3 uppercase tracking-wider"
                style={{ 
                  color: 'var(--neon-green)',
                  textShadow: '0 0 10px rgba(0,255,136,0.3)',
                  fontFamily: "'Orbitron', sans-serif"
                }}>
              ⬡ {footer.license}
            </h3>
            <p className="text-sm text-[rgba(255,255,255,0.4)] mb-2">
              MIT License © {currentYear}
            </p>
            <p className="text-sm text-[rgba(255,255,255,0.4)]">{footer.madeWith}</p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-4 border-t border-[rgba(0,240,255,0.1)] text-center text-xs text-[rgba(255,255,255,0.3)]">
          <p className="tracking-wider" style={{ fontFamily: "'Orbitron', sans-serif" }}>
            <span className="text-[var(--neon-blue)]">⬡</span> Thai Oil Price Dashboard v1.0.0{' '}
            <span className="text-[var(--neon-purple)]">|</span>{' '}
            <a
              href="https://github.com/example/thai-oil-dashboard"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--neon-blue)] transition-colors"
            >
              View on GitHub
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
