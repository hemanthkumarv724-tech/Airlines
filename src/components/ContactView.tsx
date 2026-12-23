import React, { useState } from 'react';
import { Mail, Phone, Send, CheckCircle2, AlertCircle, Building } from 'lucide-react';
import { storage } from '../services/storage';

export const ContactView: React.FC = () => {
  const companyProfile = storage.getCompanyProfile();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Booking Assistance');
  const [bookingRef, setBookingRef] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setTicketId(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, subject, bookingRef, message }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || 'Could not submit your inquiry.');
      } else {
        setTicketId(data.ticketId);
        setName('');
        setEmail('');
        setPhone('');
        setBookingRef('');
        setMessage('');
      }
    } catch {
      setError('Unable to reach the support endpoint right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    'w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-[#0B1F3A] dark:text-white focus:outline-none focus:border-[#0284C7]';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-[#0B1F3A] text-white rounded-2xl p-6 sm:p-8 shadow-lg">
        <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">Customer Support</p>
        <h2 className="text-2xl sm:text-3xl font-bold mt-1">Contact SkyWings Global</h2>
        <p className="text-xs sm:text-sm text-sky-100/80 mt-1 max-w-2xl">
          Send a message about bookings, refunds, baggage, or general feedback. Submissions are recorded in the support inbox
          inside the Admin Dashboard.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-4">
          <div className="sw-card rounded-2xl p-5 space-y-3 text-xs">
            <h3 className="font-bold text-sm text-[#0B1F3A] dark:text-white flex items-center gap-2">
              <Building className="w-4 h-4 text-[#0284C7]" />
              <span>Company Details</span>
            </h3>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">Organization</span>
              <span className="font-bold text-[#0B1F3A] dark:text-white">{companyProfile.company_name}</span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">Founder &amp; CEO</span>
              <span className="font-bold text-[#0B1F3A] dark:text-white">{companyProfile.founder_name}</span>
            </div>
            <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300">
              <Mail className="w-4 h-4 text-[#0284C7]" />
              <span>support@skywingsglobal.example</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <Phone className="w-4 h-4 text-[#0284C7]" />
              <span>1800-SKYWINGS (Demo line)</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-8 sw-card rounded-2xl p-6 space-y-4">
          {ticketId && (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <strong>Message received.</strong> Reference ID: <span className="font-mono font-bold">{ticketId}</span>.
              </div>
            </div>
          )}

          {error && (
            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Full Name *</label>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Email *</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Phone</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Booking Reference (optional)
              </label>
              <input
                type="text"
                value={bookingRef}
                onChange={(e) => setBookingRef(e.target.value.toUpperCase())}
                placeholder="e.g. SW-TIR1234A"
                className={`${inputCls} font-mono`}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Topic</label>
            <select value={subject} onChange={(e) => setSubject(e.target.value)} className={inputCls}>
              <option value="Booking Assistance">Booking Assistance</option>
              <option value="Cancellation & Refund">Cancellation &amp; Refund</option>
              <option value="Baggage & Check-in">Baggage &amp; Check-in</option>
              <option value="Payment Inquiry">Payment Inquiry</option>
              <option value="General Feedback">General Feedback</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">Message *</label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can we help?"
              className={inputCls}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? 'Sending...' : 'Send Message'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
