import { FormEvent, useState } from 'react';
import { Check, Copy, ExternalLink, Send } from 'lucide-react';
import { ContactDispatchResponse, InquiryPurpose } from '@shared/types/api';
import { DEVELOPER_PROFILE } from '@/data/about.data';
import { submitContactDispatch } from '@/services/contact.service';
import { VintagePaperModal } from '@/components/ui/VintagePaperModal';

interface ContactModalProps {
  onClose: () => void;
}

const PURPOSES: InquiryPurpose[] = ['Internship / Role', 'Project Inquiry', 'Say Hello'];

export function ContactModal({ onClose }: ContactModalProps) {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [purpose, setPurpose] = useState<InquiryPurpose>('Internship / Role');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedReceipt, setSubmittedReceipt] = useState<ContactDispatchResponse | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(DEVELOPER_PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const receipt = await submitContactDispatch({
        name,
        email,
        purpose,
        message,
      });
      setSubmittedReceipt(receipt);
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <VintagePaperModal
      title="CONTACT"
      ariaLabel="Contact Poster"
      onClose={onClose}
      footerActionLabel="Back to World ›"
      onFooterAction={onClose}
      maxWidthClass="max-w-[590px]"
    >
      <div className="space-y-5">
        <div className="text-center space-y-2">
          <p className="font-poster font-bold text-base sm:text-lg uppercase tracking-[0.02em] text-[#381f10]">
            LET&apos;S WORK &amp; GROW TOGETHER
          </p>
          <p className="font-poster font-medium text-[15px] leading-relaxed text-[#3b2212] max-w-[440px] mx-auto">
            {DEVELOPER_PROFILE.connectTagline}
          </p>
        </div>

        {/* Direct Links */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyEmail}
            className="vintage-paper-btn px-3.5 py-1.5 font-poster font-semibold text-xs sm:text-sm inline-flex items-center gap-1.5 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                <span>Copied: {DEVELOPER_PROFILE.email}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>{DEVELOPER_PROFILE.email}</span>
              </>
            )}
          </button>

          <a
            href={DEVELOPER_PROFILE.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="vintage-paper-btn px-3.5 py-1.5 font-poster font-semibold text-xs sm:text-sm inline-flex items-center gap-1.5"
          >
            <span>{DEVELOPER_PROFILE.githubLabel}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <a
            href={DEVELOPER_PROFILE.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="vintage-paper-btn px-3.5 py-1.5 font-poster font-semibold text-xs sm:text-sm inline-flex items-center gap-1.5"
          >
            <span>{DEVELOPER_PROFILE.linkedinLabel}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <a
            href={`mailto:${DEVELOPER_PROFILE.email}?subject=Resume%20Request`}
            className="vintage-paper-btn px-3.5 py-1.5 font-poster font-semibold text-xs sm:text-sm inline-flex items-center gap-1.5"
          >
            <span>Resume / CV</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Message Form wired to Full-Stack Edge API (`/api/contact`) */}
        <div className="pt-4 border-t-2 border-dashed border-[#381f10]/30">
          {submittedReceipt ? (
            <div className="p-4 rounded-xl bg-[#f2dfc0] border-2 border-[#381f10] shadow-[0_3px_0_#381f10] text-center space-y-2">
              <p className="font-poster font-bold text-base text-[#381f10]">
                Thank you, {submittedReceipt.sender}! ({submittedReceipt.receiptId})
              </p>
              <p className="font-poster text-sm text-[#3b2212]">
                Your message under <strong>{submittedReceipt.purpose}</strong> has been received.
              </p>
              <button
                type="button"
                onClick={() => setSubmittedReceipt(null)}
                className="vintage-paper-btn px-4 py-1.5 font-poster font-semibold text-xs cursor-pointer"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-center gap-2">
                {PURPOSES.map((item) => {
                  const selected = purpose === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setPurpose(item)}
                      className={`px-3 py-1 font-poster font-semibold text-xs cursor-pointer ${
                        selected ? 'vintage-paper-btn-dark' : 'vintage-paper-btn'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>

              {errorMessage && (
                <p className="text-center font-poster font-semibold text-xs text-[#93000a]">
                  {errorMessage}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor="sender-name"
                    className="block font-poster font-bold text-xs uppercase tracking-wide text-[#381f10]"
                  >
                    Your Name
                  </label>
                  <input
                    id="sender-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#f3e1c3] border-2 border-[#381f10] focus:outline-none focus:bg-[#f9ecd6] font-poster text-sm text-[#381f10] placeholder:text-[#785338]"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="sender-email"
                    className="block font-poster font-bold text-xs uppercase tracking-wide text-[#381f10]"
                  >
                    Your Email
                  </label>
                  <input
                    id="sender-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2 rounded-xl bg-[#f3e1c3] border-2 border-[#381f10] focus:outline-none focus:bg-[#f9ecd6] font-poster text-sm text-[#381f10] placeholder:text-[#785338]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="dispatch-message"
                  className="block font-poster font-bold text-xs uppercase tracking-wide text-[#381f10]"
                >
                  Message
                </label>
                <textarea
                  id="dispatch-message"
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message here..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#f3e1c3] border-2 border-[#381f10] focus:outline-none focus:bg-[#f9ecd6] font-poster text-sm text-[#381f10] placeholder:text-[#785338] resize-none"
                />
              </div>

              <div className="flex justify-center pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="vintage-paper-btn-dark px-6 py-2 font-poster font-semibold text-sm inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'Sending...' : 'Send Message ›'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </VintagePaperModal>
  );
}
