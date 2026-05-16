import { ROUTE_LOCATIONS } from "@/routes";
import { useCompaniesStore } from "@/store/companies";
import { useSupabaseTokensStore } from "@/store/supabaseTokens";
import { useUserStore } from "@/store/user";
import { getSupabaseClient } from "@/supabaseClient";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import { Button } from "../../components/ui/button";
import authService, { getAuthorizationUrl } from "../../services/authservice";
import Footer from "./Footer";
import { Input } from "@/components/ui/input";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [responseError, setResponseError] = useState("");
  const { setUser } = useUserStore();
  const { setCompanies } = useCompaniesStore();
  const { setTokens } = useSupabaseTokensStore();

  const navigate = useNavigate();

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { user, session } = await authService.signInWithEmail(email, password);

      if (user && session) {
        setTokens({ accessToken: session.access_token, refreshToken: session.refresh_token });
        const { data, error } = await getSupabaseClient()
          .from("users")
          .select("*")
          .eq("user_id", user.id)
          .single();

        setUser(data);
        setCompanies(data.companies);
        navigate(ROUTE_LOCATIONS);
        if (error) {
          console.error("Error getting user:", error);
          return;
        }
      }
    } catch (error) {
      console.error("Login error:", error);
      setResponseError(error.message || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAquilaConnect = () => {
    // Redirect to EFC Aquila OAuth
    const authUrl = getAuthorizationUrl();
    window.location.href = authUrl;
  };

  return (
    <div className="bg-gradient-to-br from-gray-100 to-gray-100 min-h-screen flex flex-col">
      <Navbar />
      <div className="flex items-center justify-center p-4 lg:p-8">
        <div className="w-full max-w-lg space-y-8">
          {/* Login Form */}
          <div className="bg-white rounded-2xl shadow-xl p-6 lg:p-8 border border-gray-200">
            <div className="text-center mb-6">
              <h2 className="text-3xl font-bold text-gray-900">Sign In</h2>
              <p className="mt-2 text-sm text-gray-600">to your Leads Management System</p>
            </div>

            <form
              className="space-y-6"
              onSubmit={handleEmailLogin}
            >
              {/* Email Field */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Email
                </label>
                <Input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
              </div>

              {/* Password Field */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Password
                </label>
                <div className="relative">
                <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              {/* <div className="flex items-center justify-end">
                <div className="text-sm">
                  <a className="font-medium text-primary hover:text-primary/80 cursor-pointer">
                    Forgot Password?
                  </a>
                </div>
              </div> */}

              {responseError && <p className="text-sm text-red-600">{responseError}</p>}

              <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? "Signing In..." : "Sign In"}
              </Button>
            </form>

            {/* Connect with Aquila Button */}

            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="bg-white px-2 text-gray-500">Or</span>
                </div>
              </div>

              <div className="mt-6 grid gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={handleAquilaConnect}
                >
                  Connect with Aquila
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* <div
          className="lg:block hidden bg-contain bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${loginBgImage})` }}
        ></div> */}
      <Footer />
    </div>
  );
}

export default Login;
