import { FontCanvas } from "@/components/fonts/font-canvas";

/**
 * /fonts/canvas (Dec 8, 2026): the same font candidates as /fonts, as
 * screenshots on a pan-and-zoom board, for people who'd rather look than
 * click. Screenshots come from scripts/capture-font-canvas.cjs.
 */
export default function FontCanvasPage() {
  return <FontCanvas />;
}
