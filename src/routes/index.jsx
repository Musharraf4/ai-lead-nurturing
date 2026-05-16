  import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

  // Page components
  import ChooseWorkspaceLayout from "@/layouts/ChooseWorkspaceLayout";
  import { ProtectedLayout } from "@/layouts/ProtectedLayout";
  import AuthCallback from "@/layouts/public/AuthCallback";
  import Login from "@/layouts/public/Login";
  import Dashboard from "@/pages/Dashboard";
  import { EmailSettings } from "@/pages/emailSettings";
  import EnrichmentPipeline from "@/pages/EnrichmentPipeline";
  import Leads from "@/pages/Leads";
  import LocationsList from "@/pages/LocationsList";
  import Pipeline from "@/pages/Pipeline";
  import Reports from "@/pages/Reports";
  import { Staff } from "@/pages/staff";
  import Templates from "@/pages/TemplatesOutreach";
  import { useSelectedLocationStore } from "@/store/selectedLocation";
  import { useUserStore } from "@/store/user";
  import { STORAGE_KEYS } from "@/services/authservice";
  import { useMemo } from "react";

  // Public
  export const ROUTE_LOGIN = "/login";
  export const ROUTE_AUTH_CALLBACK = "/auth/callback";

  // Protected
  export const ROUTE_DASHBOARD = "/dashboard";
  export const ROUTE_LEADS = "/leads";
  export const ROUTE_LOCATIONS = "/locations";
  export const ROUTE_UPLOAD = "/upload";
  export const ROUTE_PIPELINE = "/pipeline";
  export const ROUTE_ENRICHMENT_PIPELINE = "/enrichment-pipeline";
  export const ROUTE_OUTREACH_TEMPLATES = "/outreach-templates";
  export const ROUTE_REPORTS = "/reports";
  export const ROUTE_EMAIL_SETTINGS = "/email-settings";
  export const ROUTE_STAFF = "/staff";
  export const AppRoutes = () => {
    const { selectedLocation } = useSelectedLocationStore();
    const { user } = useUserStore();
    const aquilaAccess = sessionStorage.getItem(STORAGE_KEYS.AQUILA_ACCESS_TOKEN);
    
    return (
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}

          {!!user ? (
            <>
              {/* Protected Routes (with sidebar) */}
              {selectedLocation && (
                <Route element={<ProtectedLayout />}>
                  <Route
                    path={ROUTE_DASHBOARD}
                    element={<Dashboard />}
                  />
                  <Route
                    path={ROUTE_LEADS}
                    element={<Leads />}
                  />
                  <Route
                    path={ROUTE_PIPELINE}
                    element={<Pipeline />}
                  />
                  <Route
                    path={ROUTE_ENRICHMENT_PIPELINE}
                    element={<EnrichmentPipeline />}
                  />
                  <Route
                    path={ROUTE_OUTREACH_TEMPLATES}
                    element={<Templates />}
                  />
                  <Route
                    path={ROUTE_REPORTS}
                    element={<Reports />}
                  />
                  {aquilaAccess && (
                    <Route
                      path={ROUTE_STAFF}
                      element={<Staff />}
                    />
                  )}
                  {/* <Route
                    path={ROUTE_EMAIL_SETTINGS}
                    element={<EmailSettings />}
                  /> */}
                  <Route
                    path={"*"}
                    element={
                      <Navigate
                        to={ROUTE_DASHBOARD}
                        replace
                      />
                    }
                  />
                </Route>
              )}
              <Route element={<ChooseWorkspaceLayout />}>
                <Route
                  path={ROUTE_LOCATIONS}
                  element={<LocationsList />}
                />
                <Route
                  path={"*"}
                  element={
                    <Navigate
                      to={ROUTE_LOCATIONS}
                      replace
                    />
                  }
                />
              </Route>
            </>
          ) : (
            <>
              <Route
                path={ROUTE_LOGIN}
                element={<Login />}
              />
              <Route
                path={ROUTE_AUTH_CALLBACK}
                element={<AuthCallback />}
              />
              <Route
                path={"*"}
                element={
                  <Navigate
                    to={ROUTE_LOGIN}
                    replace
                  />
                }
              />
            </>
          )}
        </Routes>
      </BrowserRouter>
    );
  };
