import { SelectorCandidate } from "@qa/types";

export function pickFirstUsableSelector(candidates: SelectorCandidate[]): SelectorCandidate | null {
  for (const candidate of candidates) {
    if (candidate.value.trim().length > 0) {
      return candidate;
    }
  }

  return null;
}
