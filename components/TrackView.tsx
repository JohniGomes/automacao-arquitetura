"use client";
import { useEffect } from "react";
import { track } from "@/lib/track";

/** Dispara um evento de funil quando a página abre (ex.: ViewContent na tela de planos). */
export default function TrackView({ name, params, once }: { name: string; params?: Record<string, string | number>; once?: string }) {
  useEffect(() => { track(name, params, once); }, [name, once]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
