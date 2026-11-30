import React, { useRef, useState } from "react";
import { toast } from "react-toastify";
import { ArrowUpRight, Check, Copy, Mail, MapPin, Phone } from "lucide-react";
import { FaEnvelope, FaWhatsapp } from "react-icons/fa";
import { SiGmail } from "react-icons/si";
import ContactData from "../data/contact";
import { ScrollReveal } from "./motion/MotionPrimitives";

const Contact = () => {
  const formRef = useRef();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionFallback, setSubmissionFallback] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(ContactData.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      toast.info(`Email: ${ContactData.email}`);
    }
  };

  // Preserved multi-gateway submission pipeline:
  // 1. Web3Forms -> 2. FormSubmit AJAX -> 3. 1-Click Gmail Web / WhatsApp / Mailto fallback
  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData(formRef.current);
    const name = formData.get("user_name");
    const email = formData.get("user_email");
    const subject = formData.get("subject") || "Portfolio Inquiry";
    const message = formData.get("message");

    setIsSubmitting(true);
    setSubmissionFallback(null);
    const toastId = toast.loading("Sending message to Sanjay...");

    let sent = false;

    if (ContactData.web3formsKey) {
      try {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            access_key: ContactData.web3formsKey,
            name,
            email,
            subject: `[Portfolio] ${subject} - from ${name}`,
            message,
          }),
        });
        const data = await res.json();
        if (data.success) {
          sent = true;
        }
      } catch (err) {
        console.warn("Web3Forms attempt error:", err);
      }
    }

    if (!sent) {
      try {
        const res = await fetch(`https://formsubmit.co/ajax/${ContactData.email}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            name,
            email,
            subject,
            _subject: `[Portfolio] ${subject} - from ${name}`,
            message,
            _captcha: "false",
            _template: "table",
          }),
        });

        if (res.ok) {
          const rawText = await res.text();
          if (rawText.includes('"success":"true"') || rawText.includes('"message":')) {
            sent = true;
          }
        }
      } catch (err) {
        console.warn("FormSubmit attempt error:", err);
      }
    }

    setIsSubmitting(false);

    if (sent) {
      toast.update(toastId, {
        render: "Message delivered successfully to Sanjay!",
        type: "success",
        isLoading: false,
        autoClose: 5000,
      });
      e.target.reset();
      setSubmissionFallback(null);
    } else {
      toast.update(toastId, {
        render: "Server gateway busy. Choose your instant 1-click option below!",
        type: "info",
        isLoading: false,
        autoClose: 6000,
      });

      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
        ContactData.email
      )}&su=${encodeURIComponent(`[Portfolio] ${subject} - from ${name}`)}&body=${encodeURIComponent(
        `Hi Sanjay,\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`
      )}`;

      const whatsappText = encodeURIComponent(
        `Hi Sanjay,\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`
      );
      const whatsappUrl = `https://wa.me/918072286139?text=${whatsappText}`;

      const mailtoUrl = `mailto:${ContactData.email}?subject=${encodeURIComponent(
        `[Portfolio] ${subject} - from ${name}`
      )}&body=${encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`
      )}`;

      setSubmissionFallback({
        name,
        gmailUrl,
        whatsappUrl,
        mailtoUrl,
      });
    }
  };

  return (
    <section id="contact" className="section-pad bg-transparent text-ink">
      <div className="wrap">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Editorial Opening & Direct Channels */}
          <ScrollReveal className="lg:col-span-5 text-left flex flex-col">
            <span className="font-mono text-xs uppercase tracking-widest text-ink-soft mb-4">
              Initiate Contact
            </span>
            <h2 className="font-display text-5xl sm:text-6xl md:text-7xl font-bold tracking-[-0.04em] leading-[0.95] text-ink mb-6">
              Let&apos;s talk.
            </h2>
            <p className="text-base sm:text-lg text-ink-soft leading-relaxed max-w-md">
              Whether it&apos;s an AI engineering role, computer vision pipeline, research collaboration, or freelance build, my inbox is open.
            </p>

            {/* Social Links */}
            <div className="flex flex-wrap gap-x-6 gap-y-2 mt-7">
              {ContactData.links.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.name}
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 py-2 text-sm font-medium text-ink hover:underline underline-offset-4"
                  >
                    <Icon className="w-4 h-4 text-ink-soft" />
                    <span>{item.name}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-ink-soft" />
                  </a>
                );
              })}
            </div>

            {/* Direct Contact Metadata */}
            <div className="mt-9 pt-6 border-t border-line space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${ContactData.email}`}
                  className="inline-flex items-center gap-2.5 text-base sm:text-lg font-semibold text-ink hover:underline underline-offset-4 break-all"
                >
                  <Mail className="w-4 h-4 text-ink-soft shrink-0" />
                  <span>{ContactData.email}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-line bg-surface text-xs font-mono text-ink-soft hover:text-ink transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
              </div>

              {ContactData.phone && (
                <a
                  href={`tel:${ContactData.phone}`}
                  className="flex items-center gap-2.5 text-sm text-ink-soft hover:text-ink transition-colors"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span>{ContactData.phone}</span>
                </a>
              )}

              <div className="flex items-center gap-2.5 text-sm text-ink-soft">
                <MapPin className="w-4 h-4 shrink-0" />
                <span>{ContactData.address}</span>
              </div>
            </div>
          </ScrollReveal>

          {/* Right Column: Minimalist Editorial Form */}
          <ScrollReveal delay={0.1} className="lg:col-span-7 text-left">
            <form ref={formRef} onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-7">
              <div>
                <label
                  htmlFor="user_name"
                  className="block font-mono text-xs uppercase tracking-wider text-ink-soft mb-2"
                >
                  Name *
                </label>
                <input
                  id="user_name"
                  type="text"
                  name="user_name"
                  required
                  placeholder="Your name"
                  className="w-full bg-transparent border-0 border-b border-line-strong focus:border-ink text-ink py-3 text-base sm:text-lg outline-none transition-colors placeholder:text-ink-soft/60"
                />
              </div>

              <div>
                <label
                  htmlFor="user_email"
                  className="block font-mono text-xs uppercase tracking-wider text-ink-soft mb-2"
                >
                  Email Address *
                </label>
                <input
                  id="user_email"
                  type="email"
                  name="user_email"
                  required
                  placeholder="you@company.com"
                  className="w-full bg-transparent border-0 border-b border-line-strong focus:border-ink text-ink py-3 text-base sm:text-lg outline-none transition-colors placeholder:text-ink-soft/60"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="subject"
                  className="block font-mono text-xs uppercase tracking-wider text-ink-soft mb-2"
                >
                  Subject *
                </label>
                <input
                  id="subject"
                  type="text"
                  name="subject"
                  required
                  placeholder="AI Engineering Role / Project / Collaboration"
                  className="w-full bg-transparent border-0 border-b border-line-strong focus:border-ink text-ink py-3 text-base sm:text-lg outline-none transition-colors placeholder:text-ink-soft/60"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="message"
                  className="block font-mono text-xs uppercase tracking-wider text-ink-soft mb-2"
                >
                  What do you have in mind? *
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows="4"
                  placeholder="Tell me about your project, timeline, or opportunity..."
                  className="w-full bg-transparent border-0 border-b border-line-strong focus:border-ink text-ink py-3 text-base sm:text-lg outline-none transition-colors resize-y min-h-[128px] placeholder:text-ink-soft/60"
                />
              </div>

              <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-4 pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-4 px-7 py-4 rounded-lg bg-accent text-accent-ink font-semibold text-sm sm:text-base hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer group"
                >
                  <span>{isSubmitting ? "Sending..." : "Send message"}</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>

                {/* Fast direct channels */}
                <div className="flex items-center gap-4 text-xs font-mono text-ink-soft">
                  <span>Fast channels:</span>
                  <a
                    href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                      ContactData.email
                    )}&su=${encodeURIComponent("Portfolio Collaboration Inquiry")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-ink hover:underline underline-offset-4"
                  >
                    <SiGmail className="text-red-400" />
                    <span>Gmail Web</span>
                  </a>
                  <a
                    href={`https://wa.me/918072286139?text=${encodeURIComponent(
                      "Hi Sanjay, I visited your portfolio and would like to connect!"
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-ink hover:underline underline-offset-4"
                  >
                    <FaWhatsapp className="text-emerald-400" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>

              {/* Instant 1-Click Fallback Card when network gateway fails */}
              {submissionFallback && (
                <div className="sm:col-span-2 p-5 rounded-2xl border border-line bg-surface space-y-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    <span>1-Click Instant Dispatch</span>
                  </div>
                  <p className="text-xs sm:text-sm text-ink-soft leading-relaxed">
                    Direct form gateway was unavailable — your message is ready below for instant 1-click delivery:
                  </p>
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <a
                      href={submissionFallback.gmailUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold text-xs transition-colors"
                    >
                      <SiGmail />
                      <span>Send via Web Gmail</span>
                    </a>
                    <a
                      href={submissionFallback.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors"
                    >
                      <FaWhatsapp />
                      <span>Send via WhatsApp</span>
                    </a>
                    <a
                      href={submissionFallback.mailtoUrl}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-line bg-canvas text-ink font-semibold text-xs hover:border-ink-soft transition-colors"
                    >
                      <FaEnvelope />
                      <span>Mail Client</span>
                    </a>
                  </div>
                </div>
              )}
            </form>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};

export default Contact;
