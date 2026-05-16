import { Button } from "@/components/ui/button";
import ToastMessage from "@/components/ui/ToastMessage";
import { ROUTE_DASHBOARD } from "@/routes";
import { useGetSyncStatusMutation, useSyncLeadsMutation } from "@/services/leads";
import { useCompaniesStore } from "@/store/companies";
import { useSelectedLocationStore } from "@/store/selectedLocation";
import {
  ArrowRight,
  Building,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  MapPin,
  Users,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import logo from "../assets/efc.svg";

export default function Companies() {
  const navigate = useNavigate();
  const [expandedCompanies, setExpandedCompanies] = useState(new Set());
  const [selectedCompanyId, setSelectedCompanyId] = useState(null);
  const [selectedLocationState, setSelectedLocationState] = useState(null);
  const { setSelectedLocation } = useSelectedLocationStore();
  const { companies } = useCompaniesStore();
  const { mutateAsync: syncLeads, isPending: syncingLeads } = useSyncLeadsMutation();
  const { mutateAsync: getSyncStatus, isPending: gettingSyncStatus } = useGetSyncStatusMutation();

  const handleContinueToDashboard = async () => {
    const payload = {
      id: selectedLocationState.id,
    };
    getSyncStatus(
      { id: selectedLocationState.id },
      {
        onSuccess: async (data) => {
          if (!data?.is_synced) {
            syncLeads(payload, {
              onSuccess: async () => {
                setSelectedLocation({...selectedLocationState, is_synced: data?.is_synced});                navigate(ROUTE_DASHBOARD);
              },
              onError: () => {
                ToastMessage.show({
                  message: "Unable to sync leads",
                  type: "error",
                });
              },
            });
          } else {
            setSelectedLocation(selectedLocationState);
            navigate(ROUTE_DASHBOARD);
          }
        },
        onError: () => {
          ToastMessage.show({
            message: "Unable to get Sync Status",
            type: "error",
          });
        },
      }
    );
  };
  const handleLocationSelect = (location) => {
    setSelectedLocationState(location);
  };
  // Toggle company expansion - accordion behavior (only one open at a time)
  const toggleCompanyExpansion = (companyId) => {
    const newExpanded = new Set();
    if (!expandedCompanies.has(companyId)) {
      // If clicking on a closed company, open it and close others
      newExpanded.add(companyId);
    }
    // If clicking on an open company, close it (newExpanded remains empty)
    setExpandedCompanies(newExpanded);
  };
  // Enhanced card component with modern design
  const CustomCard = ({ children, selected, onClick, isCompany = false, isLocation = false }) => {
    return (
      <div
        className={`
          relative p-6 rounded-2xl shadow-lg border-2 bg-white backdrop-blur-sm
          cursor-pointer transition-all duration-500 ease-out transform
          hover:scale-[1.02] hover:shadow-2xl hover:-translate-y-1
          ${
            selected
              ? "ring-4 ring-blue-400 ring-opacity-50 border-blue-500 bg-gradient-to-br from-blue-50 via-indigo-50 to-blue-100 shadow-blue-200"
              : "border-gray-200 hover:border-blue-300 "
          }
        ${isCompany ? "mb-4" : "ml-8 mb-3"}
        `}
        onClick={onClick}
      >
        {/* Selection indicator */}
        {selected && (
          <div className="absolute -top-3 -right-3 w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full flex items-center justify-center shadow-lg animate-pulse">
            <CheckCircle className="w-4 h-4 text-white" />
          </div>
        )}
        {/* Glow effect for selected items */}
        {selected && <div className="absolute inset-0 rounded-2xl bg-white -z-10"></div>}
        {/* Card content */}
        <div className="relative">{children}</div>
      </div>
    );
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 relative overflow-hidden flex flex-col">
      {/* Main content */}
      <div className="relative z-10 flex flex-col flex-1 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl w-full mx-auto flex flex-col flex-1">
          {/* Enhanced header section */}
          <div className="text-center space-y-6 pt-8 pb-8">
            <div className="inline-flex items-center justify-center">
              <img
                src={logo}
                alt="App Logo"
                className="w-18 h-18"
              />
            </div>
            <div className="space-y-4">
              <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-gray-800 via-blue-800 to-indigo-800 bg-clip-text text-transparent leading-tight">
                Choose Your Location
              </h1>
              <p className="text-lg text-gray-600 max-w-3xl mx-auto leading-relaxed">
                Select your company and the specific location where you'll be working.
              </p>
            </div>
          </div>
          {/* Enhanced cards grid */}
          <div className="flex items-start justify-center py-6 flex-1">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 max-w-7xl w-full">
              {companies?.map((company, companyIndex) => (
                <div
                  key={company.id}
                  className="animate-fade-in-up"
                  style={{ animationDelay: `${companyIndex * 150}ms` }}
                >
                  {/* Company Card */}
                  <CustomCard
                    selected={selectedCompanyId === company.id}
                    onClick={() => {
                      setSelectedCompanyId(company.id);
                      setSelectedLocationState(null);
                      handleLocationSelect(null);
                      toggleCompanyExpansion(company.id);
                    }}
                    isCompany={true}
                  >
                    <div className="space-y-4">
                      {/* Company header */}
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center shadow-lg">
                            <Building className="w-6 h-6 text-blue-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
                              Company
                            </p>
                            <p className="text-lg font-bold text-gray-900 truncate">
                              {company.name}
                            </p>
                          </div>
                        </div>
                        {/* Expand/Collapse button */}
                        <button className="flex-shrink-0 p-2  rounded-xl pointer-events-none">
                          {expandedCompanies.has(company.id) ? (
                            <ChevronDown className="w-5 h-5 text-gray-500" />
                          ) : (
                            <ChevronRight className="w-5 h-5 text-gray-500" />
                          )}
                        </button>
                      </div>
                      {/* Status indicator */}
                      <div className="flex items-center justify-between pt-2">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full animate-pulse shadow-lg"></div>
                          <span className="text-sm font-medium text-gray-600">
                            Active & Available
                          </span>
                        </div>
                        {selectedCompanyId === company.id && (
                          <div className="flex items-center gap-2 text-blue-600 font-medium text-sm">
                            <CheckCircle className="w-4 h-4" />
                            Selected
                          </div>
                        )}
                      </div>
                      <span className="text-gray-500 text-sm">
                        Please select a company and location to continue
                      </span>
                    </div>
                  </CustomCard>
                  {/* Locations under company */}
                  {expandedCompanies.has(company.id) && (
                    <div className="space-y-3 animate-slide-down">
                      {company.locations?.map((location, locationIndex) => (
                        <CustomCard
                          key={location.id}
                          selected={selectedLocationState?.id === location.id}
                          onClick={() => {
                            setSelectedCompanyId(company.id);
                            setSelectedLocationState(location);
                            handleLocationSelect(location);
                          }}
                          isLocation={true}
                        >
                          <div className="space-y-3">
                            {/* Location header */}
                            <div className="flex items-start gap-4">
                              <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center shadow-lg">
                                <MapPin className="w-5 h-5 text-blue-600" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
                                  Location
                                </p>
                                <p className="text-base font-bold text-gray-900 truncate">
                                  {location?.name}
                                </p>
                              </div>
                            </div>
                            {/* Location details */}
                            <div className="grid grid-cols-2 gap-3">
                              <div className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                                <div className="flex-shrink-0 w-6 h-6 bg-gradient-to-r from-emerald-100 to-green-100 rounded-lg flex items-center justify-center">
                                  <Users className="w-3 h-3 text-emerald-600" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                    Role
                                  </p>
                                  <p className="text-sm font-semibold text-gray-900 capitalize">
                                    {location?.roles[0] ?? "Staff"}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                                <div className="flex-shrink-0 w-6 h-6 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-lg flex items-center justify-center">
                                  <Building className="w-3 h-3 text-blue-600" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                    Company
                                  </p>
                                  <p className="text-sm font-semibold text-gray-900 truncate">
                                    {company.name}
                                  </p>
                                </div>
                              </div>
                            </div>
                            {/* Status indicator */}
                            <div className="flex items-center justify-end pt-2">
                              {selectedLocationState?.id === location.id && (
                                <div className="flex items-center gap-2 text-blue-600 font-medium text-xs">
                                  <CheckCircle className="w-3 h-3" />
                                  Selected
                                </div>
                              )}
                            </div>
                          </div>
                        </CustomCard>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
          {/* Enhanced action section */}
          <div className="flex items-center justify-end py-8">
            <Button
              onClick={handleContinueToDashboard}
              className="font-bold"
              disabled={!selectedLocationState || gettingSyncStatus || syncingLeads}
            >
              {!(gettingSyncStatus || syncingLeads) ? (
                <>
                  Continue to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
                </>
              ) : (
                <>
                  Setting up your Workspace
                  <div className="animate-spin rounded-full h-4 w-4 border-3 border-white border-t-transparent" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
      <style jsx>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(40px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes slide-down {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
          opacity: 0;
        }
        .animate-slide-down {
          animation: slide-down 0.5s ease-out forwards;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
}
