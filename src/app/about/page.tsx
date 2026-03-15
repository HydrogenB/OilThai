import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About | Thai Oil Price Dashboard',
  description: 'Learn about the Thai Oil Price Dashboard project, data sources, and how to contribute.',
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <Link href="/" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 mt-4">About Thai Oil Price Dashboard</h1>
          <p className="text-lg text-gray-600 mt-2">
            An open-source project for tracking global oil prices and Thai retail fuel prices.
          </p>
        </div>

        {/* Content */}
        <div className="space-y-8">
          {/* Description */}
          <section className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Project Overview</h2>
            <p className="text-gray-600 leading-relaxed">
              The Thai Oil Price Dashboard is a fully open-source, static website that displays global oil
              prices (Brent Crude, WTI, Dubai, MOPS) with 30-day historical trends and Thai retail fuel
              prices with complete structure breakdowns per liter for every fuel type sold in Thailand.
            </p>
            <p className="text-gray-600 leading-relaxed mt-4">
              Because the site is fully static (data is baked in at build time), it requires no backend
              server or database. This ensures zero-cost hosting via Vercel free tier and fast loading
              times for users.
            </p>
          </section>

          {/* Features */}
          <section className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Features</h2>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <span className="text-green-500 mt-1">✓</span>
                <span className="text-gray-600">
                  Display Brent, WTI, and MOPS crude oil prices for the past 30 days
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-green-500 mt-1">✓</span>
                <span className="text-gray-600">
                  Show Thai retail fuel price structure (taxes, funds, marketing margin)
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-green-500 mt-1">✓</span>
                <span className="text-gray-600">
                  Track Oil Stabilization Fund status and daily subsidy amounts
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-green-500 mt-1">✓</span>
                <span className="text-gray-600">
                  Support Thai and English languages
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-green-500 mt-1">✓</span>
                <span className="text-gray-600">
                  Downloadable JSON data for analysis
                </span>
              </li>
            </ul>
          </section>

          {/* Data Sources */}
          <section className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Data Sources</h2>
            <div className="space-y-4">
              <div className="border-l-4 border-blue-500 pl-4">
                <h3 className="font-medium text-gray-900">PTT OR SOAP API</h3>
                <p className="text-sm text-gray-600">
                  Thai retail fuel prices from PTT Oil and Retail Business Public Company Limited.
                </p>
                <a
                  href="https://www.pttor.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:underline"
                >
                  www.pttor.com
                </a>
              </div>
              <div className="border-l-4 border-green-500 pl-4">
                <h3 className="font-medium text-gray-900">EIA (U.S. Energy Information Administration)</h3>
                <p className="text-sm text-gray-600">
                  Global crude oil prices (Brent, WTI) with historical data.
                </p>
                <a
                  href="https://www.eia.gov"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:underline"
                >
                  www.eia.gov
                </a>
              </div>
              <div className="border-l-4 border-amber-500 pl-4">
                <h3 className="font-medium text-gray-900">EPPO (สนพ.)</h3>
                <p className="text-sm text-gray-600">
                  Energy Policy and Planning Office - Thai fuel price structure breakdowns.
                </p>
                <a
                  href="https://www.eppo.go.th"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:underline"
                >
                  www.eppo.go.th
                </a>
              </div>
              <div className="border-l-4 border-purple-500 pl-4">
                <h3 className="font-medium text-gray-900">OFFO (กองทุนน้ำมันฯ)</h3>
                <p className="text-sm text-gray-600">
                  Oil Stabilization Fund Office - Fund balance and subsidy information.
                </p>
                <a
                  href="https://www.offo.or.th"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:underline"
                >
                  www.offo.or.th
                </a>
              </div>
            </div>
          </section>

          {/* License */}
          <section className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">License</h2>
            <p className="text-gray-600">
              This project is released under the{' '}
              <a
                href="https://opensource.org/licenses/MIT"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                MIT License
              </a>
              .
            </p>
            <p className="text-gray-600 mt-2">
              You are free to use, modify, and distribute this software for any purpose, including
              commercial applications.
            </p>
          </section>

          {/* Contribute */}
          <section className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Contributing</h2>
            <p className="text-gray-600">
              Contributions are welcome! Please feel free to submit a Pull Request on GitHub.
            </p>
            <div className="mt-4 flex gap-4">
              <a
                href="https://github.com/example/thai-oil-dashboard"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                View on GitHub
              </a>
              <Link href="/data/prices.json" className="btn-secondary" target="_blank">
                Download Data
              </Link>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="mt-12 pt-8 border-t border-gray-200 text-center text-sm text-gray-500">
          <p>Made with ❤️ for Thai citizens</p>
          <p className="mt-1">© {new Date().getFullYear()} Thai Oil Price Dashboard. MIT License.</p>
        </div>
      </div>
    </div>
  );
}
