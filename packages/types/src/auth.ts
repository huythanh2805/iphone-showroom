import type { Role } from "./enums";

export interface AuthUserDto {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export interface LoginResponseDto {
  user: AuthUserDto;
  accessToken: string;
  refreshToken: string;
}
