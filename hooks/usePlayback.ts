"use client";

import { useCallback, useEffect, useState } from "react";
import type { PlaybackState } from "@/types/search";

export function usePlayback(stepCount: number) {
  const [playback, setPlayback] = useState<PlaybackState>({ status: "idle", stepIndex: 0, speed: 700 });

  useEffect(() => {
    if (playback.status !== "playing" || stepCount <= 1) return;
    const timer = window.setTimeout(() => {
      setPlayback((current) => {
        if (current.stepIndex >= stepCount - 1) return { ...current, status: "complete" };
        return { ...current, stepIndex: current.stepIndex + 1 };
      });
    }, playback.speed);
    return () => window.clearTimeout(timer);
  }, [playback.status, playback.stepIndex, playback.speed, stepCount]);

  const restart = useCallback(() => setPlayback((value) => ({ ...value, status: "idle", stepIndex: 0 })), []);
  const start = useCallback(() => setPlayback((value) => ({ ...value, status: "playing", stepIndex: value.stepIndex >= stepCount - 1 ? 0 : value.stepIndex })), [stepCount]);
  const pause = useCallback(() => setPlayback((value) => ({ ...value, status: "paused" })), []);
  const forward = useCallback(() => setPlayback((value) => ({ ...value, status: "paused", stepIndex: Math.min(stepCount - 1, value.stepIndex + 1) })), [stepCount]);
  const backward = useCallback(() => setPlayback((value) => ({ ...value, status: "paused", stepIndex: Math.max(0, value.stepIndex - 1) })), []);
  const jump = useCallback(() => setPlayback((value) => ({ ...value, status: "complete", stepIndex: Math.max(0, stepCount - 1) })), [stepCount]);
  const setSpeed = useCallback((speed: number) => setPlayback((value) => ({ ...value, speed })), []);

  return { playback, start, pause, forward, backward, restart, jump, setSpeed };
}
