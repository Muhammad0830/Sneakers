import api, { setAccessToken, clearAccessToken } from "@/lib/api";
import supabase from "@/lib/supabase";
import { User } from "@/types/types";

export async function registerUser(data: {
  name: string;
  email: string;
  password: string;
}) {
  const { data: authData, error } = await supabase.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      data: {
        name: data.name,
      },
    },
  });

  if (error) {
    throw error;
  }

  const accessToken = authData.session?.access_token ?? null;
  setAccessToken(accessToken);

  return authData;
}

export async function loginUser(data: { email: string; password: string }) {
  const { data: authData, error } = await supabase.auth.signInWithPassword({
    email: data.email,
    password: data.password,
  });

  if (error) {
    throw error;
  }

  setAccessToken(authData.session?.access_token ?? null);
  return authData;
}

export async function logoutUser() {
  clearAccessToken();
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw error;
  }
}

export async function getProfile(): Promise<User | null> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    clearAccessToken();
    return null;
  }

  setAccessToken(session.access_token);
  const res = await api.get<User>("/user/me");
  return res.data;
}
