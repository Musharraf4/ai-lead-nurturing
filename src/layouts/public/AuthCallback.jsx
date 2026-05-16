import { ROUTE_DASHBOARD, ROUTE_LOGIN } from "@/routes";
import { useCompaniesStore } from "@/store/companies";
import { useUserStore } from "@/store/user";
import { CheckCircle, Loader2, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { exchangeCodeForTokens, saveAquilaTokens, STORAGE_KEYS } from "../../services/authservice";
import { useSupabaseTokensStore } from "@/store/supabaseTokens";

function AuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState("processing");
  const [error, setError] = useState("");
  const { setCompanies } = useCompaniesStore();
  const { setUser } = useUserStore();
  const { setTokens } = useSupabaseTokensStore();

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        const code = searchParams.get("code");
        const err = searchParams.get("error");

        if (err) {
          setError(`Authentication failed: ${err}`);
          setStatus("error");
          return;
        }

        if (!code) {
          setError("No authorization code received");
          setStatus("error");
          return;
        }
        const aquilaResponse = await exchangeCodeForTokens(code);
        if (aquilaResponse) {
          const { aquilaTokens, profile, companies, supabaseTokens } = aquilaResponse;
          if (supabaseTokens) {
            setTokens({
              accessToken: supabaseTokens.access_token,
              refreshToken: supabaseTokens.refresh_token,
            });
          }
          if (aquilaTokens?.access_token) {
            sessionStorage.setItem(STORAGE_KEYS.AQUILA_ACCESS_TOKEN, aquilaTokens.access_token);
          }
          if (aquilaTokens?.refresh_token) {
            sessionStorage.setItem(STORAGE_KEYS.AQUILA_REFRESH_TOKEN, aquilaTokens.refresh_token);
          }

          // Save Aquila tokens to database
          if (aquilaTokens?.access_token && aquilaTokens?.refresh_token && profile?.email) {
            try {
              await saveAquilaTokens({
                email: profile.email,
                access_token: aquilaTokens.access_token,
                refresh_token: aquilaTokens.refresh_token,
              });
            } catch (tokenError) {
              console.error("Failed to save Aquila tokens to database:", tokenError);
              // Don't block the auth flow if token saving fails
            }
          }

          setUser({
            email: profile?.email || "user@aquila.com",
            name: profile?.userName || "Aquila User",
            firstName: profile?.firstName || "",
            lastName: profile?.lastName || "",
            aquilaId: profile?.userID || "aquila-user-123",
            timeZone: profile?.timeZone || "GMT Standard Time",
          });

          if (companies?.length) setCompanies(companies);
        }

        setStatus("success");
        setTimeout(() => navigate("/locations"), 2000);
      } catch (err) {
        console.error("Auth callback error:", err);
        setError(err.message || "An unexpected error occurred during authentication");
        setStatus("error");
      }
    };

    handleAuthCallback();
  }, [searchParams, navigate]);

  const handleRetry = () => navigate(ROUTE_LOGIN);
  const handleGoToDashboard = () => navigate(ROUTE_DASHBOARD);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-200 text-center">
          {status === "processing" && (
            <>
              <div className="mx-auto h-16 w-16 bg-blue-100 rounded-full flex items-center justify-center mb-6">
                <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Authenticating...</h2>
              <p className="text-gray-600">
                Please wait while we complete your authentication with Aquila.
              </p>
            </>
          )}

          {status === "success" && (
            <>
              <div className="mx-auto h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mb-6">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Authentication Successful!</h2>
              <p className="text-gray-600 mb-6">
                You have been successfully connected to Aquila. Redirecting to dashboard...
              </p>
            </>
          )}

          {status === "error" && (
            <>
              <div className="mx-auto h-16 w-16 bg-red-100 rounded-full flex items-center justify-center mb-6">
                <XCircle className="h-8 w-8 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Authentication Failed</h2>
              <p className="text-gray-600 mb-6">{error}</p>
              <div className="space-y-3">
                <button
                  onClick={handleRetry}
                  className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Try Again
                </button>
                <button
                  onClick={handleGoToDashboard}
                  className="w-full bg-gray-200 text-gray-800 py-3 px-4 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Continue Without Aquila
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default AuthCallback;
