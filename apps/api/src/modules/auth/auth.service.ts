import { createHash } from "node:crypto";
import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import ms from "ms";
import { AppConfig } from "@/config/configuration";
import { PrismaService } from "@/database/prisma.service";
import { AuthUserDto, LoginResponseDto } from "./dto/auth-response.dto";

@Injectable()
export class AuthService {
  private readonly jwtConfig: AppConfig["jwt"];

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    this.jwtConfig = this.configService.getOrThrow<AppConfig["jwt"]>("app.jwt");
  }

  async login(
    email: string,
    password: string,
    userAgent?: string,
  ): Promise<LoginResponseDto> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const authUser: AuthUserDto = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };

    const accessToken = this.signAccessToken(authUser.id);
    const refreshToken = await this.issueRefreshToken(authUser.id, userAgent);

    return { user: authUser, accessToken, refreshToken };
  }

  async refresh(
    rawRefreshToken: string,
    userAgent?: string,
  ): Promise<LoginResponseDto> {
    let payload: { sub: string };
    try {
      payload = this.jwtService.verify<{ sub: string }>(rawRefreshToken, {
        secret: this.jwtConfig.refreshSecret,
      });
    } catch {
      throw new UnauthorizedException("Invalid or expired refresh token");
    }

    const tokenHash = this.hashToken(rawRefreshToken);
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
    });

    if (
      !stored ||
      stored.revokedAt ||
      stored.expiresAt < new Date() ||
      stored.userId !== payload.sub
    ) {
      throw new UnauthorizedException("Invalid or expired refresh token");
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });
    if (!user || !user.isActive) {
      throw new UnauthorizedException("Account is not active");
    }

    // Rotate: revoke the used token, issue a new one. Limits the blast radius
    // of a leaked refresh token to a single use.
    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });

    const authUser: AuthUserDto = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    };

    const accessToken = this.signAccessToken(authUser.id);
    const newRefreshToken = await this.issueRefreshToken(
      authUser.id,
      userAgent,
    );

    return { user: authUser, accessToken, refreshToken: newRefreshToken };
  }

  async logout(rawRefreshToken: string): Promise<void> {
    const tokenHash = this.hashToken(rawRefreshToken);
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  private signAccessToken(userId: string): string {
    return this.jwtService.sign(
      { sub: userId },
      {
        secret: this.jwtConfig.accessSecret,
        expiresIn: this.jwtConfig.accessTtl,
      },
    );
  }

  private async issueRefreshToken(
    userId: string,
    userAgent?: string,
  ): Promise<string> {
    const token = this.jwtService.sign(
      { sub: userId },
      {
        secret: this.jwtConfig.refreshSecret,
        expiresIn: this.jwtConfig.refreshTtl,
      },
    );

    const expiresAt = new Date(Date.now() + ms(this.jwtConfig.refreshTtl));

    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash: this.hashToken(token),
        userAgent,
        expiresAt,
      },
    });

    return token;
  }

  private hashToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }
}
