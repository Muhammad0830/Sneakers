export const config = {
  serverPort: Number(process.env.PORT) || 10000,
  supabaseUrl: process.env.SUPABASE_URL || "",
};
