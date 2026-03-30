import { Injectable } from "@nestjs/common";
import { ScriptPayload } from "@qa/types";

@Injectable()
export class ScriptService {
  validatePlaceholders(script: ScriptPayload): string[] {
    const tokens = new Set<string>();

    for (const step of script.steps) {
      if (!step.value) continue;
      for (const match of step.value.matchAll(/\{\{([^}]+)\}\}/g)) {
        tokens.add(match[1]);
      }
    }

    return [...tokens].filter((token) => !script.placeholderMap[token]);
  }
}
