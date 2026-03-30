import { Injectable } from "@nestjs/common";

@Injectable()
export class ExecutionService {
  async resolvePlaceholder(path: string, journeyPayload: Record<string, unknown>): Promise<string> {
    const value = path.split(".").reduce<unknown>((acc, key) => {
      if (typeof acc !== "object" || acc === null) return undefined;
      return (acc as Record<string, unknown>)[key];
    }, journeyPayload);

    return value == null ? "" : String(value);
  }
}
