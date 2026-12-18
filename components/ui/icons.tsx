import {
  BookOpenCheck,
  Briefcase,
  Building2,
  ChartCandlestick,
  FileCheck2,
  FileSignature,
  FileText,
  Gavel,
  Globe,
  HardHat,
  Handshake,
  Landmark,
  Library,
  Lightbulb,
  MessagesSquare,
  Network,
  Scale,
  ScrollText,
  ShieldCheck,
  Signature,
  Stamp,
  UsersRound,
  Vote,
  type LucideIcon,
} from "lucide-react";

/** One icon per service page slug, and per notary entry (anchors on the notary page). */
export const practiceIcons: Record<string, LucideIcon> = {
  // Legal advisory, mediation and representation
  "court-representation": Gavel,
  arbitration: Scale,
  "committees-authorities": Library,
  international: Globe,
  "legal-advice": BookOpenCheck,
  "dispute-resolution": ShieldCheck,
  mediation: MessagesSquare,
  // Corporate and commercial
  "company-formation": Building2,
  commercial: Briefcase,
  "capital-markets": ChartCandlestick,
  construction: HardHat,
  "intellectual-property": Lightbulb,
  "banking-finance": Landmark,
  "corporate-ma": Handshake,
  "family-business": Network,
  // Notary public and accredited attestation
  notary: Stamp,
  "company-agreements": FileText,
  "general-assembly": UsersRound,
  resolutions: Vote,
  "powers-of-attorney": FileSignature,
  contracts: ScrollText,
  signatures: Signature,
  declarations: FileCheck2,
};

type IconProps = { className?: string };

export const WhatsAppIcon = ({ className = "size-5" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M19.05 4.91A9.82 9.82 0 0 0 12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01Zm-7.01 15.24h-.01a8.23 8.23 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.22-8.23 8.22Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.16.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.13-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z" />
  </svg>
);

export const FacebookIcon = ({ className = "size-4" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M13.5 21v-7.5h2.53l.38-2.94H13.5V8.68c0-.85.24-1.43 1.45-1.43h1.55V4.62a20.6 20.6 0 0 0-2.26-.12c-2.24 0-3.77 1.37-3.77 3.88v2.18H7.94v2.94h2.53V21h3.03Z" />
  </svg>
);

export const InstagramIcon = ({ className = "size-4" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden="true">
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="3.9" />
    <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
  </svg>
);

export const LinkedInIcon = ({ className = "size-4" }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45Z" />
  </svg>
);
