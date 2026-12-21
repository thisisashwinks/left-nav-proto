/**
 * A dark-sidebar version of a light logo (Dec 11, 2026, proto darkLogoAuto;
 * v2 Dec 21, 2026).
 *
 * In the product this is an image model. Here it is a client-side stand-in
 * that does what such a model (or a designer) is asked to do; the passes are
 * in lib/dark-logo-core.ts, which is pure so a Node bench can run it too:
 *  - a plain backdrop (white, a grey or textured box, a JPG) or a white plate
 *    around an icon is lifted off, edges matted so no light halo is left,
 *    letter counters included; coloured brand tiles stay;
 *  - dark type (black, charcoal, navy) reverses to near-white with a hint of
 *    its hue; dark colours keep hue and chroma and lift in OKLCH until they
 *    read on the dark sidebar;
 *  - colours that already read on dark stay exactly as they are.
 */

import { darkenLogoPixels } from "./dark-logo-core";

/** Resolves to a PNG data URL of the dark version; the delay stands in for the model's turnaround. */
export function makeDarkLogo(src: string, delayMs = 1200): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onerror = () => reject(new Error("Couldn't read the logo"));
    img.onload = () => {
      const w = img.naturalWidth || 1;
      const h = img.naturalHeight || 1;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("No canvas"));
      ctx.drawImage(img, 0, 0);
      let data: ImageData;
      try {
        data = ctx.getImageData(0, 0, w, h);
      } catch (e) {
        return reject(e);
      }
      darkenLogoPixels(data.data, w, h);
      ctx.putImageData(data, 0, 0);
      const url = canvas.toDataURL("image/png");
      setTimeout(() => resolve(url), delayMs);
    };
    img.src = src;
  });
}
