export interface AppConfig {
  nodeEnv: string;
  port: number;
  corsOrigins: string[];
  jwt: {
    accessSecret: string;
    accessTtl: string;
    refreshSecret: string;
    refreshTtl: string;
  };
  media: {
    uploadDir: string;
    publicUrl: string;
  };
}

export default (): { app: AppConfig } => ({
  app: {
    nodeEnv: process.env.NODE_ENV ?? "development",
    port: Number(process.env.PORT ?? 3333),
    corsOrigins: (process.env.CORS_ORIGIN ?? "")
      .split(",")
      .map((origin) => origin.trim()),
    jwt: {
      accessSecret: process.env.JWT_SECRET ?? "",
      accessTtl: process.env.JWT_ACCESS_TTL ?? "15m",
      refreshSecret: process.env.JWT_REFRESH_SECRET ?? "",
      refreshTtl: process.env.JWT_REFRESH_TTL ?? "7d",
    },
    media: {
      uploadDir: process.env.MEDIA_UPLOAD_DIR ?? "./uploads",
      publicUrl: process.env.MEDIA_PUBLIC_URL ?? "",
    },
  },
});
