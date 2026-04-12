'use client';

import React, { useState } from 'react';
import toast from 'react-hot-toast';

export default function ContactForm() {
  const MAX_CHARS = 500;
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateEmail(formData.email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (!agreedToTerms) {
      toast.error("Please agree to the Terms and Conditions.");
      return;
    }

    setStatus('loading');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setStatus('success');
        setFormData({ name: '', email: '', message: '' });
        setAgreedToTerms(false);
        toast.success("Message sent successfully! We'll be in touch soon.");
      } else {
        setStatus('error');
        toast.error("Failed to send message. Please try again.");
      }
    } catch (error) {
      setStatus('error');
      toast.error("Failed to send message. Please try again.");
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
    if (status === 'success' || status === 'error') setStatus('idle');
  };

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear the form?')) {
      setFormData({ name: '', email: '', message: '' });
      setAgreedToTerms(false);
      setStatus('idle');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-slate-900/80 p-8 rounded-2xl shadow-xl border border-slate-800 backdrop-blur-md">
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-2">Name</label>
          <input
            type="text"
            id="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none transition-all"
            placeholder="John Doe"
          />
        </div>
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-2">Email</label>
          <input
            type="email"
            id="email"
            value={formData.email}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none transition-all"
            placeholder="john@company.com"
          />
        </div>
      </div>
      <div className="mb-6">
        <label htmlFor="message" className="block text-sm font-medium text-slate-300 mb-2">Message</label>
        <textarea
          id="message"
          rows={4}
          value={formData.message}
          onChange={handleChange}
          required
          maxLength={MAX_CHARS}
          className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:outline-none transition-all resize-none"
          placeholder="How can we help you?"
        ></textarea>
        <div className={`text-right text-xs mt-2 ${formData.message.length >= MAX_CHARS * 0.9 ? 'text-red-400 font-medium' : 'text-slate-500'}`}>
          {formData.message.length} / {MAX_CHARS} characters
        </div>
      </div>
      <div className="mb-8 flex items-center">
        <input
          id="terms"
          type="checkbox"
          checked={agreedToTerms}
          onChange={(e) => setAgreedToTerms(e.target.checked)}
          className="w-5 h-5 text-blue-600 bg-slate-950 border-slate-700 rounded focus:ring-blue-500 focus:ring-offset-slate-900"
        />
        <label htmlFor="terms" className="ml-3 text-sm text-slate-400">
          I agree to the <button type="button" onClick={() => setShowTermsModal(true)} className="text-blue-400 hover:text-blue-300 hover:underline transition-colors">Terms and Conditions</button> and <button type="button" onClick={() => setShowPrivacyModal(true)} className="text-blue-400 hover:text-blue-300 hover:underline transition-colors">Privacy Policy</button>
        </label>
      </div>
      <div className="flex gap-4">
        <button
          type="button"
          onClick={handleClear}
          className="px-6 py-3 bg-slate-800 text-slate-300 font-semibold rounded-xl hover:bg-slate-700 transition-all border border-slate-700"
        >
          Clear
        </button>
        <button
          type="submit"
          disabled={status === 'loading' || status === 'success'}
          className={`flex-1 py-3 font-bold rounded-xl transition-all flex items-center justify-center gap-2 text-white shadow-lg ${
            status === 'success' ? 'bg-green-600 hover:bg-green-500 shadow-green-500/20' : 'bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed'
          }`}
        >
          {status === 'loading' ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Sending...</span>
            </>
          ) : status === 'success' ? (
            <>
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
              <span>Sent!</span>
            </>
          ) : (
            'Send Message'
          )}
        </button>
      </div>

      {showTermsModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[80vh] flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-900">Terms and Conditions</h3>
              <button>
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            <div className="p-6 overflow-y-auto text-slate-600 space-y-4 text-sm leading-relaxed">
              <p><strong>1. Introduction</strong><br/>Welcome to AI Automation Solutions. By using our services, you agree to these terms.</p>
              <p><strong>2. Services</strong><br/>We provide AI-powered automation tools for SMEs. Services are provided "as is" without warranties of any kind.</p>
              <p><strong>3. User Obligations</strong><br/>You agree to use our services only for lawful purposes and in a way that does not infringe the rights of, restrict or inhibit anyone else's use and enjoyment of the website.</p>
              <p><strong>4. Privacy</strong><br/>Your data is processed in accordance with our Privacy Policy. We value your privacy and protect your personal information.</p>
              <p><strong>5. Liability</strong><br/>We are not liable for any indirect, special, incidental, or consequential damages arising from the use of our tools.</p>
              <p><strong>6. Changes to Terms</strong><br/>We reserve the right to modify these terms at any time. Your continued use of the service constitutes agreement to the new terms.</p>
            </div>
            <div className="p-6 border-t border-slate-100 flex justify-end bg-slate-50 rounded-b-xl">
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showPrivacyModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[80vh] flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-xl font-bold text-slate-900">Privacy Policy</h3>
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            <div className="p-6 overflow-y-auto text-slate-600 space-y-4 text-sm leading-relaxed">
              <p><strong>1. Data Collection</strong><br/>We collect information you provide directly to us, such as your name, email address, and message content.</p>
              <p><strong>2. Use of Information</strong><br/>We use the information we collect to provide, maintain, and improve our services, and to communicate with you.</p>
              <p><strong>3. Data Sharing</strong><br/>We do not share your personal information with third parties except as described in this policy or with your consent.</p>
              <p><strong>4. Security</strong><br/>We take reasonable measures to help protect information about you from loss, theft, misuse and unauthorized access.</p>
              <p><strong>5. Contact Us</strong><br/>If you have any questions about this Privacy Policy, please contact us.</p>
            </div>
            <div className="p-6 border-t border-slate-100 flex justify-end bg-slate-50 rounded-b-xl">
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}