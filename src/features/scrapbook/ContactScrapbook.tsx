import { FormEvent, useState } from 'react';
import { ContactDispatchResponse, InquiryPurpose } from '@shared/types/api';
import { DEVELOPER_PROFILE } from '@/data/about.data';
import { submitContactDispatch } from '@/services/contact.service';

const PURPOSES: InquiryPurpose[] = ['Internship / Role', 'Project Inquiry', 'Say Hello'];

export function ContactScrapbook() {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [purpose, setPurpose] = useState<InquiryPurpose>('Internship / Role');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ContactDispatchResponse | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(DEVELOPER_PROFILE.email);
    } catch {
      // Clipboard fallback
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const res = await submitContactDispatch({
        name,
        email,
        purpose,
        message,
      });
      setReceipt(res);
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to send postcard.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-poster font-bold text-4xl sm:text-[46px] leading-[1.08] text-[#214e41] tracking-tight mb-3">
          Say Hello!
        </h2>
        <p className="text-[#2d433a] text-[15px] sm:text-base font-semibold leading-relaxed">
          {DEVELOPER_PROFILE.connectTagline} Whether you have a project in mind, want to
          collaborate on full-stack or 3D web work, or just want to say hi, drop me a postcard
          below.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <a
          href={DEVELOPER_PROFILE.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="pill-cream rounded-lg px-3.5 py-1.5 text-xs font-extrabold text-[#214e41] flex items-center gap-1.5"
        >
          <span>GitHub @luy-virak</span>
          <span>↗</span>
        </a>
        <a
          href={DEVELOPER_PROFILE.linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="pill-cream rounded-lg px-3.5 py-1.5 text-xs font-extrabold text-[#214e41] flex items-center gap-1.5"
        >
          <span>LinkedIn /virak-luy</span>
          <span>↗</span>
        </a>
        <span className="pill-cream rounded-lg px-3.5 py-1.5 text-xs font-extrabold text-[#214e41] flex items-center gap-1.5 cursor-default">
          <span>📍 Phnom Penh, Cambodia</span>
        </span>
        <button
          type="button"
          onClick={handleCopyEmail}
          className="pill-cream rounded-lg px-3.5 py-1.5 text-xs font-extrabold text-[#214e41] flex items-center gap-1.5 cursor-pointer"
        >
          <span>
            {copied ? `✓ Copied ${DEVELOPER_PROFILE.email}` : `✉ ${DEVELOPER_PROFILE.email}`}
          </span>
        </button>
      </div>

      <hr className="border-0 border-t-2 border-dotted border-[#c9bda6]" />

      <section className="space-y-4">
        <h3 className="font-poster font-bold text-xl sm:text-2xl">
          <span className="tape-label-gold">Send a Postcard</span>
        </h3>

        {receipt ? (
          <div className="bg-[#e3efe5] border-2 border-dashed border-[#214e41]/40 rounded-xl p-5 text-[#214e41] space-y-2">
            <div className="font-poster text-lg font-bold">
              STAMPED &amp; DELIVERED! ✉ ({receipt.receiptId})
            </div>
            <p className="text-sm font-medium text-[#2d433a]">
              Thanks, {receipt.sender}! Your postcard under <strong>{receipt.purpose}</strong> has
              been delivered in Virak&apos;s World. I&apos;ll read it and get back to you soon!
            </p>
            <button
              type="button"
              onClick={() => setReceipt(null)}
              className="pill-cream rounded-lg px-3.5 py-1.5 text-xs font-extrabold text-[#214e41] mt-2 cursor-pointer"
            >
              Send another postcard
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {PURPOSES.map((item) => {
                const selected = purpose === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setPurpose(item)}
                    className={`rounded-lg px-3 py-1 text-xs font-extrabold cursor-pointer ${
                      selected ? 'pill-apricot text-[#214e41]' : 'pill-cream text-[#2d433a]'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            {errorMessage && <p className="text-xs font-bold text-[#b84b36]">{errorMessage}</p>}

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#6c6356] mb-1.5">
                  Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full bg-[#faf4e8] border border-[#214e41]/20 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-[#214e41] outline-none focus:border-[#214e41]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#6c6356] mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full bg-[#faf4e8] border border-[#214e41]/20 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-[#214e41] outline-none focus:border-[#214e41]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#6c6356] mb-1.5">
                Message
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your note here..."
                className="w-full bg-[#faf4e8] border border-[#214e41]/20 rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-[#214e41] outline-none focus:border-[#214e41] resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="pill-apricot rounded-xl px-5 py-2.5 text-xs sm:text-sm font-extrabold text-[#214e41] cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? 'Stamping...' : 'Send Postcard >'}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
