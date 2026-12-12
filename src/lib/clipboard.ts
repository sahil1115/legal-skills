/**
 * Synchronous copy through a hidden textarea. Used where the copy must be
 * finished before anything else happens in the same click, such as opening an
 * AI tool in a new tab: once that tab takes focus, an async clipboard write
 * from this page can be refused. Focus returns to wherever it was, so a
 * dialog's focus trap is not disturbed.
 */
export function copyTextSync(text: string): boolean {
  const previouslyFocused = document.activeElement as HTMLElement | null;
  try {
    const el = document.createElement('textarea');
    el.value = text;
    // Keep it off-screen and non-focusable-looking so the page doesn't jump.
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.top = '-1000px';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    // iOS Safari ignores select() on a readonly textarea.
    el.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  } finally {
    previouslyFocused?.focus?.({ preventScroll: true });
  }
}
