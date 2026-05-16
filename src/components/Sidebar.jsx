import { ROUTE_DASHBOARD, ROUTE_EMAIL_SETTINGS, ROUTE_ENRICHMENT_PIPELINE, ROUTE_LEADS, ROUTE_OUTREACH_TEMPLATES, ROUTE_STAFF } from "@/routes";
import { STORAGE_KEYS } from "@/services/authservice";
import { useAppStore } from "@/store/app";
import {
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  User2,
  UsersRound,
  Workflow
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "../components/ui/button";
import { ScrollArea } from "../components/ui/scroll-area";
import { Sheet, SheetContent, SheetTrigger } from "../components/ui/sheet";
import { cn } from "../lib/utils";

export function Sidebar({ onLogout }) {
  const location = useLocation();
  const { sidebarClosed, toggleSidebar } = useAppStore();

  return (
    <div
      className={cn(
        "hidden lg:flex lg:flex-col transition-all duration-300 bg-white shadow-lg relative z-10",
        sidebarClosed ? "w-15" : "w-72"
      )}
    >
      <SidebarContent
        location={location}
        onLogout={onLogout}
        collapsed={sidebarClosed}
        setCollapsed={toggleSidebar}
      />
    </div>
  );
}

export function MobileSidebar({ onLogout }) {
  const location = useLocation();
  const { setSidebarClosed } = useAppStore();
  const [isLgScreen, setIsLgScreen] = useState(window.innerWidth >= 1024);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const isLarge = window.innerWidth >= 1024;
      setIsLgScreen(isLarge);

      // Close mobile sidebar when switching to large screen
      if (isLarge) {
        setIsMobileOpen(false);
        setSidebarClosed(false);
      }
    };

    // On mount: if small screen, close sidebar by default
    if (window.innerWidth < 1024) {
      setSidebarClosed(true);
    }

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [setSidebarClosed]);

  return (
    <Sheet
      open={isMobileOpen && !isLgScreen}
      onOpenChange={(open) => {
        setIsMobileOpen(open);
        if (open) {
          setSidebarClosed(false);
        }
      }}
    >
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
        >
          <Menu className="h-6 w-6" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="p-0 w-72 lg:hidden"
      >
        <SidebarContent
          location={location}
          onLogout={onLogout}
          collapsed={false}
          setCollapsed={() => setIsMobileOpen(false)}
        />
      </SheetContent>
    </Sheet>
  );
}

function SidebarContent({ location, onLogout, collapsed, setCollapsed }) {
  const aquilaAccess = useMemo(() => sessionStorage.getItem(STORAGE_KEYS.AQUILA_ACCESS_TOKEN), []);

  const navigation = useMemo(() => {
    const navItems = [
      { name: "Dashboard", href: ROUTE_DASHBOARD, icon: LayoutDashboard },
      { name: "Enrichment Pipeline", href: ROUTE_ENRICHMENT_PIPELINE, icon: Workflow },
      { name: "Outreach Campaigns", href: ROUTE_OUTREACH_TEMPLATES, icon: MessageSquare },
      { name: "Leads", href: ROUTE_LEADS, icon: User2 },
      { name: "Staff", href: ROUTE_STAFF, icon: UsersRound },
      // { name: "Email Settings", href: ROUTE_EMAIL_SETTINGS, icon: Settings },
    ];

    // Hide Staff if aquilaAccess exists
    return !aquilaAccess
      ? navItems.filter((item) => item.name !== "Staff")
      : navItems;
  }, [aquilaAccess]);

  return (
    <div className="flex flex-col h-full">
      {/* Logo + Toggle */}
      <div className="flex justify-end p-2">
        <Button
          size="icon"
          variant="ghost"
          className="shadow-sm px-4"
          onClick={() => setCollapsed?.(!collapsed)}
        >
          {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
        </Button>
      </div>

      {/* Scrollable nav area */}
      <ScrollArea className="flex-1 px-2 pb-4">
        <nav className="space-y-1">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  "flex items-center rounded-xl px-3 py-3 transition-all group",
                  isActive
                    ? " hover:text-gray-900 hover:bg-gray-50 bg-gray-100 pointer-events-none text-gray-900 shadow-sm active font-medium"
                    : " text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                )}
              >
                <item.icon className={cn("h-5 w-5", isActive ? "text-primary" : "text-gray-500")} />
                {!collapsed && (
                  <div className="ml-3">
                    <span className="block font-medium text-nowrap">{item.name}</span>
                  </div>
                )}
              </Link>
            );
          })}
        </nav>
      </ScrollArea>

      {/* Footer stays pinned */}
      <div className="p-3 border-t">
        <Button
          variant="destructiveOutline"
          className={cn("w-full", collapsed && "px-0")}
          onClick={onLogout}
        >
          <LogOut className="h-4 w-4" />
          {!collapsed && "Sign Out"}
        </Button>
      </div>
    </div>
  );
}
