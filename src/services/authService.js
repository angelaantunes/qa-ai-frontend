import storage from "@/utils/storage";

const API_URL = import.meta.env.VITE_API_URL;

export const authService = {
  // Login
  login: async (email, password) => {
    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      // Guardar user info no storage
      storage.setItem("user", JSON.stringify(data));

      // Disparar evento de autenticação
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent("auth-changed", { detail: { user: data } }));
      }, 0);

      return data;
    } catch (error) {
      throw error;
    }
  },

  // Register
  register: async (email, password, name) => {
    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password, name }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      return data;
    } catch (error) {
      throw error;
    }
  },

  // Logout
  logout: () => {
    storage.removeItem("token");
    storage.removeItem("user");
    // Disparar evento de logout
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent("auth-changed", { detail: { user: null } }));
    }, 0);
  },

  // Get token
  getToken: () => {
    return storage.getItem("token") || null;
  },

  // Get user
  getUser: () => {
    try {
      const userStr = storage.getItem("user");
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      console.error("Error getting user:", error);
      return null;
    }
  },

  // Check if authenticated
  isAuthenticated: () => {
    return !!storage.getItem("user");
  },
};
