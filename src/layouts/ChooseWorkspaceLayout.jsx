import logo from "@/assets/efc.svg";
import Dropdown from "@/components/ui/dropdown";
import { ROUTE_LOGIN } from "@/routes";
import authService from "@/services/authservice";
import { useSelectedLocationStore } from "@/store/selectedLocation";
import { useSupabaseTokensStore } from "@/store/supabaseTokens";
import { useUserStore } from "@/store/user";
import { LogOut } from "lucide-react";
import { Outlet, useNavigate } from "react-router-dom";
import Footer from "./public/Footer";

const ChooseWorkspaceLayout = () => {
  const navigate = useNavigate();
  const { user, setUser } = useUserStore();
  const { setTokens } = useSupabaseTokensStore();
  const { setSelectedLocation } = useSelectedLocationStore();
  const handleLogout = async () => {
    await authService.signOut();
    setUser(null);
    setSelectedLocation(null);
    setTokens({ accessToken: null, refreshToken: null });
    navigate(ROUTE_LOGIN);
  };

  const dropdownItems = [
    {
      label: "Sign Out",
      icon: LogOut,
      onClick: handleLogout,
      danger: true,
    },
  ];

  return (
    <div className="flex flex-col min-h-screen ">
      {/* Header with logo and AI avatar */}
      <header className="flex items-center justify-between p-4 bg-white border-b border-gray-200 shadow-sm">
        {/* Logo */}
        <div className="flex items-center space-x-1">
          <img src={logo} alt="logo" className="h-8" />
          <div
            className=" text-[#143D5C] text-3xl"
            style={{ fontWeight: "600" }}
          >
            Lead Nurturing
          </div>
        </div>
        {/* AI Avatar with Dropdown */}
        <Dropdown items={dropdownItems}>
          <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold text-sm cursor-pointer">
            <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-semibold text-sm cursor-pointer">
              {user?.full_name
                ? user?.full_name?.charAt(0)
                : user?.firstName?.charAt(0) + user?.lastName?.charAt(0)}
            </div>
          </div>
        </Dropdown>
      </header>

      {/* Main content area */}
      <main>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default ChooseWorkspaceLayout;
