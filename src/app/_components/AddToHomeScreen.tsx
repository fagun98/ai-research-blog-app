"use client";

import { useEffect, useId, useRef, useState } from "react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

function isStandaloneDisplay(): boolean {
  if (typeof window === "undefined") return false;
  const mediaStandalone = window.matchMedia("(display-mode: standalone)").matches;
  const iosStandalone =
    "standalone" in navigator &&
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return mediaStandalone || iosStandalone;
}

function isIosSafari(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const iOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const webkit = /WebKit/.test(ua);
  const notOtherBrowser = !/CriOS|FxiOS|EdgiOS|OPiOS|Chrome|Firefox|Edg/.test(ua);
  return iOS && webkit && (notOtherBrowser || /Safari/.test(ua));
}

function isLikelyIos(): boolean {
  if (typeof navigator === "undefined") return false;
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

export function AddToHomeScreen() {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [iosHints, setIosHints] = useState(false);

  useEffect(() => {
    if (isStandaloneDisplay()) {
      setVisible(false);
      return;
    }

    setVisible(true);
    setIosHints(isLikelyIos() || isIosSafari());

    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setOpen(false);
      setVisible(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, [open]);

  if (!visible) {
    return null;
  }

  const handleClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      try {
        await deferredPrompt.userChoice;
      } catch {
        // Choice may be unavailable; still clear the prompt.
      }
      setDeferredPrompt(null);
      return;
    }
    setOpen(true);
  };

  const steps = iosHints
    ? [
        "Tap the Share button in Safari's toolbar.",
        'Scroll down and tap "Add to Home Screen".',
      ]
    : [
        "Open your browser menu (often three dots or the share icon).",
        "Choose Install app, Add to Home Screen, or bookmark this site to your dock.",
      ];

  return (
    <>
      <span className="text-rule" aria-hidden>
        |
      </span>
      <button
        type="button"
        onClick={handleClick}
        className="font-sans text-[0.62rem] sm:text-[0.68rem] uppercase tracking-[0.16em] text-ink-muted hover:text-accent transition-colors duration-300 font-smallcaps"
      >
        Add to Home Screen
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="presentation"
        >
          <button
            type="button"
            aria-label="Close install instructions"
            className="absolute inset-0 bg-ink/40"
            onClick={() => setOpen(false)}
          />
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative z-10 w-full max-w-md border border-ink bg-paper shadow-[0_1px_0_rgba(23,21,19,0.08)] px-5 py-5 sm:px-6 sm:py-6"
          >
            <div className="flex items-start justify-between gap-4">
              <h2
                id={titleId}
                className="font-sans text-xs uppercase tracking-[0.2em] text-accent font-smallcaps"
              >
                Add to Home Screen
              </h2>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setOpen(false)}
                className="font-sans text-[0.65rem] uppercase tracking-[0.16em] text-ink-muted hover:text-accent transition-colors duration-300"
                aria-label="Close"
              >
                Close
              </button>
            </div>

            <p className="mt-3 font-serif text-sm leading-relaxed text-ink">
              Keep AI Démêlé Studio one tap away. Follow these steps in your
              browser:
            </p>

            <ol className="mt-4 space-y-3 font-serif text-sm leading-relaxed text-ink list-decimal list-inside">
              {steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>

            <p className="mt-5 font-sans text-[0.62rem] uppercase tracking-[0.14em] text-ink-muted">
              No download required. This installs a shortcut to the site.
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}
