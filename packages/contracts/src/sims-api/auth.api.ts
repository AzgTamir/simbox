/** The same JWT the rest of the system already uses. */
export interface Session {
  token: string;
  expiresAt: string | null;
}

export interface AuthApi {
  login(userName: string, password: string): Promise<Session>;
  logout(): Promise<void>;
}
