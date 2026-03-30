export type StepType =
  | "NAVIGATE"
  | "CLICK"
  | "TYPE"
  | "SELECT"
  | "WAIT_FOR"
  | "SCREENSHOT"
  | "ASSERT";

export type ScriptStatus = "draft" | "active" | "archived";
export type ArtifactStorageMode = "local" | "s3";

export interface SelectorCandidate {
  strategy: "data-testid" | "aria-label" | "id" | "name" | "css";
  value: string;
}

export interface ScriptStep {
  type: StepType;
  label?: string;
  url?: string;
  selectors?: SelectorCandidate[];
  value?: string;
  timeoutMs?: number;
  assertion?: {
    expectedText?: string;
    selector?: string;
  };
}

export interface ScriptPayload {
  providerId: string;
  name: string;
  version: number;
  status: ScriptStatus;
  steps: ScriptStep[];
  placeholderMap: Record<string, string>;
}

export interface ArtifactStorageConfig {
  mode: ArtifactStorageMode;
  localArtifactsPath: string;
  s3Bucket?: string;
  s3Region?: string;
}
