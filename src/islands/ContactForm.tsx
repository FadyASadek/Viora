import { useState, type SyntheticEvent } from 'react';
import { Mail } from 'lucide-react';
import { buildMailtoUrl } from '@/lib/whatsapp';

interface Props {
  contactEmail: string;
}

export default function ContactForm({ contactEmail }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sentNotice, setSentNotice] = useState(false);

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (name.trim().length < 2 || !email.includes('@') || message.trim().length < 5) {
      setError('Please enter your name, a valid email address, and a short message.');
      return;
    }
    setError(null);
    const body = `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`;
    const url = buildMailtoUrl(contactEmail, `Viora Contact Inquiry from ${name.trim()}`, body);
    setSentNotice(true);
    window.location.href = url;
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="card-viora p-6 sm:p-8 space-y-4">
      <h2 className="font-heading text-2xl font-bold text-ink">Send us a message</h2>
      <p className="m-0 text-sm text-muted">
        In this static demo, submitting opens your email app pre-filled with your message.
      </p>

      <div>
        <label htmlFor="contact-name" className="mb-1.5 block text-sm font-bold text-ink">
          Your name *
        </label>
        <input
          id="contact-name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="input-viora"
          placeholder="Your name"
        />
      </div>

      <div>
        <label htmlFor="contact-email" className="mb-1.5 block text-sm font-bold text-ink">
          Email address *
        </label>
        <input
          id="contact-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="input-viora"
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label htmlFor="contact-message" className="mb-1.5 block text-sm font-bold text-ink">
          Message *
        </label>
        <textarea
          id="contact-message"
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="input-viora min-h-[110px]"
          placeholder="Tell us your hotel, travel dates, and which excursions you are interested in."
        />
      </div>

      {error && <p className="m-0 text-xs font-semibold text-red-700">{error}</p>}
      {sentNotice && (
        <p role="status" className="m-0 rounded-[12px] bg-sky/35 px-3.5 py-2.5 text-xs font-semibold text-ink">
          Your email client should open now. You can also message us directly on WhatsApp.
        </p>
      )}

      <button type="submit" className="btn-primary w-full sm:w-auto">
        <Mail size={17} strokeWidth={1.75} aria-hidden="true" />
        Open email draft
      </button>
    </form>
  );
}
