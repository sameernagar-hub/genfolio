"use client";

// Contact popup. Opens only from a click (or the command palette). The native
// modal <dialog> gives Escape, an inert page behind it and focus return; the
// Tab handler keeps focus from leaving the dialog at either end.

import { ArrowDownToLine, ArrowUpRight, Mail, X } from "lucide-react";
import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { person, recruiter } from "@/content/person";
import { GitHubIcon, LinkedInIcon } from "./icons";
import { CopyButton } from "./ui";

export const openContact = () => window.dispatchEvent(new Event("contact:open"));

export function ContactButton({ children, className, label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <button type="button" onClick={openContact} aria-haspopup="dialog" aria-label={label} className={className}>
      {children}
    </button>
  );
}

const row = "flex min-h-12 w-full items-center gap-3 rounded-xl border border-line px-4 text-sm font-medium transition hover:border-accent hover:bg-surface-2";

export function ContactDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const open = () => {
      if (ref.current?.open) return;
      opener.current = document.activeElement as HTMLElement | null;
      ref.current?.showModal();
    };
    window.addEventListener("contact:open", open);
    return () => window.removeEventListener("contact:open", open);
  }, []);

  const close = () => ref.current?.close();

  const trap = (e: KeyboardEvent) => {
    if (e.key !== "Tab") return;
    const items = [...ref.current!.querySelectorAll<HTMLElement>("a[href], button")];
    const edge = e.shiftKey ? items[0] : items[items.length - 1];
    if (document.activeElement === edge) {
      e.preventDefault();
      (e.shiftKey ? items[items.length - 1] : items[0]).focus();
    }
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby="contact-title"
      onKeyDown={trap}
      onClick={(e) => e.target === ref.current && close()}
      onClose={() => opener.current?.isConnected && opener.current.focus({ preventScroll: true })}
      className="contact-dialog m-auto max-h-[calc(100dvh-2rem)] w-[min(420px,calc(100vw-2rem))] overflow-y-auto overscroll-contain rounded-3xl border border-line bg-surface p-0 text-fg shadow-2xl"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="contact-title" className="text-xl font-semibold tracking-tight">Reach Sameer</h2>
            <p className="mt-1 text-sm text-muted">{recruiter.availability}.</p>
          </div>
          <button type="button" onClick={close} aria-label="Close contact" className="-mt-1 -mr-2 grid size-10 shrink-0 place-items-center rounded-full text-muted transition hover:bg-surface-2 hover:text-fg">
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-5 flex items-center justify-between gap-2 rounded-xl bg-surface-2 py-1 pr-1 pl-4">
          <span className="min-w-0 truncate font-mono text-[13px]">{person.email}</span>
          <CopyButton value={person.email} label="Copy" className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg px-3 text-sm text-muted transition hover:text-fg" />
        </div>

        <div className="mt-3 space-y-2">
          <a href={`mailto:${person.email}?subject=${encodeURIComponent("Hello from Genfolio")}`} className={row}>
            <Mail className="size-4 text-accent" /> Write an email
          </a>
          <a href={person.links.linkedin} target="_blank" rel="noreferrer" className={row}>
            <LinkedInIcon className="size-4 text-accent" /> Message on LinkedIn <ArrowUpRight className="ml-auto size-3.5 text-faint" />
          </a>
          <a href={person.links.github} target="_blank" rel="noreferrer" className={row}>
            <GitHubIcon className="size-4 text-accent" /> Read the code on GitHub <ArrowUpRight className="ml-auto size-3.5 text-faint" />
          </a>
          <a href={person.resume} download className={row}>
            <ArrowDownToLine className="size-4 text-accent" /> Download the resume
          </a>
        </div>
      </div>
    </dialog>
  );
}
