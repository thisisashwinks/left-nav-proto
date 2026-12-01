/**
 * Bring a section to the top of its scroller (Dec 1, 2026).
 *
 * Two things stopped it before: the scroll ran one frame after the request,
 * before the page had mounted (or the accordion had opened), and a section
 * near the end of a short page cannot reach the top because the page runs
 * out first. So: wait for the element, open it, scroll, and if the page ran
 * out, add just enough room below the sections and scroll again.
 */
export function scrollToSection(find: () => HTMLElement | null, openEvent?: string, settleMs = 650) {
  let tries = 0;
  const tick = () => {
    const el = find();
    if (!el) {
      if (tries++ < 60) window.setTimeout(tick, 50);
      return;
    }
    if (openEvent) window.dispatchEvent(new CustomEvent(openEvent, { detail: el.id }));
    requestAnimationFrame(() => {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      window.setTimeout(() => {
        const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
        const top = el.getBoundingClientRect().top;
        const scroller = scrollParent(el);
        // The room goes at the very end of the scrolled content, below every section.
        let host: HTMLElement | null = el;
        while (host?.parentElement && host.parentElement !== scroller && host.parentElement !== document.body) {
          host = host.parentElement;
        }
        const scrollerTop = scroller ? scroller.getBoundingClientRect().top : 0;
        const short = top - scrollerTop - margin;
        if (short > 4 && host) {
          let spacer = host.querySelector<HTMLElement>(":scope > [data-scroll-room]");
          if (!spacer) {
            spacer = document.createElement("div");
            spacer.setAttribute("data-scroll-room", "");
            spacer.setAttribute("aria-hidden", "true");
            host.appendChild(spacer);
          }
          spacer.style.height = `${(parseFloat(spacer.style.height) || 0) + short}px`;
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        } else if (short < -4) {
          el.scrollIntoView({ behavior: "auto", block: "start" });
        }
      }, settleMs);
    });
  };
  tick();
}

function scrollParent(el: HTMLElement): HTMLElement | null {
  let p = el.parentElement;
  while (p) {
    const o = getComputedStyle(p).overflowY;
    if ((o === "auto" || o === "scroll") && p.scrollHeight > p.clientHeight) return p;
    p = p.parentElement;
  }
  return null;
}
