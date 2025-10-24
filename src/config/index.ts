export const config = {
  port: Number(process.env.PORT || 8080),
  env: process.env.NODE_ENV || "development",
  abdm: {
    useMock: (process.env.ABDM_USE_MOCK || "true").toLowerCase() === "true",
    baseUrl: process.env.ABDM_BASE_URL || "https://abdm-sandbox.example",
    clientId: process.env.ABDM_CLIENT_ID || "mock-client",
    clientSecret: process.env.ABDM_CLIENT_SECRET || "mock-secret",
  },
  oidc: {
    issuer: process.env.OIDC_ISSUER || "",
    audience: process.env.OIDC_AUDIENCE || "",
  },
};
