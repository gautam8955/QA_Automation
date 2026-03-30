import { Module } from "@nestjs/common";
import { AuditModule } from "./audit/audit.module";
import { CredentialModule } from "./credential/credential.module";
import { ExecutionModule } from "./execution/execution.module";
import { JobModule } from "./job/job.module";
import { ScriptModule } from "./script/script.module";
import { ArtifactStorageService } from "./common/artifact-storage.service";

@Module({
  imports: [ScriptModule, JobModule, ExecutionModule, AuditModule, CredentialModule],
  providers: [ArtifactStorageService],
  exports: [ArtifactStorageService]
})
export class AppModule {}
