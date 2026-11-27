export interface AuthUser {
  userId: number;
  role: string;
}

export interface AuthRequest {
  headers: Record<string, string | undefined>;
  user?: AuthUser;
}