"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const useSsl = process.env.DB_SSL === "true" ||
    (process.env.DB_SSL !== "false" &&
        process.env.DB_HOST !== undefined &&
        process.env.DB_HOST !== "localhost" &&
        process.env.DB_HOST !== "127.0.0.1");
const caPath = path_1.default.join(__dirname, "../CA_CERT/ca.pem");
exports.config = {
    serverPort: Number(process.env.PORT) || 10000,
    db: {
        host: process.env.DB_HOST || "127.0.0.1",
        user: process.env.DB_USER || "sneakers",
        password: process.env.DB_PASSWORD || "",
        database: process.env.DB_DATABASE || "sneakers",
        port: Number(process.env.DB_PORT) || 3306,
        ssl: useSsl && fs_1.default.existsSync(caPath)
            ? {
                ca: fs_1.default.readFileSync(caPath),
            }
            : undefined,
    },
    jwtSecret: process.env.JWT_SECRET || "dev_jwt_secret",
};
