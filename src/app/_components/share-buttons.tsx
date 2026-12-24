"use client";

import { useState } from "react";

interface ShareButtonsProps {
  title: string;
  url: string;
}

export function ShareButtons({ title, url }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);

  const twitter = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;
  const linkedin = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  return (
    <div className="font-sans text-xs uppercase tracking-[0.16em] text-ink-muted flex flex-wrap items-center gap-x-4 gap-y-2">
      <span className="text-ink">Share</span>
      <a href={twitter} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
        X
      </a>
      <a href={linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
        LinkedIn
      </a>
      <button
        type="button"
        onClick={copyToClipboard}
        className="hover:text-accent"
      >
        {copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
}
