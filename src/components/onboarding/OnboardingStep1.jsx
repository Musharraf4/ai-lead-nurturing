import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { getSupabaseClient, handleErrorResponse } from "@/supabaseClient";

export const OnboardingStep1 = ({
  isAquilaEnabled,
  isAquilaLoading,
  isDisconnectingAquila,
  locationId,
  onNext,
}) => {
  const [automationData, setAutomationData] = useState(null);
  const [isDisablingAutomation, setIsDisablingAutomation] = useState(false);
  const [isFetchingAutomation, setIsFetchingAutomation] = useState(false);
  
  const fetchAutomation = async (locationId) => {
    if (!locationId) return;

    setIsFetchingAutomation(true);
    try {
      const { data, error } = await getSupabaseClient().functions.invoke(
        "fetch-automation-from-aquila",
        {
          body: { locationId },
        }
      );

      if (error) {
        handleErrorResponse(error, "fetch-automation-from-aquila");
        return;
      }

      const automations = Array.isArray(data?.data) ? data.data : [];

      const enabledAutomations = automations.filter(
        (item) => item.enabled === true
      );

      const hasEnabled = automations.some((item) => item.enabled === true);

      setAutomationData({
        hasEnabled,
        enabledAutomations,
      });
    } catch (err) {
      console.error("Error fetching automation from Aquila:", err);
    } finally {
      setIsFetchingAutomation(false);
    }
  };
  const handleDisableAquila = async () => {
    if (!automationData?.enabledAutomations || automationData.enabledAutomations.length === 0) {
      return;
    }

    setIsDisablingAutomation(true);
    try {
      // Wait for all disable operations to complete
      await Promise.all(
        automationData.enabledAutomations.map(async (automation) => {
          // Change enabled: true to enabled: false before sending
          const updatedAutomation = {
            ...automation,
            enabled: false,
          };

          await getSupabaseClient().functions.invoke(
            "disable-automation-from-aquila",
            {
              method: "POST",
              body: {
                automationId: automation.id,
                locationId: locationId,
                automationData: updatedAutomation,
              },
            }
          );
        })
      );

      // After all API calls complete successfully, fetch updated automation data
      await fetchAutomation(locationId);
    } catch (error) {
      console.error("Error disabling automation from Aquila:", error);
      handleErrorResponse(error, "disable-automation-from-aquila");
    } finally {
      setIsDisablingAutomation(false);
    }
  };
  useEffect(() => {
    if (locationId) {
      fetchAutomation(locationId);
    }
  }, []);
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Lead Enrichment Platform
        </h3>
        <p className="text-sm text-gray-600 mb-6">
        Great news! Lead enrichment is now available directly within the EFC platform. To avoid running enrichment in two places, please turn off the enrichment, i.e., the Automation feature in Aquila.
        </p>
      </div>

      <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
              <span className="text-indigo-600 font-semibold text-lg">A</span>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">Aquila Enrichment</h4>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-sm font-medium text-gray-900">
                Disable Aquila enrichment
              </div>
              {isFetchingAutomation && (
                <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>Loading automation status...</span>
                </div>
              )}
              {isDisablingAutomation && (
                <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>Please wait, we are disabling Aquila automations...</span>
                </div>
              )}
            </div>
            <div className="relative group inline-block">
              {isFetchingAutomation ? (
                <div className="flex items-center justify-center">
                  <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
                </div>
              ) : (
                <Switch
                  checked={!automationData?.hasEnabled ?? true}
                  disabled={
                    automationData?.hasEnabled === false ||
                    isAquilaLoading ||
                    isDisconnectingAquila ||
                    isDisablingAutomation ||
                    isFetchingAutomation
                  }
                  onCheckedChange={(checked) => {
                    // When user turns toggle ON (checked = true), disable Aquila
                    if (checked && automationData?.hasEnabled) {
                      handleDisableAquila();
                    }
                  }}
                />
              )}
              {automationData?.hasEnabled === true && !isFetchingAutomation && (
                <div className="absolute text-center bottom-full right-0 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-[99999] shadow-lg">
                  <span>Please disable the enrichment from Aquila</span>
                  <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-lg border border-gray-200 bg-white p-4">
          <div className="text-sm font-semibold text-gray-900">
            Quick guidance
          </div>
          <ul className="mt-2 list-disc pl-5 text-sm text-gray-600 space-y-1">
            <li>
              Turn off enrichment in your previous system first (to avoid
              running enrichment in two places).
            </li>
            <li>
              Continue to the next step to select the leads you want to include.
            </li>
            <li>
              Preview and customize the outreach template we've prepared for you.
            </li>
          </ul>
        </div>
      </div>

      <div className="flex justify-end gap-4 pt-4 border-t border-gray-200">
        <div className="relative group inline-block">
          <Button 
            onClick={onNext}
            disabled={automationData?.hasEnabled === true || isFetchingAutomation}
            className={automationData?.hasEnabled === true || isFetchingAutomation ? "cursor-not-allowed" : ""}
          >
            Next Step
          </Button>
          {automationData?.hasEnabled === true && !isFetchingAutomation && (
            <div className="absolute text-center bottom-full right-0 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-[99999] shadow-lg">
              <span>Please disable the enrichment from Aquila</span>
              <div className="absolute top-full right-4 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
