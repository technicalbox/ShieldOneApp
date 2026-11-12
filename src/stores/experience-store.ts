import { create } from "zustand";

export type Phase = "core" | "swarm" | "resolve";

type ExperienceState = {
  /** Normalized 0..1 progress of the cinematic page. */
  progress: number;
  phase: Phase;
  setProgress: (progress: number) => void;
};

function phaseFor(progress: number): Phase {
  if (progress < 0.33) return "core";
  if (progress < 0.72) return "swarm";
  return "resolve";
}

export const useExperienceStore = create<ExperienceState>((set) => ({
  progress: 0,
  phase: "core",
  setProgress: (progress) => set({ progress, phase: phaseFor(progress) }),
}));
