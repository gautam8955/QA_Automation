import { Injectable } from "@nestjs/common";

@Injectable()
export class AuditService {
  buildCsvRow(jobId: string, event: string, timestamp: string): string {
    return [jobId, event, timestamp].map((part) => `"${part}"`).join(",");
  }
}
