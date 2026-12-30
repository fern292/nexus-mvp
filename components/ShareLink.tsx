"use client";

import { useId, useState } from "react";
import { Dialog } from "@/components/Dialog";
import { Icon } from "@/components/icons";
import { useTr } from "@/components/Language";
import { inputClass, primaryButton, secondaryButton } from "@/components/ui";
import { sharePlaces } from "@/lib/share-link";

/** A link, and a button that copies it. */
export function LinkField({ url, label }: { url: string; label: string }) {
  const tr = useTr();
  const id = useId();
  const [copied, setCopied] = useState<boolean | null>(null);
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[0.9375rem] text-mute">
        {label}
      </label>
      <div className="flex gap-2.5">
        <input
          id={id}
          readOnly
          value={url}
          onFocus={(e) => e.target.select()}
          className={`${inputClass} min-w-0 flex-1`}
        />
        <button
          onClick={() =>
            navigator.clipboard.writeText(url).then(
              () => setCopied(true),
              () => setCopied(false)
            )
          }
          className={primaryButton}
        >
          {copied ? tr("Copied") : tr("Copy")}
        </button>
      </div>
      <p role="status" className="mt-1.5 text-sm text-mute">
        {copied === false &&
          tr("This browser didn't allow that. Select the link and copy it yourself.")}
      </p>
    </div>
  );
}

function ShareDialog({ url, title, onClose }: { url: string; title: string; onClose: () => void }) {
  const tr = useTr();
  return (
    <Dialog title={tr("Share this page")} onClose={onClose}>
      <div className="space-y-5">
        <LinkField url={url} label={tr("Link to this page")} />
        <ul aria-label={tr("Share it on")} className="flex flex-wrap gap-2.5">
          {sharePlaces(url, title).map(({ name, href }) => (
            <li key={name}>
              <a href={href} target="_blank" rel="noreferrer" className={secondaryButton}>
                {name === "Email" ? tr("Email") : name}
              </a>
            </li>
          ))}
        </ul>
        <p className="text-sm text-mute">
          {tr("Whoever opens it sees this page, and nothing about you or your coins.")}
        </p>
      </div>
    </Dialog>
  );
}

/** Shares a page that is open to everyone. Phones have a window of their own for it. */
export function ShareLink({ path, title }: { path: string; title: string }) {
  const tr = useTr();
  const [url, setUrl] = useState<string | null>(null);

  async function share() {
    const url = window.location.origin + path;
    const isPhone = window.matchMedia("(pointer: coarse)").matches;
    if (!isPhone || !navigator.share) return setUrl(url);
    try {
      await navigator.share({ title, url });
    } catch (e) {
      // Closing that window without choosing anything isn't a mistake.
      if ((e as Error).name !== "AbortError") setUrl(url);
    }
  }

  return (
    <>
      <button onClick={share} className={secondaryButton}>
        <Icon name="share" />
        {tr("Share this")}
      </button>
      {url && <ShareDialog url={url} title={title} onClose={() => setUrl(null)} />}
    </>
  );
}
