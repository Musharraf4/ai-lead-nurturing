import logo from "@/assets/efc.svg";
import { MobileSidebar, Sidebar } from "@/components/Sidebar";
import Dropdown from "@/components/ui/dropdown";
import { ROUTE_DASHBOARD, ROUTE_LOCATIONS, ROUTE_LOGIN } from "@/routes";
import authService from "@/services/authservice";
import { useAppStore } from "@/store/app";
import { useSelectedLocationStore } from "@/store/selectedLocation";
import { useUserStore } from "@/store/user";
import { LogOut, School } from "lucide-react";
import { useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import Footer from "./public/Footer";
import { useSupabaseTokensStore } from "@/store/supabaseTokens";
import { Onboarding } from "@/components/Onboarding";
import { useState } from "react";

export function ProtectedLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setUser, user } = useUserStore();
  const { selectedLocation, setSelectedLocation } = useSelectedLocationStore();
  const { setSidebarClosed } = useAppStore();
  const { setTokens } = useSupabaseTokensStore();
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);

  // Auto-open onboarding if location is not synced
  useEffect(() => {
    if (selectedLocation && selectedLocation.is_synced === false) {
      setIsOnboardingOpen(true);
    } else {
      setIsOnboardingOpen(false);
    }
  }, [selectedLocation]);
  // Close sidebar when navigating to enrichment pipeline or outreach templates
  useEffect(() => {
    if (
      location.pathname === "/enrichment-pipeline" ||
      location.pathname === "/outreach-templates"
    ) {
      setSidebarClosed(true);
    }
  }, [location.pathname, setSidebarClosed]);
  const handleLogout = async () => {
    await authService.signOut();
    setUser(null);
    setSelectedLocation(null);
    setTokens({ accessToken: null, refreshToken: null });
    navigate(ROUTE_LOGIN);
  };

  const dropdownItems = [
    {
      label: "Select Location",
      icon: School,
      onClick: () => navigate(ROUTE_LOCATIONS),
    },
    {
      label: "Sign Out",
      icon: LogOut,
      onClick: handleLogout,
      danger: true,
    },
  ];

  return (
    <div className="flex flex-col h-screen">
      <header className="flex items-center justify-between py-2 px-4 pr-4 sm:pr-6 lg:pr-8 bg-white border-b border-gray-200 shadow-sm w-full mx-auto ">
        {/* Mobile Menu Button + Logo */}
        <div className="flex items-center gap-3">
          <MobileSidebar onLogout={handleLogout} />
          <Link to={ROUTE_DASHBOARD}>
            <div className="flex items-center space-x-1">
              <img src={logo} alt="logo" className="h-8" />
              <div
                className=" text-[#143D5C] text-3xl"
                style={{ fontWeight: "600" }}
              >
                Lead Nurturing
              </div>
            </div>
          </Link>
        </div>
        {/* AI Avatar with Dropdown */}
        <Dropdown items={dropdownItems}>
          <div className="flex items-center gap-2 cursor-pointer">
            {selectedLocation?.name && (
              <div className="hidden sm:block text-sm text-gray-600">
                <span className="font-bold">{selectedLocation.name}</span>
              </div>
            )}
            <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold text-sm">
              {user?.full_name
                ? user?.full_name?.charAt(0)
                : user?.firstName?.charAt(0) + user?.lastName?.charAt(0)}
            </div>
          </div>
        </Dropdown>
      </header>
      {/* Sidebar for large screens */}
      <div className="flex flex-1 overflow-hidden bg-gray-50">
        {/* Sidebar */}
        <Sidebar onLogout={handleLogout} />

        {/* Main content */}
        <main className="w-full flex flex-col overflow-auto">
          <div className="flex-1 mx-auto py-4 px-4 sm:px-6 lg:px-8 w-full">
            {!selectedLocation?.is_synced && <Onboarding
              open={isOnboardingOpen}
              onOpenChange={setIsOnboardingOpen}
              isRequired={selectedLocation?.is_synced === false}
            />}
            <Outlet />
          </div>
          {/* <Onboarding/> */}
          {/* Footer only in content section */}
          <Footer />
        </main>
      </div>
    </div>
  );
}
