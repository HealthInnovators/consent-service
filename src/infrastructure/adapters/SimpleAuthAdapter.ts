import { AuthAdapter, AuthClaims } from "../../domain/ports/AuthAdapter.js";

export class SimpleAuthAdapter implements AuthAdapter {
  async extractClaims(authorizationHeader?: string): Promise<AuthClaims> {
    // In real deployment verify JWT (Keycloak). For now, parse a simple header 'Bearer sub:role:client'
    if (!authorizationHeader) return { sub: "anonymous", role: "system", client: "consent-service" };
    const token = authorizationHeader.replace("Bearer ", "");
    const [sub, role, client] = token.split(":");
    return { sub: sub || "anonymous", role, client };
  }
}
