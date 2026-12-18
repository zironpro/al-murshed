"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

/** Copies an email address, for visitors whose mail app does not open from a mailto: link. */
export default function CopyEmail({ email, label, done, className = "" }: { email: string; label: string; done: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      return; // clipboard blocked: the address is shown on screen anyway
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <button type="button" onClick={copy} className={className}>
      {copied ? <Check className="size-4" strokeWidth={2} aria-hidden /> : <Copy className="size-4" strokeWidth={1.8} aria-hidden />}
      <span aria-live="polite">{copied ? done : label}</span>
    </button>
  );
}
