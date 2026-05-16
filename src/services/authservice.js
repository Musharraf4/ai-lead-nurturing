import { ROUTE_LOGIN } from "@/routes";
import { createClient } from "@supabase/supabase-js";

// Supabase client instance
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

// EFC OAuth Configuration
const EFC_OAUTH_CONFIG = {
  clientId: "iGxLgO3MTKAKa6QXiFKk",
  clientSecret: "yzG918f8aZm5Z9TDDbq43daCCvMPpmxj",
  authorizeUrl: "https://accounts.sandbox.efcaquila.co.uk/oauth/authorize",
  tokenUrl: "https://api.sandbox.efcaquila.co.uk/v3/user/oauth/grant",
  redirectUri: `${window.location.origin}/auth/callback`,
  scope: "offline_access profile account, location",
};

// Storage keys
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'supabase_access_token',
  REFRESH_TOKEN: 'supabase_refresh_token',
  AQUILA_ACCESS_TOKEN: 'aquila_access',
  AQUILA_REFRESH_TOKEN: 'aquila_refresh',
  USER: 'user',
  COMPANIES: 'companies',
  TOKEN_EXPIRY: 'tokenExpiry',
  SELECTED_LOCATION: 'selected_location',
  SUPABASE_SESSION: 'supabaseSession'
};

class AuthService {
  constructor() {
    this.supabase = supabase;
    this.isRefreshing = false;
    this.refreshPromise = null;
  }

  /**
   * Main method to ensure a valid token is available
   * This method handles all token validation, refresh, and authentication checks
   * @returns {Promise<Object>} - Returns the Supabase client instance
   */
  async ensureValidToken() {
    try {
      // Check if we have a valid Supabase session
      const { data: { session }, error: sessionError } = await this.supabase.auth.getSession();
      
      if (session && !sessionError) {
        // Check if session is still valid (not expired)
        if (this.isSessionValid(session)) {
          return this.supabase;
        }
      }

      // Try to refresh the session if we have a refresh token
      const refreshedSession = await this.refreshSupabaseSession();
      if (refreshedSession) {
        return this.supabase;
      }

      // If no valid session, check for Aquila tokens
      const aquilaToken = sessionStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      if (aquilaToken && this.isTokenValid(aquilaToken)) {
        // We have a valid Aquila token, but no Supabase session
        // This means user is authenticated via Aquila but not with Supabase
        return this.supabase;
      }

      // No valid authentication found
      throw new Error('No valid authentication found. Please log in again.');
      
    } catch (error) {
      console.error('Auth validation error:', error);
      this.clearAuthData();
      throw error;
    }
  }

  /**
   * Check if Supabase session is valid
   */
  isSessionValid(session) {
    if (!session || !session.access_token) return false;
    
    // Check if token is expired (with 5 minute buffer)
    const now = Math.floor(Date.now() / 1000);
    const expiresAt = session.expires_at;
    const buffer = 5 * 60; // 5 minutes
    
    return expiresAt && (expiresAt - now) > buffer;
  }

  /**
   * Check if Aquila token is valid
   */
  isTokenValid(token) {
    if (!token) return false;
    
    try {
      // Check if token has expiry stored
      const expiry = sessionStorage.getItem(STORAGE_KEYS.TOKEN_EXPIRY);
      if (expiry) {
        const now = Date.now();
        return now < parseInt(expiry);
      }
      
      // If no expiry stored, assume token is valid (for backward compatibility)
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Refresh Supabase session
   */
  async refreshSupabaseSession() {
    if (this.isRefreshing) {
      return this.refreshPromise;
    }

    this.isRefreshing = true;
    this.refreshPromise = this._performRefresh();

    try {
      const result = await this.refreshPromise;
      return result;
    } finally {
      this.isRefreshing = false;
      this.refreshPromise = null;
    }
  }

  async _performRefresh() {
    try {
      const { data, error } = await this.supabase.auth.refreshSession();
      
      if (error) {
        console.error('Session refresh failed:', error);
        return null;
      }

      if (data.session) {
        // Store the new session
        sessionStorage.setItem(STORAGE_KEYS.SUPABASE_SESSION, JSON.stringify(data.session));
        return data.session;
      }

      return null;
    } catch (error) {
      console.error('Refresh error:', error);
      return null;
    }
  }

  /**
   * Get Supabase client instance
   */
  getSupabaseClient() {
    return this.supabase;
  }

  /**
   * Sign in with email and password
   */
  async signInWithEmail(email, password) {
    try {
      const { data, error } = await this.supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // Store session
      if (data.session) {
        sessionStorage.setItem(STORAGE_KEYS.SUPABASE_SESSION, JSON.stringify(data.session));
      }

      return data;
    } catch (error) {
      console.error('Email sign in error:', error);
      throw error;
    }
  }

  /**
   * Sign up with email and password
   */
  async signUpWithEmail(email, password) {
    try {
      const { data, error } = await this.supabase.auth.signUp({
        email,
        password,
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Email sign up error:', error);
      throw error;
    }
  }

  /**
   * Sign out
   */
  async signOut() {
    try {
      // Sign out from Supabase
      await this.supabase.auth.signOut();
      
      // Clear all auth data
      this.clearAuthData();
    } catch (error) {
      console.error('Sign out error:', error);
      // Clear data even if Supabase sign out fails
      this.clearAuthData();
    }
  }

  /**
   * Clear all authentication data
   */
  clearAuthData() {
    Object.values(STORAGE_KEYS).forEach(key => {
      sessionStorage.removeItem(key);
    });
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated() {
    const supabaseSession = sessionStorage.getItem(STORAGE_KEYS.SUPABASE_SESSION);
    const aquilaToken = sessionStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    
    return !!(supabaseSession || aquilaToken);
  }

  /**
   * Get current user
   */
  // async getCurrentUser() {
  //   try {
  //     const { data: { user }, error } = await this.supabase.auth.getUser();
      
  //     if (error) throw error;
      
  //     if (user) {
  //       return user;
  //     }

  //     // Fallback to stored user data
  //     const storedUser = localStorage.getItem(STORAGE_KEYS.USER);
  //     return storedUser ? JSON.parse(storedUser) : null;
  //   } catch (error) {
  //     console.error('Get user error:', error);
  //     return null;
  //   }
  // }

  // Legacy methods for backward compatibility

  /**
   * Get EFC Aquila authorization URL
   */
  getAuthorizationUrl() {
    const params = new URLSearchParams({
      response_type: "code",
      client_id: EFC_OAUTH_CONFIG.clientId,
      redirect_uri: EFC_OAUTH_CONFIG.redirectUri,
      scope: EFC_OAUTH_CONFIG.scope,
      state: null,
    });

    return `${EFC_OAUTH_CONFIG.authorizeUrl}?${params.toString()}`;
  }

  /**
   * Exchange OAuth code for tokens
   */
  async exchangeCodeForTokens(code) {
    try {
      const { data, error } = await this.supabase.functions.invoke("Oauth", {
        body: { code },
      });
      
      if (error) {
        throw new Error(error.message || "Failed to exchange code for tokens");
      }
      
      return data;
    } catch (err) {
      throw err;
    }
  }

  /**
   * Get stored user info (legacy)
   */
  getUser() {
    try {
      const userStr = sessionStorage.getItem(STORAGE_KEYS.USER);
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  }
   async refreshToken() {
    try {
      const refreshToken = sessionStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
      

      if (!refreshToken) {
        console.error("No refresh token available");
        return null;
      }

      const { data, error } = await supabase.auth.refreshSession({
        refresh_token: refreshToken,
      });

      if (error) {
        console.error("Error refreshing token:", error);
        logout()
        window.location.href = ROUTE_LOGIN;
        return null;
      }
      const { session } = data;
      sessionStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, session.access_token);
      sessionStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, session.refresh_token);
      return session.access_token;
    } catch (error) {
      console.log("Error in refreshToken:", error);
      return null;
    }
  }

  /**
   * Legacy logout method
   */
  logout() {
    this.clearAuthData();
  }
}

// Create and export a singleton instance
const authService = new AuthService();

// Export the instance and individual methods for backward compatibility
export default authService;

// Legacy exports for backward compatibility
export const {
  getAuthorizationUrl,
  isAuthenticated,
  getUser,
  logout,
} = authService;

// Standalone function for exchangeCodeForTokens to maintain proper context
export const exchangeCodeForTokens = async (code) => {
  try {
    const { data, error } = await supabase.functions.invoke("Oauth", {
      body: { code },
    });
    
    if (error) {
      throw new Error(error.message || "Failed to exchange code for tokens");
    }
    
    return data;
  } catch (err) {
    throw err;
  }
};


// Export the main method
export const ensureValidToken = () => authService.ensureValidToken();

/**
 * Save Aquila tokens to database
 * @param {Object} payload - { email, access_token, refresh_token }
 * @returns {Promise<Object>} - Response from the function
 */
export const saveAquilaTokens = async (payload) => {
  try {
    const { data, error } = await supabase.functions.invoke("save-aquila-tokens", {
      body: payload,
    });
    
    if (error) {
      throw new Error(error.message || "Failed to save Aquila tokens");
    }
    
    return data;
  } catch (err) {
    throw err;
  }
};

