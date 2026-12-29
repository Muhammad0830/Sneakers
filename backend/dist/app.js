"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const middleware_1 = __importDefault(require("./middlewares/middleware"));
const sneakers_1 = __importDefault(require("./routes/sneakers"));
const auth_1 = __importDefault(require("./routes/auth"));
const user_1 = __importDefault(require("./routes/user"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const app = (0, express_1.default)();
// enable CORS for the frontend origin
const allowedOrigins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "https://sneakers-l9jb.vercel.app",
    ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : []),
];
app.use((0, cors_1.default)({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        }
        else {
            callback(new Error("Not allowed by CORS"));
        }
    },
    credentials: true,
}));
app.use(express_1.default.json());
app.use((0, cookie_parser_1.default)());
app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
});
app.use("/sneakers", sneakers_1.default);
app.use("/auth", auth_1.default);
app.use("/user", user_1.default);
app.use(middleware_1.default);
exports.default = app;
