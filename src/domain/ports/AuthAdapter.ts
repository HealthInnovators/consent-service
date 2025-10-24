export interface AuthClaims {
  sub: string;
  role?: string;
  client?: string;
}

export interface AuthAdapter {
  extractClaims(authorizationHeader?: string): Promise<AuthClaims>;
}
