/**
 * Bridge to the Android shell (android/app/src/main/java/.../MainActivity.java).
 * Every call degrades gracefully in a desktop browser so the app can be
 * developed with `npm run dev`.
 */
interface NativeBridge {
  print(jobName: string): void;
  share(title: string, text: string): void;
  haptic(): void;
  toast(msg: string): void;
  appVersion(): string;
}

declare global {
  interface Window { SightlineNative?: NativeBridge }
}

const bridge = (): NativeBridge | undefined => window.SightlineNative;

export const isNative = () => !!bridge();

export function printPage(jobName: string) {
  const b = bridge();
  if (b) b.print(jobName);
  else window.print();
}

export async function shareText(title: string, text: string) {
  const b = bridge();
  if (b) return b.share(title, text);
  if (navigator.share) {
    try { await navigator.share({ title, text }); } catch { /* cancelled */ }
    return;
  }
  await navigator.clipboard?.writeText(text);
  alert("Summary copied to clipboard");
}

export function haptic() {
  try { bridge()?.haptic(); } catch { /* noop */ }
}

export function toast(msg: string) {
  const b = bridge();
  if (b) b.toast(msg);
  else window.dispatchEvent(new CustomEvent("sl-toast", { detail: msg }));
}

export function appVersion(): string {
  return bridge()?.appVersion() ?? "web-dev";
}
