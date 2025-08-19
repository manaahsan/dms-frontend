// src/auth.tsx
import React, {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { sleep } from "./utils";
import type z from "zod";
import type { formSchema } from "./components/modal/CreateUser";

// ------------------- Types -------------------
interface AuthContextType {
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<string | null>;
  user: string | null;
  roles: string[];
  // extra states you already track
  isCreatedDepartmentOpen: boolean;
  setIsCreatedDepartmentOpen: React.Dispatch<React.SetStateAction<boolean>>;
  departmentList: Department[];
  setDepartmentList: React.Dispatch<React.SetStateAction<Department[]>>;
  files: File[];
  setFiles: React.Dispatch<React.SetStateAction<File[]>>;
  showPreview: boolean;
  setShowPreview: React.Dispatch<React.SetStateAction<boolean>>;
  isApprovedOpen: boolean;
  setIsApprovedOpen: React.Dispatch<React.SetStateAction<boolean>>;
  isCreateBatchOpen: boolean;
  setIsCreateBatchOpen: React.Dispatch<React.SetStateAction<boolean>>;
  batches: Batch[];
  setBatches: React.Dispatch<React.SetStateAction<Batch[]>>;
  isCreateUserOpen: boolean;
  setIsCreateUserOpen: React.Dispatch<React.SetStateAction<boolean>>;
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
}

type Department = { id: number; name: string; shortCode: string };
type Batch = { id: string; department: string; path: string };
export type User = z.infer<typeof formSchema>;

// ------------------- LocalStorage keys -------------------
const userKey = "tanstack.auth.user";
const tokenKey = "access_token";
const refreshTokenKey = "refresh_token";
const rolesKey = "roles";

// ------------------- Helpers -------------------
function getStoredUser() {
  return localStorage.getItem(userKey);
}
function getStoredToken() {
  return localStorage.getItem(tokenKey);
}
function setStoredAuth(username: string, token: string, refreshToken: string, roles: string[]) {
  localStorage.setItem(userKey, username);
  localStorage.setItem(tokenKey, token);
  localStorage.setItem(refreshTokenKey, refreshToken);
  localStorage.setItem(rolesKey, JSON.stringify(roles));
}
function clearStoredAuth() {
  // Wipe current + legacy keys that might keep you "logged in"
  const keys = [
    userKey, tokenKey, refreshTokenKey, rolesKey,
    "tanstack.auth.jwt", "tanstack.auth.refresh",
    "jwt", "accessToken", "token", "username", "user",
  ];
  keys.forEach((k) => localStorage.removeItem(k));
}

// ------------------- Auth Provider -------------------
export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<string | null>(getStoredUser());
  const [roles, setRoles] = useState<string[]>(() =>
    JSON.parse(localStorage.getItem(rolesKey) || "[]")
  );

  // UI states you already had
  const [isCreatedDepartmentOpen, setIsCreatedDepartmentOpen] = useState(false);
  const [departmentList, setDepartmentList] = useState<Department[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [isApprovedOpen, setIsApprovedOpen] = useState(false);
  const [isCreateBatchOpen, setIsCreateBatchOpen] = useState(false);
  const [isCreateUserOpen, setIsCreateUserOpen] = useState(false);

  // rely ONLY on access_token
  const isAuthenticated = !!getStoredToken();

  // ------------------- login -------------------
  const login = useCallback(async (username: string, password: string) => {
    const res = await fetch("http://localhost:8080/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) throw new Error("Login failed");

    const data = await res.json(); 
    console.log(data, 108)// { token, refreshToken, username, roles }
    setStoredAuth(data.username, data.token, data.refreshToken, data.roles || []);
    setUser(data.username);
    setRoles(data.roles || []);
    return data
    await sleep(100);
  }, []);

  // ------------------- logout -------------------
  const logout = useCallback(async () => {
    await sleep(100);
    clearStoredAuth();
    setUser(null);
    setRoles([]);
  }, []);

  // ------------------- refresh -------------------
  const refresh = useCallback(async (): Promise<string | null> => {
    const refreshToken = localStorage.getItem(refreshTokenKey);
    if (!refreshToken) return null;

    try {
      const res = await fetch("http://localhost:8080/auth/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });
      if (!res.ok) throw new Error("Failed to refresh token");

      const data = await res.json(); // { token, refreshToken, username, roles }
      setStoredAuth(data.username, data.token, data.refreshToken, data.roles || []);
      setUser(data.username);
      setRoles(data.roles || []);
      return data.token;
    } catch (error) {
      console.error("Refresh error:", error);
      await logout();
      return null;
    }
  }, [logout]);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        login,
        logout,
        refresh,
        user,
        roles,
        isCreatedDepartmentOpen,
        setIsCreatedDepartmentOpen,
        departmentList,
        setDepartmentList,
        files,
        setFiles,
        showPreview,
        setShowPreview,
        isApprovedOpen,
        setIsApprovedOpen,
        isCreateBatchOpen,
        setIsCreateBatchOpen,
        batches,
        setBatches,
        isCreateUserOpen,
        setIsCreateUserOpen,
        users,
        setUsers,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
