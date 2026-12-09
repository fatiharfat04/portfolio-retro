import { useState } from 'react';
import { ArrowUpRight, CheckCircle2, Mail, Send, AlertCircle } from 'lucide-react';
import type { PersonalInfo, SocialLink } from '../types/portfolio';

interface ContactProps {
  personal: PersonalInfo;
  socials: SocialLink[];
}

export function Contact({ personal, socials }: ContactProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
    deliveryMode?: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (name.trim().length < 2) {
      setFeedback({ type: 'error', text: 'Please enter your name (at least 2 characters).' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFeedback({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }
    if (subject.trim().length < 2) {
      setFeedback({ type: 'error', text: 'Please include a short subject.' });
      return;
    }
    if (message.trim().length < 10) {
      setFeedback({ type: 'error', text: 'Message must be at least 10 characters.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.error || 'Could not submit your message.' });
      } else {
        setFeedback({
          type: 'success',
          text: data.message || 'Message recorded in the portfolio server inbox.',
          deliveryMode: data.deliveryMode,
        });
        setName('');
        setEmail('');
        setSubject('');
        setMessage('');
      }
    } catch {
      setFeedback({
        type: 'error',
        text: 'Network error reaching the server. You can reach out directly via email below.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const mailtoHref = `mailto:${encodeURIComponent(personal.email)}?subject=${encodeURIComponent(
    subject || 'Portfolio Inquiry'
  )}`;

  return (
    <section id="contact" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Direct Channels */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="font-mono text-xs text-[#D6B77B] mb-2">06. Establish Connection</p>
              <h2
                className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F0EBDD]"
                style={{ textWrap: 'balance' }}
              >
                Have an interesting idea? Let&apos;s connect.
              </h2>
            </div>

            <p className="text-base text-[#F0EBDD]/80 leading-relaxed">
              Open to software engineering internships, collaborative developer tooling, and thoughtfully engineered web projects.
            </p>

            {/* Primary Email Channel */}
            <div className="border border-[#89948C]/30 bg-[#192723] p-5 space-y-2">
              <p className="font-mono text-xs text-[#89948C]">DIRECT EMAIL</p>
              <a
                href={`mailto:${personal.email}`}
                className="inline-flex items-center gap-2 font-mono text-sm text-[#A4D65E] hover:underline underline-offset-4 break-all"
              >
                <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{personal.email}</span>
              </a>
            </div>

            {/* Social Directory */}
            <div className="border border-[#89948C]/30 bg-[#192723] divide-y divide-[#89948C]/20">
              <div className="px-5 py-3 bg-[#101B19] font-mono text-xs text-[#D7E6C4]">
                NETWORK CHANNELS
              </div>
              {socials.map((soc) => (
                <a
                  key={soc.id}
                  href={soc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#244C3B]/30 transition-colors"
                >
                  <div>
                    <span className="font-mono text-xs text-[#89948C] block">
                      {soc.platform}
                    </span>
                    <span className="text-sm text-[#F0EBDD]">{soc.handle}</span>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#A4D65E] shrink-0" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {/* Right Column: Validated Contact Form */}
          <div className="lg:col-span-7 border border-[#89948C]/30 bg-[#192723]">
            <div className="flex items-center justify-between border-b border-[#89948C]/20 bg-[#101B19] px-5 py-3 font-mono text-xs">
              <span className="text-[#F0EBDD]">MESSAGE_TRANSMISSION</span>
              <span className="text-[#89948C]">PORTFOLIO INBOX</span>
            </div>

            <form onSubmit={handleSubmit} noValidate className="p-6 sm:p-8 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="block font-mono text-xs text-[#D7E6C4]">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jordan Taylor"
                    className="w-full border border-[#89948C]/35 bg-[#101B19] px-3.5 py-2.5 text-sm text-[#F0EBDD] placeholder-[#89948C]/70 focus:border-[#A4D65E] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="block font-mono text-xs text-[#D7E6C4]">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jordan@example.com"
                    className="w-full border border-[#89948C]/35 bg-[#101B19] px-3.5 py-2.5 text-sm text-[#F0EBDD] placeholder-[#89948C]/70 focus:border-[#A4D65E] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-subject" className="block font-mono text-xs text-[#D7E6C4]">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Internship inquiry or project collaboration"
                  className="w-full border border-[#89948C]/35 bg-[#101B19] px-3.5 py-2.5 text-sm text-[#F0EBDD] placeholder-[#89948C]/70 focus:border-[#A4D65E] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="block font-mono text-xs text-[#D7E6C4]">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share context, timeline, or links..."
                  className="w-full border border-[#89948C]/35 bg-[#101B19] px-3.5 py-2.5 text-sm text-[#F0EBDD] placeholder-[#89948C]/70 focus:border-[#A4D65E] focus:outline-none resize-y"
                />
              </div>

              {feedback && (
                <div
                  role="status"
                  className={`border p-3.5 text-xs font-mono flex items-start gap-2.5 ${
                    feedback.type === 'success'
                      ? 'border-[#A4D65E]/60 bg-[#244C3B]/40 text-[#D7E6C4]'
                      : 'border-[#D6B77B]/60 bg-[#101B19] text-[#D6B77B]'
                  }`}
                >
                  {feedback.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-[#A4D65E] shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-[#D6B77B] shrink-0 mt-0.5" />
                  )}
                  <span>{feedback.text}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 bg-[#A4D65E] px-5 py-3 font-mono text-xs font-semibold text-[#101B19] hover:bg-[#D7E6C4] disabled:opacity-60 transition-colors whitespace-nowrap"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                </button>

                <a
                  href={mailtoHref}
                  className="font-mono text-xs text-[#89948C] hover:text-[#F0EBDD] underline underline-offset-4"
                >
                  Open in default mail app
                </a>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
