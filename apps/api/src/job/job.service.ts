import { Injectable } from "@nestjs/common";

@Injectable()
export class JobService {
  getStreamTopic(jobId: string): string {
    return `jobs:${jobId}:stream`;
  }
}
