import React, { createContext, useContext, useEffect, useState } from "react";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import { User } from "../types";
import { api } from "../api/endpoints";
import { configureAuth } from "../api/client";
const key = "ridealong-token";
// Web sessions live only in memory; native credentials use OS-backed secure storage.
const storage = {
  get: () =>
    Platform.OS === "web"
      ? Promise.resolve(null)
      : SecureStore.getItemAsync(key),
  set: (token: string) =>
    Platform.OS === "web"
      ? Promise.resolve()
      : SecureStore.setItemAsync(key, token),
  clear: () =>
    Platform.OS === "web"
      ? Promise.resolve()
      : SecureStore.deleteItemAsync(key),
};
type Auth = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string,
    phone?: string,
  ) => Promise<void>;
  logout: () => Promise<void>;
};
const Context = createContext<Auth>(null!);
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const logout = async () => {
    configureAuth(null);
    setUser(null);
    await storage.clear();
  };
  const save = async (auth: { token: string; user: User }) => {
    await storage.set(auth.token);
    configureAuth(auth.token, () => {
      void logout();
    });
    setUser(auth.user);
  };
  useEffect(() => {
    (async () => {
      try {
        const token = await storage.get();
        if (token) {
          configureAuth(token, () => {
            void logout();
          });
          setUser(await api.me());
        }
      } catch {
        await logout();
      } finally {
        setLoading(false);
      }
    })();
  }, []);
  return (
    <Context.Provider
      value={{
        user,
        loading,
        logout,
        login: async (e, p) => save(await api.login(e, p)),
        register: async (n, e, p, ph) => save(await api.register(n, e, p, ph)),
      }}
    >
      {children}
    </Context.Provider>
  );
}
export const useAuth = () => useContext(Context);
