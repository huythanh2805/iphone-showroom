import { Role } from "@prisma/client";

export class AuthUserDto {
  id!: string;
  email!: string;
  name!: string;
  role!: Role;
}

export class LoginResponseDto {
  user!: AuthUserDto;
  accessToken!: string;
  refreshToken!: string;
}
