import React, { useState } from 'react';
import { Play, ExternalLink, Globe2, ShieldCheck } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { soundManager } from '../../lib/sound';

export const LabsView: React.FC = () => {
  const { cmsData } = usePortfolio();
  const { zooniverseProjects, owner } = cmsData;

  const defaultSampleInsecure = JSON.stringify(
    {
      Version: '2012-10-17',
      Statement: [
        {
          Effect: 'Allow',
          Action: '*',
          Resource: '*'
        },
        {
          Effect: 'Allow',
          Principal: '*',
          Action: 's3:GetObject',
          Resource: 'arn:aws:s3:::internal-backups/*'
        }
      ]
    },
    null,
    2
  );

  const defaultSampleSecure = JSON.stringify(
    {
      Version: '2012-10-17',
      Statement: [
        {
          Sid: 'ScopedS3ReadAccess',
          Effect: 'Allow',
          Action: ['s3:GetObject', 's3:ListBucket'],
          Resource: [
            'arn:aws:s3:::production-app-assets',
            'arn:aws:s3:::production-app-assets/*'
          ],
          Condition: {
            Bool: {
              'aws:SecureTransport': 'true'
            }
          }
        }
      ]
    },
    null,
    2
  );

  const [policyInput, setPolicyInput] = useState(defaultSampleInsecure);
  const [analysisResult, setAnalysisResult] = useState<{
    score: 'Critical' | 'Secure';
    findings: string[];
  } | null>(null);

  const runPolicyAudit = () => {
    soundManager.playTick();
    try {
      const parsed = JSON.parse(policyInput);
      const statements = Array.isArray(parsed.Statement) ? parsed.Statement : [parsed.Statement];

      let hasWildcardAction = false;
      let hasWildcardPrincipal = false;
      let missingSecureTransport = true;
      const findings: string[] = [];

      statements.forEach((stmt: Record<string, any>) => {
        if (stmt.Effect === 'Allow') {
          if (stmt.Action === '*' || (Array.isArray(stmt.Action) && stmt.Action.includes('*'))) {
            hasWildcardAction = true;
            findings.push(
              'CRITICAL: Wildcard Action "*" grants full administrative control over AWS services.'
            );
          }

          if (
            stmt.Principal === '*' ||
            (typeof stmt.Principal === 'object' && stmt.Principal?.AWS === '*')
          ) {
            hasWildcardPrincipal = true;
            findings.push(
              'CRITICAL: Resource policy allows public anonymous Principal "*" access.'
            );
          }

          if (stmt.Condition?.Bool?.['aws:SecureTransport'] === 'true') {
            missingSecureTransport = false;
          }
        }
      });

      if (missingSecureTransport) {
        findings.push(
          'WARNING: Policy does not mandate aws:SecureTransport: true (unencrypted HTTP requests permitted).'
        );
      }

      setAnalysisResult({
        score: hasWildcardAction || hasWildcardPrincipal ? 'Critical' : 'Secure',
        findings:
          findings.length > 0
            ? findings
            : ['PASS: All statements follow least-privilege resource scoping and TLS enforcement.']
      });
    } catch {
      setAnalysisResult({
        score: 'Critical',
        findings: ['ERROR: Invalid JSON syntax. Please verify IAM policy structure.']
      });
    }
  };

  return (
    <div className="py-12 md:py-16 px-6 md:px-12 max-w-6xl mx-auto space-y-16">
      {/* Page Header */}
      <div className="border-b border-[var(--border-color)] pb-6">
        <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent)] block mb-2">
          INTERACTIVE SECURITY LABS &amp; CITIZEN SCIENCE // @{owner.handle}
        </span>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-[var(--text-main)]">
          Security Sandbox &amp; Zooniverse Research
        </h1>
        <p className="mt-2 text-sm text-[var(--text-muted)] max-w-2xl">
          Interactive client-side AWS IAM policy auditing and citizen science contributions across
          7+ international research teams.
        </p>
      </div>

      {/* Section 1: Interactive IAM Policy Analyzer */}
      <section className="p-6 sm:p-8 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-5 border-b border-[var(--border-color)] gap-2">
          <div>
            <span className="font-mono text-xs text-[var(--cyan)] uppercase font-semibold block">
              CLIENT-SIDE INTERACTIVE SANDBOX
            </span>
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[var(--text-main)]">
              AWS IAM Least-Privilege Policy Linter
            </h2>
          </div>
          <span className="font-mono text-xs text-[var(--accent)] bg-[var(--bg-surface-elevated)] px-3 py-1 rounded-lg border border-[var(--border-color)] self-start sm:self-auto">
            100% In-Browser Evaluation
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 mb-4 font-mono text-xs">
          <button
            onClick={() => {
              soundManager.playTick();
              setPolicyInput(defaultSampleInsecure);
              setAnalysisResult(null);
            }}
            className="px-3 py-1.5 rounded-lg bg-[var(--bg-page)] text-[var(--threat)] border border-[var(--border-color)] hover:border-[var(--threat)] transition-colors"
          >
            Load Insecure Wildcard Policy
          </button>
          <button
            onClick={() => {
              soundManager.playTick();
              setPolicyInput(defaultSampleSecure);
              setAnalysisResult(null);
            }}
            className="px-3 py-1.5 rounded-lg bg-[var(--bg-page)] text-[var(--accent)] border border-[var(--border-color)] hover:border-[var(--accent)] transition-colors"
          >
            Load Hardened Scoped Policy
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <textarea
              value={policyInput}
              onChange={e => setPolicyInput(e.target.value)}
              rows={12}
              className="w-full p-4 rounded-xl bg-[#090D16] border border-slate-800 text-xs font-mono text-slate-100 focus:outline-none focus:border-[var(--accent)] leading-relaxed"
              aria-label="IAM Policy JSON input"
            />
            <button
              onClick={runPolicyAudit}
              className="mt-3 w-full py-3 rounded-lg font-mono font-semibold text-xs uppercase tracking-wider bg-[var(--accent)] text-[var(--accent-fg)] hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Run Policy Security Audit</span>
            </button>
          </div>

          <div className="p-5 rounded-xl bg-[var(--bg-page)] border border-[var(--border-color)] flex flex-col justify-between font-mono text-xs">
            <div>
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[var(--border-color)]">
                <span className="text-[var(--text-muted)] uppercase">AUDIT REPORT</span>
                {analysisResult && (
                  <span
                    className={`px-2.5 py-0.5 rounded font-semibold uppercase ${
                      analysisResult.score === 'Critical'
                        ? 'bg-[var(--threat)]/15 text-[var(--threat)]'
                        : 'bg-[var(--accent)]/15 text-[var(--accent)]'
                    }`}
                  >
                    STATUS: {analysisResult.score}
                  </span>
                )}
              </div>

              {!analysisResult ? (
                <div className="py-12 text-center text-[var(--text-muted)]">
                  Click &ldquo;Run Policy Security Audit&rdquo; to evaluate the JSON policy against
                  least-privilege rules.
                </div>
              ) : (
                <div className="space-y-3">
                  {analysisResult.findings.map((f, i) => (
                    <div
                      key={i}
                      className={`p-3 rounded-lg leading-relaxed border ${
                        f.startsWith('CRITICAL') || f.startsWith('ERROR')
                          ? 'border-[var(--threat)]/40 bg-[var(--threat)]/10 text-[var(--threat)]'
                          : f.startsWith('WARNING')
                          ? 'border-[var(--amber)]/40 bg-[var(--amber)]/10 text-[var(--amber)]'
                          : 'border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)]'
                      }`}
                    >
                      {f}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 pt-3 border-t border-[var(--border-color)] text-[11px] text-[var(--text-dim)]">
              Checks for wildcard actions, anonymous principals, and TLS transport enforcement.
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Zooniverse Citizen Science Research Portfolio */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[var(--cyan)] block mb-2">
              CITIZEN SCIENCE // ZOONIVERSE (@6EMRULHOSSAIN9)
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[var(--text-main)]">
              Active Scientific Research Contributions ({zooniverseProjects.length})
            </h2>
          </div>
          <a
            href={owner.zooniverseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-xs text-[var(--accent)] hover:underline inline-flex items-center gap-1.5"
          >
            <span>Verify on Zooniverse.org</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {zooniverseProjects.map(zv => (
            <div
              key={zv.id}
              className="p-6 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-color)] hover:border-[var(--cyan)] transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 font-mono text-xs text-[var(--cyan)] mb-2">
                  <span>{zv.discipline}</span>
                  <Globe2 className="w-4 h-4" />
                </div>
                <h3 className="font-display font-bold text-lg text-[var(--text-main)] mb-2">
                  {zv.name}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                  {zv.contribution}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--border-color)] flex items-center justify-between font-mono text-xs">
                <span className="text-[var(--text-dim)]">Volunteer Classifier</span>
                <a
                  href={zv.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--accent)] hover:underline inline-flex items-center gap-1"
                >
                  <span>Project Profile</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
