import { useState, type ComponentType, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import {
  CONTACT_CHANNELS,
  CONTACT_SCRIPT_URL,
  type ContactChannel,
} from '../data/portfolioData';
import {
  REVEAL_ANIMATE,
  REVEAL_INITIAL,
  REVEAL_VIEWPORT,
  revealTransition,
} from '../lib/motion';
import { GithubIcon, LinkedinIcon } from './BrandIcons';

const CHANNEL_ICONS: Record<ContactChannel['icon'], ComponentType<{ className?: string }>> = {
  github: GithubIcon,
  linkedin: LinkedinIcon,
  whatsapp: MessageCircle,
  phone: Phone,
  mail: Mail,
};

const CHANNEL_ACCENTS: Record<ContactChannel['accent'], string> = {
  slate: 'bg-slate-700/40 text-slate-200 border-slate-600/30',
  blue: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
  emerald: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
  zinc: 'bg-zinc-700/40 text-zinc-200 border-zinc-600/30',
  pink: 'bg-pink-500/15 text-pink-400 border-pink-500/20',
};

const SUCCESS_MESSAGE =
  "Thank you for reaching out! Your message has been received. I'll get back to you as soon as possible.";

export function ContactSection() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === 'submitting') return;

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedSubject || !trimmedMessage) {
      setStatus('error');
      setErrorMessage('Please fill in all required fields before sending.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setStatus('error');
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    // Honeypot check
    if (honeypot.trim() !== '') {
      setStatus('success');
      return;
    }

    if (!CONTACT_SCRIPT_URL) {
      setStatus('error');
      setErrorMessage(
        'Contact backend URL is not configured yet. Deploy Google Apps Script and set CONTACT_SCRIPT_URL.',
      );
      return;
    }

    setStatus('submitting');
    setErrorMessage('');

    try {
      const response = await fetch(CONTACT_SCRIPT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({
          fullName: trimmedName,
          email: trimmedEmail,
          subject: trimmedSubject,
          message: trimmedMessage,
          website: honeypot,
        }),
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const result = (await response.json()) as { ok?: boolean; error?: string };
      if (!result.ok) {
        throw new Error(result.error || 'Unable to submit your enquiry. Please try again.');
      }

      setStatus('success');
      setFullName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setStatus('error');
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Network error while sending your message. Please try again.',
      );
    }
  };

  return (
    <section id="contact" className="relative z-10 px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Heading */}
        <motion.div
          initial={REVEAL_INITIAL}
          whileInView={REVEAL_ANIMATE}
          viewport={REVEAL_VIEWPORT}
          transition={revealTransition(0)}
          className="text-center"
        >
          <h2 className="font-display bg-gradient-to-r from-purple-400 via-indigo-400 to-cyan-400 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
            Let&apos;s Connect
          </h2>
        </motion.div>

        {/* Two-column layout */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Get In Touch */}
          <motion.div
            initial={REVEAL_INITIAL}
            whileInView={REVEAL_ANIMATE}
            viewport={REVEAL_VIEWPORT}
            transition={revealTransition(0)}
            className="lg:col-span-6"
          >
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-pink-500/25 bg-pink-500/15 text-pink-400">
                <MessageCircle className="h-4 w-4" />
              </span>
              <h3 className="font-display text-xl font-bold text-white">Get In Touch</h3>
            </div>

            <div className="flex flex-col gap-3.5">
              {CONTACT_CHANNELS.map((channel) => {
                const Icon = CHANNEL_ICONS[channel.icon];
                const isExternal = channel.href.startsWith('http');
                return (
                  <a
                    key={channel.title}
                    href={channel.href}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    className="glass-card flex items-center gap-4 rounded-xl px-5 py-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/20"
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${CHANNEL_ACCENTS[channel.accent]}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">{channel.title}</p>
                      <p className="text-xs text-slate-400">{channel.subtitle}</p>
                    </div>
                  </a>
                );
              })}
            </div>
          </motion.div>

          {/* Right Column: Send Message Form */}
          <motion.div
            initial={REVEAL_INITIAL}
            whileInView={REVEAL_ANIMATE}
            viewport={REVEAL_VIEWPORT}
            transition={revealTransition(1)}
            className="lg:col-span-6"
          >
            <div className="glass-card rounded-2xl p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-500/25 bg-cyan-500/15 text-cyan-400">
                  <Send className="h-4 w-4" />
                </span>
                <h3 className="font-display text-xl font-bold text-white">Send Message</h3>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                {/* Honeypot field for spam bots */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="contact-website">Website</label>
                  <input
                    id="contact-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="contact-name" className="mb-1.5 block text-xs font-medium text-slate-300">
                    Full Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    disabled={status === 'submitting'}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-2xl border border-white/[0.09] bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-slate-400 transition-all duration-200 hover:border-white/20 focus:border-cyan-400/70 focus:bg-white/[0.07] focus:shadow-[0_0_0_3px_rgba(34,211,238,0.12)] focus:outline-none disabled:opacity-60"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="mb-1.5 block text-xs font-medium text-slate-300">
                    Email Address <span className="text-rose-400">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    disabled={status === 'submitting'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-2xl border border-white/[0.09] bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-slate-400 transition-all duration-200 hover:border-white/20 focus:border-cyan-400/70 focus:bg-white/[0.07] focus:shadow-[0_0_0_3px_rgba(34,211,238,0.12)] focus:outline-none disabled:opacity-60"
                  />
                </div>

                <div>
                  <label htmlFor="contact-subject" className="mb-1.5 block text-xs font-medium text-slate-300">
                    Subject <span className="text-rose-400">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    disabled={status === 'submitting'}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Project Collaboration, Career Opportunity or General Inquiry"
                    className="w-full rounded-2xl border border-white/[0.09] bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-slate-400 transition-all duration-200 hover:border-white/20 focus:border-cyan-400/70 focus:bg-white/[0.07] focus:shadow-[0_0_0_3px_rgba(34,211,238,0.12)] focus:outline-none disabled:opacity-60"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="mb-1.5 block text-xs font-medium text-slate-300">
                    Message <span className="text-rose-400">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    disabled={status === 'submitting'}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your message here..."
                    className="w-full resize-none rounded-2xl border border-white/[0.09] bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-slate-400 transition-all duration-200 hover:border-white/20 focus:border-cyan-400/70 focus:bg-white/[0.07] focus:shadow-[0_0_0_3px_rgba(34,211,238,0.12)] focus:outline-none disabled:opacity-60"
                  />
                </div>

                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-500 to-pink-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-pink-500/30 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
                >
                  {status === 'submitting' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>

                {status === 'success' && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-start gap-2.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-300"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{SUCCESS_MESSAGE}</span>
                  </motion.div>
                )}

                {status === 'error' && errorMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-300"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </motion.div>
                )}
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
