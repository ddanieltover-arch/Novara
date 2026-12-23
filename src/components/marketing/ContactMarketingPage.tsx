/**
 * Novara Financial — Contact & Support Page
 */

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, CheckCircle2, AlertCircle } from 'lucide-react';
import { useMarketingTranslation } from '../../i18n/marketingTranslations.ts';

interface ContactMarketingPageProps {
  onOpenPortalSupport: () => void;
}

export const ContactMarketingPage: React.FC<ContactMarketingPageProps> = ({
  onOpenPortalSupport,
}) => {
  const { mt } = useMarketingTranslation();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState(mt.contact.topics[0]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (name.trim().length < 2 || !emailOk || message.trim().length < 10) {
      setError(mt.contact.validationError);
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setMessage('');
    setError(null);
    setSubmitted(false);
  };

  return (
    <div>
      {/* Header */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-emerald-900 tracking-wide mb-3">
              {mt.contact.kicker}
            </p>
            <h1
              className="font-display font-medium text-slate-950 tracking-tight leading-[1.1] text-balance"
              style={{ fontSize: 'clamp(2.15rem, 3.6vw, 3.25rem)' }}
            >
              {mt.contact.title}
            </h1>
            <p className="mt-5 text-base text-slate-600 leading-relaxed">
              {mt.contact.body}
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-20 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left: Channels */}
        <div className="lg:col-span-5 space-y-8">
          <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
            {mt.contact.channels.map((ch) => (
              <div key={ch.label} className="py-5">
                <p className="text-xs font-semibold text-slate-500">{ch.label}</p>
                <p className="text-base font-semibold text-slate-950 mt-1">{ch.value}</p>
                <p className="text-xs text-slate-500 mt-0.5">{ch.detail}</p>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenPortalSupport}
            className="text-sm font-semibold text-emerald-900 hover:text-emerald-950 underline underline-offset-4 decoration-emerald-700/40 hover:decoration-emerald-900 cursor-pointer"
          >
            {mt.contact.openPortalSupport} →
          </button>
        </div>

        {/* Right: Inquiry Form */}
        <div className="lg:col-span-7">
          <div className="bg-white border border-slate-200/90 rounded-2xl p-8">
            <h2 className="font-display text-2xl font-medium text-slate-950 tracking-tight mb-6">
              {mt.contact.formTitle}
            </h2>

            {submitted ? (
              <div className="space-y-5 py-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-800 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-base font-semibold text-slate-950">{mt.contact.successTitle}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed mt-1">{mt.contact.successBody}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <button
                    type="button"
                    onClick={onOpenPortalSupport}
                    className="px-5 py-2.5 bg-emerald-900 hover:bg-emerald-950 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    {mt.contact.openPortalSupport}
                  </button>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="text-sm font-semibold text-slate-700 hover:text-slate-950 cursor-pointer"
                  >
                    {mt.contact.sendAnother}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {error && (
                  <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-800 flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {mt.contact.nameLabel}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={mt.contact.namePlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800 focus:bg-white transition-colors"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {mt.contact.emailLabel}
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={mt.contact.emailPlaceholder}
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800 focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-topic" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {mt.contact.topicLabel}
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800 focus:bg-white transition-colors"
                  >
                    {mt.contact.topics.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {mt.contact.messageLabel}
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={mt.contact.messagePlaceholder}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 resize-none focus:outline-hidden focus:ring-2 focus:ring-emerald-800/30 focus:border-emerald-800 focus:bg-white transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 bg-emerald-900 hover:bg-emerald-950 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  {mt.contact.submitBtn}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="max-w-4xl mx-auto px-5 sm:px-8 pb-24">
        <h2 className="font-display text-2xl sm:text-3xl font-medium text-slate-950 tracking-tight mb-8">
          {mt.contact.faqTitle}
        </h2>
        <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
          {mt.contact.faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q} className="py-5">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 text-left text-sm sm:text-base font-semibold text-slate-950 hover:text-emerald-900 transition-colors cursor-pointer"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed max-w-2xl">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
