"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";

export default function CopyLinkButton() {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button type="button" aria-label="Salin tautan artikel" onClick={handleCopy}>
      {copied ? <Check size={16} /> : <Link2 size={16} />}
      {copied ? "Tautan tersalin" : "Salin tautan"}
    </button>
  );
}
