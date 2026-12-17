import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { refreshAccessToken } from "@/api/auth";
import { setStoredAccessToken } from "@/lib/axios";

type AuthContextType = {
  accessToken: string | null;
  setAccessToken: (Token: string | null) => void;
  user: { id: string; email: string; name: string } | null;
  setUser: (user: AuthContextType["user"]) => void;
};
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [accessToken, setAccessTokenState] = useState<string | null>(null);

  // Keep the token the API client sends in step with the one the app shows.
  const setAccessToken = (token: string | null) => {
    setStoredAccessToken(token);
    setAccessTokenState(token);
  };
  const [user, setUser] = useState<AuthContextType["user"]>(null);

  useEffect(() => {
    const loadAuth = async () => {
      try {
        const { accessToken: newToken, user } = (await refreshAccessToken()) ?? {};
        if (!newToken) return;
        setAccessToken(newToken);
        setUser(user);
      } catch (err: any) {
        console.log("Failed to refresh Token", err);
      }
    };

    loadAuth();
  }, []);

  return (
    <AuthContext.Provider
      value={{ accessToken, setAccessToken, user, setUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) throw new Error("useAuth must be used within a provider");
  return context;
};
