"use client";

import { useRef, useState } from "react";
import { WhatsAppIcon, Icon } from "@/components/icons/Icon";
import { useSiteData } from "@/components/layout/SiteData";
import { Panel } from "@/components/overlay/Panel";
import { Button } from "@/components/ui/Button";
import { TextArea, TextField } from "@/components/ui/Field";
import { usePieces } from "@/lib/store/pieces";
import { toast } from "@/lib/store/toast";
import { useUi } from "@/lib/store/ui";
import {
  buildEnquiryMessage,
  formatNumber,
  openWhatsApp,
  validateEmail,
  waLink,
} from "@/lib/whatsapp";
import { cn } from "@/lib/cn";
import { EnquiryItem } from "./EnquiryItem";

type Step = "form" | "sending" | "sent";

/**
 * Enquiry panel (desktop drawer 355:25165, mobile sheet 424:8776, states
 * 393:6270 / 6621 / 6968). Lists the pieces, takes an optional note and the
 * email (the only required field), then opens WhatsApp with the pre-filled
 * message. The email copy is sent in the background and never blocks the
 * hand-off. The list is cleared when the panel closes after a hand-off.
 */
export function EnquiryPanel() {
  const open = useUi((s) => s.overlay === "enquiry");
  const close = useUi((s) => s.closeOverlay);
  const openOverlay = useUi((s) => s.openOverlay);
  const pieces = usePieces((s) => s.pieces);
  const { settings } = useSiteData();
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [step, setStep] = useState<Step>("form");
  const [message, setMessage] = useState("");
  const emailRef = useRef<HTMLInputElement>(null);

  const url = (text: string) => waLink(settings.whatsappNumber, text);

  const handOff = (text: string) => {
    if (openWhatsApp(url(text))) {
      setStep("sent");
      return;
    }
    setStep("form");
    toast({
      tone: "error",
      message: "Couldn’t open WhatsApp. Try again.",
      actions: [{ label: "Retry", onClick: () => handOff(text) }],
    });
  };

  const send = () => {
    const err = validateEmail(email);
    setChecked(true);
    setError(err);
    if (err) {
      emailRef.current?.focus();
      return;
    }
    const text = buildEnquiryMessage({ email: email.trim(), pieces, note });
    setMessage(text);
    setStep("sending");
    // Background email copy: fire and forget, never blocks the hand-off.
    try {
      navigator.sendBeacon?.(
        "/api/enquiry",
        new Blob([JSON.stringify({ email: email.trim(), note, pieces })], {
          type: "application/json",
        }),
      );
    } catch {}
    // Open in the same task as the click so pop-up blockers allow it.
    handOff(text);
  };

  const onClose = () => {
    close();
    if (step === "sent") {
      usePieces.getState().clear();
      setNote("");
    }
    setStep("form");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      toast({ icon: "check", message: "Message copied. Paste it in WhatsApp." });
    } catch {
      toast({ tone: "error", message: "Couldn’t copy the message.", duration: 5000 });
    }
  };

  if (step === "sent") {
    return (
      <Panel
        open={open}
        onClose={onClose}
        title="Your enquiry"
        footer={
          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-4">
              <p className="type-title text-heading">Didn’t open?</p>
              <p className="type-body-sm text-muted">
                If WhatsApp isn’t installed on this device, copy the message and send it from your
                phone, or use WhatsApp Web.
              </p>
            </div>
            <div className="sm:flex-row flex flex-col gap-2.5">
              <Button className="flex-1" onClick={() => handOff(message)}>
                Try again
              </Button>
              <Button variant="outline" className="flex-1" onClick={copy}>
                Copy message
              </Button>
            </div>
            <p className="flex flex-wrap gap-1.5 type-caption">
              <span className="text-muted">Or message us at</span>
              <a
                href={url(message)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-heading"
              >
                {formatNumber(settings.whatsappNumber)}
              </a>
            </p>
          </div>
        }
      >
        <div className="flex min-h-full flex-col items-center justify-center gap-6 px-10 py-12 text-center">
          <span className="inline-flex size-22 items-center justify-center rounded-full bg-surface-accent text-inverse">
            <Icon name="check" size={36} strokeWidth={1.7} />
          </span>
          <div className="flex flex-col gap-4">
            <h3 className="type-d-h3 text-heading" aria-live="polite">
              WhatsApp is opening
            </h3>
            <p className="type-body text-muted">
              Your message is ready with all the details. Just tap send in WhatsApp and we’ll reply
              soon.
            </p>
          </div>
        </div>
      </Panel>
    );
  }

  return (
    <Panel
      open={open}
      onClose={onClose}
      title="Your enquiry"
      footer={
        <form
          noValidate
          className="flex flex-col gap-8"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <TextField
            ref={emailRef}
            label="Your email"
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            required
            surface="raised"
            placeholder="name@email.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (checked) setError(validateEmail(e.target.value));
            }}
            helper="We use it to send you a copy of your enquiry."
            error={error}
          />
          <div className="flex flex-col gap-3">
            <button
              type="submit"
              disabled={pieces.length === 0}
              aria-busy={step === "sending" || undefined}
              className={cn(
                "inline-flex min-h-[50px] w-full items-center justify-center gap-2.5 bg-surface-inverse px-5 py-4 type-button text-inverse",
                "transition-[background-color,transform] duration-fast ease-out hover:bg-action-primary-hover active:scale-[0.98] motion-reduce:active:scale-100",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-line-focus",
                "disabled:bg-action-disabled disabled:text-disabled",
              )}
            >
              {step === "sending" ? <Spinner /> : <WhatsAppIcon size={18} />}
              {step === "sending" ? "Opening WhatsApp…" : "Send on WhatsApp"}
            </button>
            <p className="text-center type-caption text-muted">
              Free to enquire. No payment or commitment.
            </p>
          </div>
        </form>
      }
    >
      <div className="flex flex-col gap-8 p-6">
        {pieces.length > 0 ? (
          <ul>
            {pieces.map((p, i) => (
              <EnquiryItem key={p.id} piece={p} last={i === pieces.length - 1} />
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-start gap-4">
            <p className="type-body text-muted">Your enquiry list is empty.</p>
            <Button variant="outline" onClick={() => openOverlay("saved")}>
              See saved pieces
            </Button>
          </div>
        )}
        <TextArea
          label="Anything else?"
          hint="Optional"
          name="note"
          surface="raised"
          placeholder="e.g. my wall is about 210 cm wide"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>
    </Panel>
  );
}

function Spinner() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      className="animate-spin motion-reduce:animate-none"
      aria-hidden="true"
    >
      <path d="M16 9a7 7 0 0 0-7-7" />
      <path d="M2 9a7 7 0 0 0 7 7" opacity="0.5" />
    </svg>
  );
}
