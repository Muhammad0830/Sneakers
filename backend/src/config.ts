import fs from "fs";
import path from "path";

const useSsl =
  process.env.DB_SSL === "true" ||
  (process.env.DB_SSL !== "false" &&
    process.env.DB_HOST !== undefined &&
    process.env.DB_HOST !== "localhost" &&
    process.env.DB_HOST !== "127.0.0.1");

const caPath = path.join(__dirname, "../CA_CERT/ca.pem");

export const config = {
  serverPort: Number(process.env.PORT) || 10000,
  db: {
    host: process.env.DB_HOST || "127.0.0.1",
    user: process.env.DB_USER || "sneakers",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_DATABASE || "sneakers",
    port: Number(process.env.DB_PORT) || 3306,
    ssl:
      useSsl && fs.existsSync(caPath)
        ? {
            ca: fs.readFileSync(caPath),
          }
        : undefined,
  },
  jwtSecret: process.env.JWT_SECRET || "dev_jwt_secret",
};
