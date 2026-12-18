"use client";

import * as React from "react";
import { DEFAULT_DARK_TUNE, getDarkTune, subscribeDarkTune, type DarkTune } from "@/design/dark-tune";

const serverSnapshot = () => DEFAULT_DARK_TUNE;

/** The dark-mode tuning store (design/dark-tune.ts), live. */
export function useDarkTune(): DarkTune {
  return React.useSyncExternalStore(subscribeDarkTune, getDarkTune, serverSnapshot);
}
