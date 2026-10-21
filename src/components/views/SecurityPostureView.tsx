import React, { useState } from 'react';
import { ShieldCheck, Lock, FileCheck, Copy, Check, Terminal } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { soundManager } from '../../lib/sound';

export const SecurityPostureView: React.FC = () => {
  const { cmsData } = usePortfolio();
  const { owner } = cmsData;
  const [copiedSecurityTxt, setCopiedSecurityTxt] = useState(false);

  const securityTxtContent = `Contact: mailto:${owner.emailScrambled}
Expires: 2027-12-31T23:59:59.000Z
Preferred-Languages: en, bn
Canonical: https://github.com/6emrulhossain9
PGP-Fingerprint: ${owner.pgpFingerprint}`;

  const handleCopySecurityTxt = () => {
    soundManager.playTick();
    navigator.clipboard.writeText(securityTxtContent);
    setCopiedSecurityTxt(true);
    setTimeout(() => setCopiedSecurityTxt(false), 2000);
  };

  return (
    <div className="py-12 md:py-16 px-6 md:px-12 max-w-5xl mx-auto">
      <div className="border-b border-[var(--border-color)] pb-6 mb-8">
        <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent)] block mb-2">
          DEFENSIVE ARCHITECTURE // @{owner.handle}
        </span>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-[var(--text-main)]">
          Site Security Posture &amp; Disclosure Policy
        </h1>
        <p className="mt-2 text-sm text-[var(--text-muted)] max-w-2xl">
          How this portfolio is architected to protect visitor privacy, prevent automated scraping,
          and support responsible security disclosure.
        </p>
      </div>

      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] space-y-2">
            <div className="font-mono text-xs text-[var(--cyan)] font-semibold flex items-center gap-2">
              <Lock className="w-4 h-4" />
              <span>STRICT CONTENT SECURITY POLICY</span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
              Designed with strict separation of concerns, zero third-party ad networks, and
              sanitized form validation.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] space-y-2">
            <div className="font-mono text-xs text-[var(--accent)] font-semibold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              <span>PRIVACY BY DESIGN (ZERO TRACKERS)</span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
              No invasive third-party analytics or cross-site tracking cookies. Theme and portfolio
              state persist strictly in local browser storage.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] space-y-2">
            <div className="font-mono text-xs text-[var(--amber)] font-semibold flex items-center gap-2">
              <Terminal className="w-4 h-4" />
              <span>ANTI-SCRAPING &amp; HONEYPOT PROTECTION</span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
              Direct email is masked until explicitly revealed by a human user, and the contact form
              enforces honeypot bot traps and rate-limiting cooldowns.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] space-y-2">
            <div className="font-mono text-xs text-[var(--violet)] font-semibold flex items-center gap-2">
              <FileCheck className="w-4 h-4" />
              <span>RFC 9116 SECURITY.TXT</span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
              Publishes clear vulnerability reporting instructions and PGP key fingerprint metadata.
            </p>
          </div>
        </div>

        <div className="p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] font-mono text-xs">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-[var(--border-color)]">
            <span className="text-[var(--accent)] font-semibold">
              /.well-known/security.txt (RFC 9116)
            </span>
            <button
              onClick={handleCopySecurityTxt}
              className="px-3 py-1 rounded-lg bg-[var(--bg-page)] border border-[var(--border-color)] text-[var(--text-main)] hover:border-[var(--accent)] inline-flex items-center gap-1.5"
            >
              {copiedSecurityTxt ? (
                <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedSecurityTxt ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <pre className="p-4 rounded-lg bg-[var(--bg-page)] border border-[var(--border-color)] text-[var(--text-main)] overflow-x-auto leading-relaxed">
            <code>{securityTxtContent}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
