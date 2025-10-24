import { AbdmAdapter } from "../../domain/ports/AbdmAdapter.js";
import { AbdmArtifact, AbdmArtifactRequest } from "../../domain/models/AbdmArtifact.js";
import { randomUUID } from "crypto";

const artifacts = new Map<string, AbdmArtifact>();

export class MockAbdmAdapter implements AbdmAdapter {
  async createArtifact(req: AbdmArtifactRequest): Promise<AbdmArtifact> {
    const id = "abdm-" + randomUUID();
    const now = new Date().toISOString();
    const artifact: AbdmArtifact = {
      id,
      status: "ACTIVE",
      createdAt: now,
      validFrom: req.from,
      validTo: req.to,
      patientId: req.patientId,
      doctorId: req.doctorId,
      purpose: req.purpose,
      dataTypes: req.dataTypes,
    };
    artifacts.set(id, artifact);
    return artifact;
  }
  async verifyArtifact(artifactId: string): Promise<AbdmArtifact | null> {
    const art = artifacts.get(artifactId) || null;
    if (!art) return null;
    const now = new Date().toISOString();
    if (now > art.validTo && art.status === "ACTIVE") {
      art.status = "EXPIRED";
      artifacts.set(artifactId, art);
    }
    return art;
  }
  async revokeArtifact(artifactId: string): Promise<AbdmArtifact> {
    const art = artifacts.get(artifactId);
    if (!art) throw new Error("Artifact not found");
    art.status = "REVOKED";
    artifacts.set(artifactId, art);
    return art;
  }
}
