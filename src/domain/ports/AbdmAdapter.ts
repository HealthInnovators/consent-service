import { AbdmArtifact, AbdmArtifactRequest } from "../models/AbdmArtifact.js";

export interface AbdmAdapter {
  createArtifact(req: AbdmArtifactRequest): Promise<AbdmArtifact>;
  verifyArtifact(artifactId: string): Promise<AbdmArtifact | null>;
  revokeArtifact(artifactId: string): Promise<AbdmArtifact>;
}
