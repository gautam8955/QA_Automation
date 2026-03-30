import { Injectable } from "@nestjs/common";
import { ArtifactStorageConfig, ArtifactStorageMode } from "@qa/types";

@Injectable()
export class ArtifactStorageService {
  getConfig(env: NodeJS.ProcessEnv = process.env): ArtifactStorageConfig {
    const mode = this.getMode(env);

    return {
      mode,
      localArtifactsPath: env.LOCAL_ARTIFACTS_PATH ?? "./.artifacts",
      s3Bucket: env.S3_BUCKET,
      s3Region: env.S3_REGION
    };
  }

  private getMode(env: NodeJS.ProcessEnv): ArtifactStorageMode {
    const explicit = env.ARTIFACT_STORAGE_MODE;

    if (explicit === "local" || explicit === "s3") {
      return explicit;
    }

    return env.NODE_ENV === "production" ? "s3" : "local";
  }
}
