"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
exports.config = {
    serverPort: Number(process.env.PORT) || 10000,
    supabaseUrl: process.env.SUPABASE_URL || "",
};
