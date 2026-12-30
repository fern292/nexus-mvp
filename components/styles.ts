// Apart from ui.tsx, which only the browser runs: a page made on the server gets no texts from there.

export const cardClass = "rounded-3xl bg-panel bg-sheen";
const button =
  "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[0.9375rem] transition-colors disabled:cursor-not-allowed disabled:opacity-60";
export const primaryButton = `${button} bg-ink font-semibold text-on-accent hover:bg-soft`;
export const secondaryButton = `${button} bg-raised font-medium text-ink ring-1 ring-inset ring-edge/60 hover:ring-edge`;
export const dangerButton = `${button} bg-loss font-semibold text-on-loss hover:bg-loss-strong`;
/** For small things next to other things. Tall enough to hit with a thumb. */
export const quietButton =
  "-my-2 inline-flex items-center gap-1.5 py-2 text-[0.9375rem] font-medium text-mute underline-offset-4 hover:text-ink hover:underline disabled:opacity-60";
export const linkClass =
  "font-medium text-accent underline-offset-4 hover:underline disabled:opacity-60";
export const inputClass =
  "w-full rounded-xl border border-edge bg-ground px-3.5 py-2.5 text-base text-ink placeholder-mute sm:text-[0.9375rem]";
