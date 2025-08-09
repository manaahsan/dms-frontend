import React, {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { sleep } from "./utils";

interface AuthContextType {
  isAuthenticated: boolean;
  login: (username: string, token: string, refreshToken: string) => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<string | null>;
  user: string | null;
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
}

export const AuthContext = createContext<AuthContextType | null>(null);

const userKey = "tanstack.auth.user";
const tokenKey = "tanstack.auth.jwt";
const refreshTokenKey = "tanstack.auth.refresh";

function getStoredUser() {
  return localStorage.getItem(userKey);
}

function getStoredToken() {
  return localStorage.getItem(tokenKey);
}

function setStoredAuth(username: string, token: string, refreshToken: string) {
  localStorage.setItem(userKey, username);
  localStorage.setItem(tokenKey, token);
  localStorage.setItem(refreshTokenKey, refreshToken);
}

function clearStoredAuth() {
  localStorage.removeItem(userKey);
  localStorage.removeItem(tokenKey);
  localStorage.removeItem(refreshTokenKey);
}

type Department = {
  id: number;
  name: string;
  shortCode: string;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<string | null>(getStoredUser());
  const [isCreatedDepartmentOpen, setIsCreatedDepartmentOpen] =
    useState<boolean>(false);
  const [departmentList, setDepartmentList] = useState<Department[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [isApprovedOpen, setIsApprovedOpen] = useState(false);
  const isAuthenticated = !!user;

  const logout = useCallback(async () => {
    await sleep(250);
    clearStoredAuth();
    setUser(null);
  }, []);

  const login = useCallback(
    async (username: string, token: string, refreshToken: string) => {
      await sleep(250);
      setStoredAuth(username, token, refreshToken);
      setUser(username);
    },
    []
  );

  const refresh = useCallback(async (): Promise<string | null> => {
    const refreshToken = localStorage.getItem(refreshTokenKey);

    // ✅ Only call backend if refresh token is present
    if (!refreshToken) return null;

    try {
      const res = await fetch("http://localhost:8080/auth/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });

      if (!res.ok) throw new Error("Failed to refresh token");

      const data = await res.json();
      setStoredAuth(data.username, data.token, data.refreshToken);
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
        isCreatedDepartmentOpen,
        setIsCreatedDepartmentOpen,
        departmentList,
        setDepartmentList,
        showPreview,
        setShowPreview,
        files,
        setFiles,
        isApprovedOpen,
        setIsApprovedOpen,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
