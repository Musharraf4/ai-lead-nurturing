import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { queryClient } from "@/queryClient";
import authService from "@/services/authservice";
import {
  useGetAquilaConnectionQuery,
  useDisconnectAquilaMutation,
  useGetLeadsQuery,
  useUpdateLeadsEnrichmentStatusMutation,
} from "@/services/leads";
import { useActivateTemplateMutation, useGetTemplatesQuery } from "@/services/templates";
import { useSelectedLocationStore } from "@/store/selectedLocation";
import { XCircle } from "lucide-react";
import { useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { useNavigate } from "react-router-dom";
import { ROUTE_ENRICHMENT_PIPELINE, ROUTE_OUTREACH_TEMPLATES } from "@/routes";
import { OnboardingStep1 } from "./onboarding/OnboardingStep1";
import { OnboardingStep2 } from "./onboarding/OnboardingStep2";
import { OnboardingStep3 } from "./onboarding/OnboardingStep3";

export const Onboarding = ({ open, onOpenChange, isRequired = false }) => {
  const [step, setStep] = useState(1);
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const { selectedLocation, setSelectedLocation } = useSelectedLocationStore();
  const navigate = useNavigate();
  const { mutateAsync: activateTemplate, isPending: isActivating } =
  useActivateTemplateMutation();
  const { data: aquilaConnection, isLoading: isAquilaLoading } = useGetAquilaConnectionQuery({
    locationId: selectedLocation?.id,
  });
  const { mutateAsync: disconnectAquila, isPending: isDisconnectingAquila } =
    useDisconnectAquilaMutation();
  const { mutateAsync: updateLeadsEnrichmentStatus, isPending: isUpdatingLeadsEnrichmentStatus } = useUpdateLeadsEnrichmentStatusMutation();

  const { data: leads, isLoading: isLeadsLoading } = useGetLeadsQuery({
    locationId: selectedLocation?.id,
    enrichmentStatus: true,
  });

  const { data: templatesData, isLoading: isTemplatesLoading } = useGetTemplatesQuery({
    locationId: selectedLocation?.id,
  });

  // Transform leads data for the table
  const transformedLeads = useMemo(() => {
    if (!leads) return [];
    return leads?.flatMap((lead) =>
      lead?.payload?.map((item) => ({
        id: item?.id,
        name: `${item?.firstName || ''} ${item?.lastName || ''}`.trim(),
        email: item?.eMail || '--',
        status: item?.status || '--',
      }))
    ) || [];
  }, [leads]);

  // Filter leads based on search query
  const filteredLeads = useMemo(() => {
    if (!searchQuery.trim()) return transformedLeads;

    const query = searchQuery.toLowerCase().trim();
    return transformedLeads.filter((lead) => {
      const nameMatch = lead.name.toLowerCase().includes(query);
      const emailMatch = lead.email.toLowerCase().includes(query);
      return nameMatch || emailMatch;
    });
  }, [transformedLeads, searchQuery]);

  const isAquilaEnabled = !!aquilaConnection;

  const handleEnableAquila = () => {
    const authUrl = authService.getAuthorizationUrl();
    window.location.href = authUrl;
  };

  const handleDisableAquila = async () => {
   console.log('in the ufncation')
  };

  const handleNext = () => {
    if (step === 1) setStep(2);
    else if (step === 2) setStep(3);
  };

  const handleGoToTemplates = () => {
    onOpenChange(false);
    navigate(ROUTE_OUTREACH_TEMPLATES);
    // Store flag to show tooltip on templates page
    sessionStorage.setItem("showTemplateTooltip", "true");
  };

  const handleToggleLead = (leadId) => {
    setSelectedLeads((prev) =>
      prev.includes(leadId)
        ? prev.filter((id) => id !== leadId)
        : [...prev, leadId]
    );
  };

  const handleFinishLater = () => {
    onOpenChange(false);
    setSelectedLocation({ ...selectedLocation, is_synced: true });
    setStep(1);
    setSelectedLeads([]);
    setSearchQuery("");
  };

  const handleSelectAll = () => {
    const filteredIds = filteredLeads.map((lead) => lead.id);
    const allFilteredSelected = filteredIds.every((id) => selectedLeads.includes(id));

    if (allFilteredSelected) {
      // Deselect all filtered leads
      setSelectedLeads((prev) => prev.filter((id) => !filteredIds.includes(id)));
    } else {
      // Select all filtered leads
      setSelectedLeads((prev) => {
        const newSelection = [...prev];
        filteredIds.forEach((id) => {
          if (!newSelection.includes(id)) {
            newSelection.push(id);
          }
        });
        return newSelection;
      });
    }
  };

  const handleFinish = async (template) => {
    if (step === 2) {
      // Step 2: Update leads enrichment status
      if (!selectedLocation?.id) return;
      const payload = {
        locationId: selectedLocation?.id,
        leadIds: selectedLeads,
      };
      await updateLeadsEnrichmentStatus(payload, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["get-leads"] });
          setStep(3);
        },
        onError: (error) => {
          toast.error(error.message || "Unable to update leads enrichment status");
        },
      });
    } else if (step === 3) {
      // Step 3: Complete onboarding
      if (!template?.id) {
        toast.error("Template not found");
        return;
      }
      
      await activateTemplate(
        { template_id: template.id, location_id: selectedLocation.id },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["get-templates", selectedLocation.id] });
            setSelectedLocation({ ...selectedLocation, is_synced: true });
            onOpenChange(false);
            setStep(1);
            setSelectedLeads([]);
            setSearchQuery("");
            navigate(ROUTE_ENRICHMENT_PIPELINE);
          },
          onError: (error) => {
            toast.error(error.message || "Unable to activate template");
          },
        }
      );
    }
  };

  const handleDialogClose = () => {
    // Prevent closing if required and not completed
    if (isRequired && step === 2 && selectedLeads.length === 0) {
      return;
    }
    if (!isRequired) {
      onOpenChange(false);
      setStep(1);
      setSelectedLeads([]);
      setSearchQuery("");
    }
  };

  const handleStep3Back = () => {
    setSelectedLocation({ ...selectedLocation, is_synced: true });
    onOpenChange(false);
    setStep(1);
    setSelectedLeads([]);
    setSearchQuery("");
    navigate(ROUTE_OUTREACH_TEMPLATES);
  };
  return (
    <Dialog
      open={open}
      onOpenChange={isRequired ? () => { } : handleDialogClose}
    >
      <DialogContent
        className="w-[95vw] max-w-4xl mx-auto rounded-2xl overflow-auto max-h-[90vh] min-h-[680px] flex flex-col"
        onClick={(e) => {
          // Prevent closing when clicking outside if required
          if (isRequired) {
            e.stopPropagation();
          }
        }}
      >
        <DialogHeader className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center justify-between gap-2">
                <DialogTitle className="text-2xl font-semibold text-gray-900">
                  Welcome to the EFC Lead Nurturing System
                </DialogTitle>
                {/* {step === 1 && <span onClick={() => setStep(2)} className="text-sm text-gray-500 cursor-pointer">Skip</span>}
                {step === 2 && <span onClick={() => setStep(3)} className="text-sm text-gray-500 cursor-pointer">Skip</span>} */}
              </div>
              <p className="text-sm text-gray-600 mt-2">
                Let’s quickly set a few things up so you can start syncing leads and launching outreach.
              </p>
              <p className="text-sm text-gray-500 mt-1">
                {step === 1
                  ? "Step 1 of 3: Switch lead enrichment to EFC"
                  : step === 2
                  ? "Step 2 of 3: Choose leads to include"
                  : "Step 3 of 3: Set up outreach templates"}
              </p>
            </div>
            {!isRequired && (
              <DialogClose
                onClick={handleDialogClose}
                className="cursor-pointer text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <XCircle className="w-6 h-6" />
              </DialogClose>
            )}
          </div>

          {/* Progress indicator */}
          <div className="flex items-center gap-2 mt-4">
            <div
              className={`h-2 flex-1 rounded-full ${step >= 1 ? "bg-primary" : "bg-gray-200"
                }`}
            />
            <div
              className={`h-2 flex-1 rounded-full ${step >= 2 ? "bg-primary" : "bg-gray-200"
                }`}
            />
            <div
              className={`h-2 flex-1 rounded-full ${step >= 3 ? "bg-primary" : "bg-gray-200"
                }`}
            />
          </div>
        </DialogHeader>

        <div className="p-6 flex-1">
          {step === 1 ? (
            <OnboardingStep1
              isAquilaEnabled={isAquilaEnabled}
              isAquilaLoading={isAquilaLoading}
              isDisconnectingAquila={isDisconnectingAquila}
              locationId={selectedLocation?.id}
              onDisableAquila={handleDisableAquila}
              onEnableAquila={handleEnableAquila}
              onNext={handleNext}
            />
          ) : step === 2 ? (
            <OnboardingStep2
              leads={filteredLeads}
              totalLeads={transformedLeads.length}
              searchQuery={searchQuery}
              selectedLeads={selectedLeads}
              isLeadsLoading={isLeadsLoading}
              isUpdatingLeadsEnrichmentStatus={isUpdatingLeadsEnrichmentStatus}
              onSearchChange={setSearchQuery}
              onToggleLead={handleToggleLead}
              onSelectAll={handleSelectAll}
              onBack={() => setStep(1)}
              onNext={handleFinish}
            />
          ) : (
            <OnboardingStep3
              templatesData={templatesData}
              isTemplatesLoading={isTemplatesLoading}
              onGoToTemplates={handleGoToTemplates}
              onBack={handleStep3Back}
              onFinish={handleFinish}
              onFinishLater={handleFinishLater}
              selectedLocation={selectedLocation}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
