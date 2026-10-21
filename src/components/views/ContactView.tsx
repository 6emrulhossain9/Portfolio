import React, { useState } from 'react';
import {
  Send,
  Key,
  Copy,
  Check,
  ShieldCheck,
  Clock,
  ExternalLink,
  AlertCircle,
  MessageSquareHeart,
  Star,
  Mail
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { validateContactForm, ClientRateLimiter } from '../../lib/validation';
import { soundManager } from '../../lib/sound';
import type { FeedbackItem } from '../../types';

const rateLimiter = new ClientRateLimiter(15);

export const ContactView: React.FC = () => {
  const { cmsData, submitContactMessage, submitFeedback } = usePortfolio();
  const { owner, feedbacks } = cmsData;

  const [mode, setMode] = useState<'contact' | 'feedback'>('contact');

  // Direct Contact State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    intent: 'Internship / Junior role',
    message: '',
    website: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  // Visitor Feedback & Recommendation State
  const [fbData, setFbData] = useState<{
    name: string;
    contact: string;
    category: FeedbackItem['category'];
    rating: number;
    message: string;
  }>({
    name: '',
    contact: '',
    category: 'Recommendation',
    rating: 5,
    message: ''
  });
  const [fbSubmitted, setFbSubmitted] = useState(false);
  const [fbError, setFbError] = useState('');

  const [isEmailRevealed, setIsEmailRevealed] = useState(false);
  const [copiedPgp, setCopiedPgp] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    soundManager.playTick();

    if (!rateLimiter.canSubmit()) {
      setErrors({
        form: `Please wait ${rateLimiter.getRemainingSeconds()}s before sending another message.`
      });
      return;
    }

    const validation = validateContactForm({
      name: formData.name,
      email: formData.email,
      intent: formData.intent,
      message: formData.message,
      honeypot: formData.website
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    rateLimiter.recordSubmission();
    if (validation.sanitizedData) {
      submitContactMessage({
        name: validation.sanitizedData.name,
        email: validation.sanitizedData.email,
        intent: validation.sanitizedData.intent,
        message: validation.sanitizedData.message
      });
    }
    setErrors({});
    soundManager.playAchievement();
    setSubmitted(true);
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    soundManager.playTick();

    if (!fbData.name.trim() || !fbData.contact.trim() || !fbData.message.trim()) {
      setFbError('Please provide your name, email/contact, and feedback message.');
      return;
    }

    submitFeedback({
      name: fbData.name.trim(),
      contact: fbData.contact.trim(),
      category: fbData.category,
      rating: fbData.rating,
      message: fbData.message.trim()
    });

    setFbError('');
    soundManager.playAchievement();
    setFbSubmitted(true);
  };

  const handleCopyPgp = () => {
    soundManager.playTick();
    navigator.clipboard.writeText(owner.pgpFingerprint);
    setCopiedPgp(true);
    setTimeout(() => setCopiedPgp(false), 2000);
  };

  const visibleFeedbacks = feedbacks.filter(f => f.featured);

  return (
    <div className="py-12 md:py-16 px-6 md:px-12 max-w-5xl mx-auto space-y-12">
      {/* Header & Mode Switcher */}
      <div className="border-b border-[var(--border-color)] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-[var(--accent)] block mb-1">
            Direct Channel &amp; Endorsements
          </span>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-[var(--text-main)]">
            Contact &amp; Feedback
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-muted)]">
            Send a direct inquiry or drop a recommendation &amp; feedback.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl glass-card font-mono text-xs self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              soundManager.playTick();
              setMode('contact');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition-all ${
              mode === 'contact'
                ? 'bg-[var(--accent)] text-[var(--accent-fg)] font-semibold'
                : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Direct Message</span>
          </button>
          <button
            type="button"
            onClick={() => {
              soundManager.playTick();
              setMode('feedback');
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg transition-all ${
              mode === 'feedback'
                ? 'bg-[var(--accent)] text-[var(--accent-fg)] font-semibold'
                : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            <MessageSquareHeart className="w-3.5 h-3.5" />
            <span>Give Feedback</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Active Form (Contact or Feedback) */}
        <div className="lg:col-span-7">
          {mode === 'contact' ? (
            submitted ? (
              <div className="p-8 rounded-2xl glass-panel border border-[var(--accent)] text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-[var(--accent)]/15 text-[var(--accent)] flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h2 className="font-display font-bold text-2xl text-[var(--text-main)]">
                  Message Sent
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-md mx-auto">
                  Thank you for reaching out. Your message has been delivered to {owner.name}&apos;s
                  inbox.
                </p>
                <button
                  onClick={() => {
                    soundManager.playTick();
                    setSubmitted(false);
                    setFormData({
                      name: '',
                      email: '',
                      intent: 'Internship / Junior role',
                      message: '',
                      website: ''
                    });
                  }}
                  className="px-4 py-2 rounded-xl glass-card font-mono text-xs text-[var(--accent)]"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleContactSubmit}
                className="p-6 rounded-2xl glass-card space-y-4"
              >
                <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
                  <h2 className="font-display font-bold text-lg text-[var(--text-main)]">
                    Send Direct Message
                  </h2>
                  <span className="font-mono text-[11px] text-[var(--text-dim)]">
                    Inbox Direct
                  </span>
                </div>

                {errors.form && (
                  <div className="p-3 rounded-xl bg-[var(--threat)]/15 border border-[var(--threat)]/30 text-[var(--threat)] text-xs font-mono flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errors.form}</span>
                  </div>
                )}

                <div className="hidden" aria-hidden="true">
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    value={formData.website}
                    onChange={e => setFormData({ ...formData, website: e.target.value })}
                    autoComplete="off"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-xs text-[var(--text-muted)] mb-1.5">
                      Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Jane Doe"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-page)]/70 border border-[var(--border-color)] text-sm text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
                    />
                    {errors.name && (
                      <p className="text-xs font-mono text-[var(--threat)] mt-1">{errors.name}</p>
                    )}
                  </div>

                  <div>
                    <label className="block font-mono text-xs text-[var(--text-muted)] mb-1.5">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="jane@company.com"
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-page)]/70 border border-[var(--border-color)] text-sm text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
                    />
                    {errors.email && (
                      <p className="text-xs font-mono text-[var(--threat)] mt-1">{errors.email}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-xs text-[var(--text-muted)] mb-1.5">
                    Topic
                  </label>
                  <select
                    value={formData.intent}
                    onChange={e => setFormData({ ...formData, intent: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-page)]/70 border border-[var(--border-color)] text-sm text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
                  >
                    <option value="Internship / Junior role">
                      Internship / Junior Security Role
                    </option>
                    <option value="Collaboration">Project Collaboration</option>
                    <option value="Mentorship">Mentorship</option>
                    <option value="Other">General Inquiry</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-xs text-[var(--text-muted)] mb-1.5">
                    Message *
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="How can we work together?"
                    value={formData.message}
                    onChange={e => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-page)]/70 border border-[var(--border-color)] text-sm text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)] leading-relaxed"
                  />
                  {errors.message && (
                    <p className="text-xs font-mono text-[var(--threat)] mt-1">{errors.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl font-mono font-semibold text-xs uppercase tracking-wider bg-[var(--accent)] text-[var(--accent-fg)] hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Message</span>
                </button>
              </form>
            )
          ) : fbSubmitted ? (
            <div className="p-8 rounded-2xl glass-panel border border-[var(--accent)] text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[var(--accent)]/15 text-[var(--accent)] flex items-center justify-center mx-auto">
                <MessageSquareHeart className="w-6 h-6" />
              </div>
              <h2 className="font-display font-bold text-2xl text-[var(--text-main)]">
                Thank You for Your Feedback!
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-md mx-auto">
                Your {fbData.category.toLowerCase()} has been recorded and shared with{' '}
                {owner.name}.
              </p>
              <button
                onClick={() => {
                  soundManager.playTick();
                  setFbSubmitted(false);
                  setFbData({
                    name: '',
                    contact: '',
                    category: 'Recommendation',
                    rating: 5,
                    message: ''
                  });
                }}
                className="px-4 py-2 rounded-xl glass-card font-mono text-xs text-[var(--accent)]"
              >
                Add Another Note
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleFeedbackSubmit}
              className="p-6 rounded-2xl glass-card space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
                <h2 className="font-display font-bold text-lg text-[var(--text-main)]">
                  Leave Feedback or Recommendation
                </h2>
                <span className="font-mono text-[11px] text-[var(--cyan)]">
                  Public / Owner Review
                </span>
              </div>

              {fbError && (
                <div className="p-3 rounded-xl bg-[var(--threat)]/15 border border-[var(--threat)]/30 text-[var(--threat)] text-xs font-mono">
                  {fbError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-xs text-[var(--text-muted)] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Alex Rivera"
                    value={fbData.name}
                    onChange={e => setFbData({ ...fbData, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-page)]/70 border border-[var(--border-color)] text-sm text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs text-[var(--text-muted)] mb-1.5">
                    Email or Social Handle *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="alex@email.com or linkedin/in/..."
                    value={fbData.contact}
                    onChange={e => setFbData({ ...fbData, contact: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-page)]/70 border border-[var(--border-color)] text-sm text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-xs text-[var(--text-muted)] mb-1.5">
                    Type
                  </label>
                  <select
                    value={fbData.category}
                    onChange={e =>
                      setFbData({
                        ...fbData,
                        category: e.target.value as FeedbackItem['category']
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-page)]/70 border border-[var(--border-color)] text-sm text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)]"
                  >
                    <option value="Recommendation">Recommendation</option>
                    <option value="Feedback">Portfolio Feedback</option>
                    <option value="Endorsement">Skill Endorsement</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-xs text-[var(--text-muted)] mb-1.5">
                    Rating
                  </label>
                  <div className="flex items-center gap-1.5 py-2">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFbData({ ...fbData, rating: star })}
                        className="icon-btn-fluid p-1"
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= fbData.rating
                              ? 'text-[var(--amber)] fill-[var(--amber)]'
                              : 'text-[var(--text-dim)]'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs text-[var(--text-muted)] mb-1.5">
                  Feedback or Recommendation *
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Share your feedback, recommendation, or suggestion for Emrul..."
                  value={fbData.message}
                  onChange={e => setFbData({ ...fbData, message: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-page)]/70 border border-[var(--border-color)] text-sm text-[var(--text-main)] focus:outline-none focus:border-[var(--accent)] leading-relaxed"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl font-mono font-semibold text-xs uppercase tracking-wider bg-[var(--accent)] text-[var(--accent-fg)] hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
              >
                <MessageSquareHeart className="w-4 h-4" />
                <span>Submit Feedback</span>
              </button>
            </form>
          )}
        </div>

        {/* Right Sidebar: Direct Channels & Details */}
        <div className="lg:col-span-5 space-y-4 font-mono text-xs">
          {/* Email Reveal */}
          <div className="p-5 rounded-2xl glass-card">
            <span className="text-[11px] text-[var(--text-muted)] uppercase block mb-2">
              DIRECT EMAIL
            </span>
            <div className="p-3 rounded-xl bg-[var(--bg-page)]/70 border border-[var(--border-color)] flex items-center justify-between gap-2">
              {isEmailRevealed ? (
                <span className="text-[var(--accent)] font-semibold">{owner.emailScrambled}</span>
              ) : (
                <span className="text-[var(--text-dim)]">6emrul•••••••••@gmail.com</span>
              )}
              <button
                type="button"
                onClick={() => {
                  soundManager.playTick();
                  setIsEmailRevealed(!isEmailRevealed);
                }}
                className="px-2.5 py-1 rounded-lg bg-[var(--bg-surface-elevated)] text-[var(--cyan)] border border-[var(--border-color)]"
              >
                {isEmailRevealed ? 'Hide' : 'Reveal'}
              </button>
            </div>
          </div>

          {/* Verified Profiles */}
          <div className="p-5 rounded-2xl glass-card space-y-2">
            <span className="text-[11px] text-[var(--text-muted)] uppercase block">
              SOCIAL PROFILES
            </span>
            {[
              { label: 'LinkedIn', url: owner.linkedinUrl },
              { label: 'GitHub', url: owner.githubUrl },
              { label: 'TryHackMe', url: owner.tryhackmeUrl },
              { label: 'Medium', url: owner.mediumUrl },
              { label: 'YouTube', url: owner.youtubeUrl }
            ].map(p => (
              <a
                key={p.label}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--bg-page)]/60 border border-[var(--border-color)] text-[var(--text-main)] hover:border-[var(--accent)] transition-colors"
              >
                <span>{p.label}</span>
                <ExternalLink className="w-3.5 h-3.5 text-[var(--text-dim)]" />
              </a>
            ))}
          </div>

          {/* PGP Fingerprint */}
          <div className="p-5 rounded-2xl glass-card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] text-[var(--text-muted)] uppercase flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-[var(--amber)]" />
                PGP KEY
              </span>
              <button
                type="button"
                onClick={handleCopyPgp}
                className="text-[var(--cyan)] hover:underline inline-flex items-center gap-1"
              >
                {copiedPgp ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedPgp ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <pre className="p-2.5 rounded-xl bg-[var(--bg-page)]/70 text-[11px] text-[var(--text-main)] overflow-x-auto border border-[var(--border-color)]">
              {owner.pgpFingerprint}
            </pre>
          </div>

          <div className="p-4 rounded-2xl glass-card flex items-center justify-between">
            <span className="text-[var(--text-muted)] flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[var(--cyan)]" />
              <span>Timezone</span>
            </span>
            <span className="text-[var(--text-main)] font-semibold">{owner.timezone}</span>
          </div>
        </div>
      </div>

      {/* Visitor Recommendations & Feedbacks Wall */}
      {visibleFeedbacks.length > 0 && (
        <div className="pt-8 border-t border-[var(--border-color)]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-[var(--cyan)] block mb-1">
                COMMUNITY ENDORSEMENTS
              </span>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-[var(--text-main)]">
                Visitor Feedback &amp; Recommendations
              </h2>
            </div>
            {mode !== 'feedback' && (
              <button
                type="button"
                onClick={() => setMode('feedback')}
                className="font-mono text-xs text-[var(--accent)] hover:underline"
              >
                + Add Yours
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleFeedbacks.map(item => (
              <div
                key={item.id}
                className="p-5 rounded-2xl glass-card flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-[var(--bg-surface-elevated)] font-mono text-[11px] text-[var(--accent)]">
                      {item.category}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: item.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-3.5 h-3.5 text-[var(--amber)] fill-[var(--amber)]"
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--text-main)] leading-relaxed">
                    &ldquo;{item.message}&rdquo;
                  </p>
                </div>

                <div className="pt-2 border-t border-[var(--border-color)] flex items-center justify-between font-mono text-xs">
                  <span className="font-semibold text-[var(--text-main)]">{item.name}</span>
                  <span className="text-[var(--text-dim)]">{item.createdAt}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
