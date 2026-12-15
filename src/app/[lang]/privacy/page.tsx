'use client';

import { use } from 'react';
import { useTranslation } from '../../../../lib/i18n';
import { useAppState } from '@/lib/useAppState';
import { adsPixelId, clearConsent } from '@/lib/consent';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';

/**
 * Forget the stored answer and reload, so the banner asks again. A reload is
 * what actually stops a pixel that is already running in this page — clearing
 * the answer on its own only decides what happens next time.
 */
function resetConsent(e: React.MouseEvent) {
  e.preventDefault();
  clearConsent();
  window.location.reload();
}

export default function Privacy({ params }: { params: Promise<{ lang: 'en' | 'fr' }> }) {
  const { lang } = use(params);
  const { theme, mobileMenuOpen, setMobileMenuOpen, toggleTheme } = useAppState();
  const t = useTranslation(lang);


  return (
    <div className="min-h-screen">
      <Navigation
        lang={lang}
        theme={theme}
        onThemeChange={toggleTheme}
        t={t}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
      />
      <main className="container mx-auto px-4 py-20 max-w-4xl">
        <h1 className="text-4xl font-bold mb-8">{t.privacy.title}</h1>
        <div className="prose prose-gray dark:prose-invert max-w-none">
          <p className="text-lg text-muted-foreground mb-8">{t.privacy.lastUpdated}</p>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">{t.privacy.sections.introduction.title}</h2>
            <p className="mb-4">{t.privacy.sections.introduction.content}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">{t.privacy.sections.dataCollection.title}</h2>
            <p className="mb-4">{t.privacy.sections.dataCollection.intro}</p>
            <ul className="list-disc pl-6 mb-4">
              {t.privacy.sections.dataCollection.items.map((item: string, index: number) => (
                <li key={index} className="mb-2">{item}</li>
              ))}
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">{t.privacy.sections.dataUse.title}</h2>
            <p className="mb-4">{t.privacy.sections.dataUse.intro}</p>
            <ul className="list-disc pl-6 mb-4">
              {t.privacy.sections.dataUse.items.map((item: string, index: number) => (
                <li key={index} className="mb-2">{item}</li>
              ))}
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">{t.privacy.sections.dataProtection.title}</h2>
            <p className="mb-4">{t.privacy.sections.dataProtection.content}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">{t.privacy.sections.dataSharing.title}</h2>
            <p className="mb-4">{t.privacy.sections.dataSharing.content}</p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">{t.privacy.sections.userRights.title}</h2>
            <p className="mb-4">{t.privacy.sections.userRights.intro}</p>
            <ul className="list-disc pl-6 mb-4">
              {t.privacy.sections.userRights.items.map((item: string, index: number) => (
                <li key={index} className="mb-2">{item}</li>
              ))}
            </ul>
          </section>

          {/* Only shown when there is actually a pixel to consent to. A
              privacy policy describing a tracker the site does not load
              would be worse than saying nothing. */}
          {adsPixelId() && (
            <section className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">{t.privacy.sections.advertising.title}</h2>
              <p className="mb-4">{t.privacy.sections.advertising.content}</p>
              <p className="mb-4">
                <a
                  href="https://www.facebook.com/privacy/policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#FF6B00] hover:underline"
                >
                  Meta Privacy Policy
                </a>
              </p>
              <p>
                <a href="#" onClick={resetConsent} className="text-[#FF6B00] hover:underline">
                  {t.privacy.sections.advertising.manageLabel}
                </a>
              </p>
            </section>
          )}

          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">{t.privacy.sections.contact.title}</h2>
            <p className="mb-4">{t.privacy.sections.contact.content}</p>
          </section>
        </div>
      </main>

      <Footer lang={lang} t={t} />
    </div>
  );
}
