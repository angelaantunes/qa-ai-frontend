import { useState, useEffect, useRef } from "react";
import { authService } from "@/services/authService";

export const useAuth = () => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const userRef = useRef(null);

  useEffect(() => {
    // Carregar utilizador inicial
    const userData = authService.getUser();
    setUser(userData);
    userRef.current = userData;
    setIsLoading(false);

    // Listener para evento de auth change
    const handleAuthChange = (event) => {
      setUser(event.detail.user);
      userRef.current = event.detail.user;
    };

    window.addEventListener("auth-changed", handleAuthChange);

    return () => {
      window.removeEventListener("auth-changed", handleAuthChange);
    };
  }, []);

  const logout = () => {
    authService.logout();
    setUser(null);
    userRef.current = null;
  };

  return { user, isLoading, logout };
};
