export interface LoginRequest {
  userName: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  expiresAt: string | null;
}

/** Name only: roles never reach the browser. */
export interface MeDto {
  userName: string;
  displayName: string;
}
