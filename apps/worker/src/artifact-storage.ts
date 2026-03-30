import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import { ArtifactStorageMode } from "@qa/types";

export interface SaveArtifactInput {
  key: string;
  bytes: Buffer;
}

export interface SaveArtifactResult {
  storageMode: ArtifactStorageMode;
  location: string;
}

export async function saveArtifact(
  input: SaveArtifactInput,
  env: NodeJS.ProcessEnv = process.env
): Promise<SaveArtifactResult> {
  const mode = resolveArtifactStorageMode(env);

  if (mode === "local") {
    const root = env.LOCAL_ARTIFACTS_PATH ?? "./.artifacts";
    const absolutePath = join(root, input.key);

    await mkdir(dirname(absolutePath), { recursive: true });
    await writeFile(absolutePath, input.bytes);

    return {
      storageMode: "local",
      location: absolutePath
    };
  }

  // S3 upload is intentionally left as a stub in this scaffold;
  // production wiring should call the AWS SDK upload command here.
  return {
    storageMode: "s3",
    location: `s3://${env.S3_BUCKET ?? "missing-bucket"}/${input.key}`
  };
}

export function resolveArtifactStorageMode(env: NodeJS.ProcessEnv = process.env): ArtifactStorageMode {
  const explicit = env.ARTIFACT_STORAGE_MODE;
  if (explicit === "local" || explicit === "s3") {
    return explicit;
  }

  return env.NODE_ENV === "production" ? "s3" : "local";
}
