import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Dropdown from "@/components/ui/dropdown";
import { Input } from "@/components/ui/input";
import ChatMessagesSkeleton from "@/components/ui/skeletons/ChatMessagesSkeleton";
import { EnrichmentPipelineSkeleton } from "@/components/ui/skeletons/EnrichmentPipelineSkeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { queryClient } from "@/queryClient";
import {
  useGetEnrichmentPipelineQuery,
  useGetLeadsConversationQuery,
  useGetLeadsQuery,
  useMarkLeadAsReadMutation,
  useUpdateLeadsEnrichmentStatusMutation,
} from "@/services/leads";
import { useSelectedLocationStore } from "@/store/selectedLocation";
import {
  Check,
  CheckCircle2,
  Eye,
  Filter,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Send,
  User,
  UserCheck,
  UserPlus,
  XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "react-toastify";

function EnrichmentPipeline() {
  const [showLeadDetails, setShowLeadDetails] = useState(false);
  const [showAddLeadsDialog, setShowAddLeadsDialog] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [chatMessage, setChatMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [leadsSearchQuery, setLeadsSearchQuery] = useState("");
  const { selectedLocation } = useSelectedLocationStore();

  // Helper function to extract only the reply body (remove quoted content)
  const extractReplyBody = (htmlContent) => {
    if (!htmlContent) return "";

    // Create a temporary DOM element to parse HTML
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = htmlContent;

    // Remove all quoted content containers
    const quotedContainers = tempDiv.querySelectorAll(
      '.gmail_quote_container, .gmail_quote, blockquote'
    );
    quotedContainers.forEach((el) => {
      // Remove the entire container including its parent if it's a wrapper
      let toRemove = el;
      if (el.parentElement &&
        (el.parentElement.classList.contains('gmail_quote_container') ||
          el.parentElement.querySelector('.gmail_quote'))) {
        toRemove = el.parentElement;
      }
      toRemove.remove();
    });

    // Find and remove content starting from "On [date]... wrote:"
    const allTextNodes = [];
    const walker = document.createTreeWalker(
      tempDiv,
      NodeFilter.SHOW_TEXT,
      null
    );

    let textNode;
    while ((textNode = walker.nextNode())) {
      allTextNodes.push(textNode);
    }

    // Find the first node with "wrote:" pattern and remove everything from there
    for (const node of allTextNodes) {
      const text = node.textContent || "";
      if (text.match(/On\s+\w+,\s+\w+\s+\d+.*wrote:/i)) {
        // Find the parent element and remove it and all following siblings
        let element = node.parentElement;
        while (element && element !== tempDiv) {
          // Remove all following siblings
          let sibling = element.nextSibling;
          while (sibling) {
            const next = sibling.nextSibling;
            sibling.remove();
            sibling = next;
          }
          // Remove the element itself
          element.remove();
          break;
        }
        break;
      }
    }

    return tempDiv.innerHTML.trim();
  };
  const { data: leadsConversation, isLoading: isLeadsConversationLoading } =
    useGetLeadsConversationQuery({
      leadId: selectedLead?.id,
      locationId: selectedLocation?.id,
    });
  const [selectedPrograms, setSelectedPrograms] = useState([]);

  // Available programs for filtering
  const availablePrograms = [
    "Enterprise Sales",
    "Healthcare Outreach",
    "Startup Program",
    "E-commerce Growth",
    "Manufacturing Solutions",
  ];
  const { data: enrichmentPipeline, isLoading: isEnrichmentPipelineLoading } =
    useGetEnrichmentPipelineQuery({ locationId: selectedLocation?.id });

  const { data: leads, isLoading: isLeadsLoading } = useGetLeadsQuery({
    locationId: selectedLocation?.id,
    enrichmentStatus: true,
  });
  const {
    mutateAsync: updateLeadsEnrichmentStatus,
    isPending: isUpdatingLeadsEnrichmentStatus,
  } = useUpdateLeadsEnrichmentStatusMutation();
  const {
    mutateAsync: markLeadAsRead,
  } = useMarkLeadAsReadMutation();

  // Transform leads data for the table
  const transformedLeads = useMemo(() => {
    if (!leads) return [];
    return (
      leads?.flatMap((lead) =>
        lead?.payload?.map((item) => ({
          id: item?.id,
          name: `${item?.firstName || ""} ${item?.lastName || ""}`.trim(),
          email: item?.eMail || "--",
          status: item?.status || "--",
        }))
      ) || []
    );
  }, [leads]);

  // Filter leads based on search query
  const filteredLeads = useMemo(() => {
    if (!leadsSearchQuery.trim()) return transformedLeads;

    const query = leadsSearchQuery.toLowerCase().trim();
    return transformedLeads.filter((lead) => {
      const nameMatch = lead.name.toLowerCase().includes(query);
      const emailMatch = lead.email.toLowerCase().includes(query);
      return nameMatch || emailMatch;
    });
  }, [transformedLeads, leadsSearchQuery]);

  const handleToggleLead = (leadId) => {
    setSelectedLeads((prev) =>
      prev.includes(leadId)
        ? prev.filter((id) => id !== leadId)
        : [...prev, leadId]
    );
  };

  const handleSelectAll = () => {
    const filteredIds = filteredLeads.map((lead) => lead.id);
    const allFilteredSelected = filteredIds.every((id) =>
      selectedLeads.includes(id)
    );

    if (allFilteredSelected) {
      setSelectedLeads((prev) =>
        prev.filter((id) => !filteredIds.includes(id))
      );
    } else {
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

  const handleAddLeads = async () => {
    if (!selectedLocation?.id || selectedLeads.length === 0) return;

    const payload = {
      locationId: selectedLocation?.id,
      leadIds: selectedLeads,
    };

    try {
      await updateLeadsEnrichmentStatus(payload);
      queryClient.invalidateQueries({ queryKey: ["enrichment-pipeline"] });
      queryClient.invalidateQueries({ queryKey: ["get-leads"] });
      setShowAddLeadsDialog(false);
      setSelectedLeads([]);
      setLeadsSearchQuery("");
    } catch (error) {
      toast.error(error.message || "Unable to add leads to enrichment");
    }
  };

  // Map API response directly to columns
  const categorizedLeads = useMemo(() => {
    if (!enrichmentPipeline) {
      return {
        leads: [],
        firstTpLeads: [],
        secondTpLeads: [],
        thirdTpLeads: [],
        notInterestedLeads: [],
        partialEnrichment: [],
        enrichmentCompleted: [],
      };
    }

    // Simply return the API response as-is - backend handles all categorization
    return {
      leads: enrichmentPipeline?.leads || [],
      firstTpLeads: enrichmentPipeline?.firstTpLeads || [],
      secondTpLeads: enrichmentPipeline?.secondTpLeads || [],
      thirdTpLeads: enrichmentPipeline?.thirdTpLeads || [],
      notInterestedLeads: enrichmentPipeline?.notInterestedLeads || [],
      partialEnrichment: enrichmentPipeline?.partialEnrichment || [],
      enrichmentCompleted: enrichmentPipeline?.enrichmentCompleted || [],
    };
  }, [enrichmentPipeline]);

  // Filter leads based on search term
  const filterLeads = (leads) => {
    if (!searchTerm.trim()) return leads;

    const searchLower = searchTerm.toLowerCase();
    return leads.filter((lead) => {
      const fullName = `${lead.firstName || ""} ${lead.lastName || ""
        }`.toLowerCase();
      const email = (lead.eMail || "").toLowerCase();
      const company = (lead.company || "").toLowerCase();
      const reference = (lead.reference || "").toLowerCase();

      return (
        fullName.includes(searchLower) ||
        email.includes(searchLower) ||
        company.includes(searchLower) ||
        reference.includes(searchLower)
      );
    });
  };

  const stages = [
    {
      id: "leads",
      title: "Leads",
      description: "To be enriched",
      color: "bg-blue-500",
      icon: UserPlus,
      leads: filterLeads(categorizedLeads.leads),
    },
    {
      id: "firstTpLeads",
      title: "First Touch Point Sent",
      description: "Initial outreach completed",
      color: "bg-purple-500",
      icon: Mail,
      leads: filterLeads(categorizedLeads.firstTpLeads),
    },
    {
      id: "secondTpLeads",
      title: "Second Touch Point Sent",
      description: "Follow-up communication sent",
      color: "bg-orange-500",
      icon: MessageCircle,
      leads: filterLeads(categorizedLeads.secondTpLeads),
    },
    {
      id: "thirdTpLeads",
      title: "Third Touch Point Sent",
      description: "Follow-up communication sent",
      color: "bg-blue-500",
      icon: MessageCircle,
      leads: filterLeads(categorizedLeads.thirdTpLeads),
    },
    {
      id: "partialEnrichment",
      title: "Partial Enrichment",
      description: "Enrichment in progress",
      color: "bg-cyan-500",
      icon: RefreshCw,
      leads: filterLeads(categorizedLeads.partialEnrichment),
    },
    {
      id: "enrichmentCompleted",
      title: "Enrichment Completed",
      description: "Full enrichment data available",
      color: "bg-green-500",
      icon: CheckCircle2,
      leads: filterLeads(categorizedLeads.enrichmentCompleted),
    },
    {
      id: "notInterestedLeads",
      title: "Not Interested",
      description: "Leads not interested",
      color: "bg-red-500",
      icon: XCircle,
      leads: filterLeads(categorizedLeads.notInterestedLeads),
    },
  ];

  const LeadCard = ({ lead, stageId, onMarkAsRead }) => {
    const showEyeIcon = [
      "firstTpLeads",
      "secondTpLeads",
      "thirdTpLeads",
      "notInterestedLeads",
      "partialEnrichment",
      "enrichmentCompleted",
    ].includes(stageId);

    // Convert bg color to border color and determine if should highlight
    const shouldHighlight = stageId !== "leads" && lead.is_read === false;
    const borderWidthClass = shouldHighlight ? "border-2" : "border";

    const handleEyeIconClick = async () => {
      // Open dialog
      setSelectedLead(lead);
      setShowLeadDetails(true);
      // Mark as read if unread
      if (lead.is_read === false && onMarkAsRead) {
        try {
          // Optimistically update the cache
          queryClient.setQueryData(
            ["enrichment-pipeline", selectedLocation?.id],
            (oldData) => {
              if (!oldData) return oldData;

              // Helper function to update is_read in an array
              const updateLeadInArray = (leadsArray) => {
                return leadsArray.map((item) =>
                  item.id === lead.id ? { ...item, is_read: true } : item
                );
              };

              // Update all lead arrays
              return {
                ...oldData,
                leads: updateLeadInArray(oldData.leads || []),
                firstTpLeads: updateLeadInArray(oldData.firstTpLeads || []),
                secondTpLeads: updateLeadInArray(oldData.secondTpLeads || []),
                thirdTpLeads: updateLeadInArray(oldData.thirdTpLeads || []),
                notInterestedLeads: updateLeadInArray(
                  oldData.notInterestedLeads || []
                ),
                partialEnrichment: updateLeadInArray(
                  oldData.partialEnrichment || []
                ),
                enrichmentCompleted: updateLeadInArray(
                  oldData.enrichmentCompleted || []
                ),
              };
            }
          );

          await onMarkAsRead({ lead_id: lead.id });
        } catch (error) {
          // Revert on error
          queryClient.invalidateQueries({
            queryKey: ["enrichment-pipeline", selectedLocation?.id],
          });
          toast.error(error.message || "Failed to mark lead as read");
        }
      }
    };

    return (
      <div className={`bg-white rounded-2xl ${borderWidthClass} ${shouldHighlight ? "border-primary shadow-sm" : "border-gray-200"} p-3 group`}>
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-gray-900 text-base transition-colors mb-1">
                {lead.firstName} {lead.lastName}
              </h4>
              {showEyeIcon && (
                <button
                  onClick={handleEyeIconClick}
                  className="p-2 cursor-pointer text-gray-400 hover:text-primary hover:bg-blue-50 rounded-lg transition-all duration-200"
                  title="View Conversation"
                >
                  <Eye className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="flex items-center text-sm text-gray-600 mb-1 max-w-60">
              <Mail className="w-3 h-3 mr-1 shrink-0" />
              <span className="truncate">{lead.eMail || "No email"}</span>
            </div>
            <div className="flex items-center text-sm text-gray-600 mb-1 max-w-60">
              <Phone className="w-3 h-3 mr-1 shrink-0" />
              <span className="truncate">
                {lead.telephoneMobile ||
                  lead.telephoneHome ||
                  lead.telephoneWork ||
                  lead.phone ||
                  "No phone"}
              </span>
            </div>
            <div className="flex items-center text-sm text-gray-600 mb-1 max-w-60">
              <UserCheck className="w-4 h-4 mr-1 shrink-0" />
              <span className="truncate">
                {lead.reference || "Not assigned"}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      {/* Header */}
      <div className="flex sm:items-center justify-between flex-col sm:flex-row gap-2 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Enrichment Pipeline
        </h1>
        <div className="flex gap-4 flex-col sm:flex-row">
          {/* Search Input */}
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Program Filter Dropdown */}
          <div>
            <Dropdown
              disabled
              items={[
                ...availablePrograms.map((program) => ({
                  label: program,
                  icon: selectedPrograms.includes(program)
                    ? Check
                    : "placeholder",
                  onClick: () => {
                    if (selectedPrograms.includes(program)) {
                      setSelectedPrograms(
                        selectedPrograms.filter((p) => p !== program)
                      );
                    } else {
                      setSelectedPrograms([...selectedPrograms, program]);
                    }
                  },
                })),
                ...(selectedPrograms.length > 0
                  ? [
                    {
                      label: "Clear all",
                      onClick: () => setSelectedPrograms([]),
                    },
                  ]
                  : []),
              ]}
            >
              <Filter className="w-4 h-4 mr-2" />
              Programs{" "}
              {selectedPrograms.length > 0 && `(${selectedPrograms.length})`}
            </Dropdown>
          </div>
        </div>
      </div>
      {/* Filters */}

      {/* Pipeline Stages */}
      {isEnrichmentPipelineLoading || isLeadsConversationLoading ? (
        <EnrichmentPipelineSkeleton />
      ) : (
        <div className="relative">
          <div className="flex overflow-x-auto space-x-2 scrollbar-hide">
            {stages.map((stage) => {
              const StageIcon = stage.icon;
              return (
                <div
                  key={stage.id}
                  className="flex-shrink-0 w-70 bg-gradient-to-br from-gray-50 to-white rounded-2xl p-2 border shadow-sm"
                >
                  {/* Stage Header */}
                  <div className="flex items-center justify-between mb-6 pt-2">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`p-2 rounded-xl ${stage.color} text-white shadow-md`}
                      >
                        <StageIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 text-sm">
                          {stage.title}
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">
                          {stage.description}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {stage.id === "leads" && (
                        <button
                          onClick={() => setShowAddLeadsDialog(true)}
                          aria-label="Click to add more leads to pipeline"
                          className="p-1.5 bg-gray-100 text-gray-600 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                          title="Click to add more leads to pipeline"
                        >
                          <Plus className="w-6 h-6" />
                        </button>
                      )}
                      <span className="inline-flex items-center justify-center w-8 h-8 text-xs font-bold text-gray-600 bg-white border border-gray-300 rounded-full shadow-sm">
                        {stage.leads.length}
                      </span>
                    </div>
                  </div>
                  {stage.leads.length === 0 ? (
                    <div className="text-center py-12 text-gray-400 h-[calc(100vh-21rem)]">
                      <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <StageIcon className="w-8 h-8" />
                      </div>
                      {/* TODO: will get changed later */}
                      {!(
                        stage.id === "enrichmentCompleted"
                      ) && (
                          <p className="text-sm font-medium">
                            No leads in this stage
                          </p>
                        )}
                      {stage.id === "enrichmentCompleted" ? (
                        <p className="text-sm mt-1">Feature in progress</p>
                      ) : (
                        <p className="text-xs mt-1">
                          Leads will appear here as they progress
                        </p>
                      )}
                    </div>
                  ) : (
                    <>
                      {/* Leads */}
                      <div className="space-y-2 h-[calc(100vh-21rem)] overflow-y-auto px-2">
                        {stage.leads.map((lead) => (
                          <LeadCard
                            key={lead.id}
                            lead={lead}
                            stageId={stage.id}
                            onMarkAsRead={markLeadAsRead}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Conversation Dialog */}
      <Dialog open={showLeadDetails} onOpenChange={setShowLeadDetails}>
        <DialogContent className="w-[95vw] max-w-6xl mx-auto rounded-2xl overflow-hidden h-[95vh] p-0">
          <div className="flex flex-col h-full bg-white">
            {/* Header */}
            <DialogHeader className="flex flex-row items-center justify-between px-6 py-4 bg-white border-b border-gray-200 shadow-sm">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/80 rounded-full flex items-center justify-center shadow-md">
                  <User className="w-6 h-6 text-white" />
                </div>
                <div>
                  <DialogTitle className="text-xl font-semibold text-gray-900">
                    {selectedLead?.firstName} {selectedLead?.lastName}
                  </DialogTitle>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {selectedLead?.eMail || "No email"}
                  </p>
                </div>
              </div>
              <DialogClose
                onClick={() => setShowLeadDetails(false)}
                className="cursor-pointer text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <XCircle className="w-6 h-6" />
              </DialogClose>
            </DialogHeader>

            {/* Main Content */}
            <div className="flex-1 flex md:flex-row flex-col overflow-hidden">
              {/* Left Side - Lead Info */}
              <div className="w-full md:w-80 lg:w-96 md:border-r border-gray-200 bg-white p-6 overflow-y-auto shadow-sm">
                <div className="space-y-6">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">
                      Lead Information
                    </h4>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Location:</span>
                        <span className="font-semibold text-sm">
                          {selectedLead?.location?.name || "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Reference:</span>
                        <span className="font-semibold text-sm">
                          {selectedLead?.reference || "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Status:</span>
                        <span className="font-semibold text-sm capitalize">
                          {selectedLead?.status || "N/A"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Gender:</span>
                        <span className="font-semibold text-sm">
                          {selectedLead?.gender || "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">
                      Contact Details
                    </h4>
                    <div className="space-y-2 gap-2">
                      <div className="flex flex-col gap-2">
                        <span className="text-gray-500">Phone:</span>
                        <span className="font-semibold text-sm">
                          {selectedLead?.telephoneMobile ||
                            selectedLead?.telephoneHome ||
                            "No phone"}
                        </span>
                      </div>
                      <div className="flex flex-col gap-2">
                        <span className="text-gray-500">Email:</span>
                        <span className="font-semibold text-sm">
                          {selectedLead?.eMail || "No email"}
                        </span>
                      </div>
                      {selectedLead?.address1 && (
                        <div className="flex flex-col gap-2">
                          <span className="text-gray-500">Address:</span>
                          <span className="font-semibold text-sm">
                            {selectedLead.address1}, {selectedLead.town}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {selectedLead?.enrichmentData && (
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-3">
                        Enrichment Data
                      </h4>
                      <div className="space-y-2">
                        {selectedLead.enrichmentData.companySize && (
                          <div className="flex justify-between">
                            <span className="text-gray-500 text-sm">Size:</span>
                            <span className="font-semibold text-sm">
                              {selectedLead.enrichmentData.companySize}
                            </span>
                          </div>
                        )}
                        {selectedLead.enrichmentData.industry && (
                          <div className="flex justify-between">
                            <span className="text-gray-500 text-sm">
                              Industry:
                            </span>
                            <span className="font-semibold text-sm">
                              {selectedLead.enrichmentData.industry}
                            </span>
                          </div>
                        )}
                        {selectedLead.enrichmentData.location && (
                          <div className="flex justify-between">
                            <span className="text-gray-500 text-sm">
                              Location:
                            </span>
                            <span className="font-semibold text-sm">
                              {selectedLead.enrichmentData.location}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Side - Chat */}
              <div className="flex-1 flex flex-col bg-white">
                {/* Chat Messages */}
                {isLeadsConversationLoading ? (
                  <ChatMessagesSkeleton />
                ) : (
                  <div className="flex-1 overflow-y-auto px-4 md:px-6 py-6 space-y-3">
                    {selectedLead && leadsConversation?.length > 0 ? (
                      leadsConversation?.map((conversation) => {
                        const messages = [];

                        // TP1 - System email (right side)
                        if (conversation.tp_1_email_by_system) {
                          messages.push({
                            id: `${conversation.id}-tp1-system`,
                            content: conversation.tp_1_email_by_system,
                            type: "system",
                            touchPoint: "TP1",
                            timestamp: conversation.created_at,
                          });
                        }

                        // TP1 - User email (left side) - extract only reply body
                        if (conversation.tp_1_email) {
                          messages.push({
                            id: `${conversation.id}-tp1-user`,
                            content: extractReplyBody(conversation.tp_1_email),
                            type: "user",
                            touchPoint: "TP1",
                            timestamp: conversation.created_at,
                          });
                        }

                        // TP2 - System email (right side)
                        if (conversation.tp_2_email_by_system) {
                          messages.push({
                            id: `${conversation.id}-tp2-system`,
                            content: conversation.tp_2_email_by_system,
                            type: "system",
                            touchPoint: "TP2",
                            timestamp: conversation.created_at,
                          });
                        }

                        // TP2 - User email (left side) - extract only reply body
                        if (conversation.tp_2_email) {
                          messages.push({
                            id: `${conversation.id}-tp2-user`,
                            content: extractReplyBody(conversation.tp_2_email),
                            type: "user",
                            touchPoint: "TP2",
                            timestamp: conversation.created_at,
                          });
                        }

                        // TP3 - System email (right side)
                        if (conversation.tp_3_email_by_system) {
                          messages.push({
                            id: `${conversation.id}-tp3-system`,
                            content: conversation.tp_3_email_by_system,
                            type: "system",
                            touchPoint: "TP3",
                            timestamp: conversation.created_at,
                          });
                        }

                        // TP3 - User email (left side) - extract only reply body
                        if (conversation.tp_3_email) {
                          messages.push({
                            id: `${conversation.id}-tp3-user`,
                            content: extractReplyBody(conversation.tp_3_email),
                            type: "user",
                            touchPoint: "TP3",
                            timestamp: conversation.created_at,
                          });
                        }

                        return messages.map((message) => (
                          <div
                            key={message.id}
                            className={`flex ${message.type === "system"
                              ? "justify-end"
                              : "justify-start"
                              } mb-1`}
                          >
                            <div
                              className={`max-w-[70%] md:max-w-[65%] px-4 py-2.5 rounded-lg shadow-sm ${message.type === "system"
                                ? "bg-blue-500 text-white rounded-br-none"
                                : "bg-white text-gray-900 rounded-bl-none border border-gray-200"
                                }`}
                            >
                              <div
                                className={`text-sm leading-relaxed ${message.type === "system" ? "text-white" : "text-gray-900"
                                  } [&_p]:mb-2 [&_p:last-child]:mb-0 [&_a]:underline [&_a]:opacity-90 [&_strong]:font-semibold`}
                                style={{
                                  wordBreak: "break-word",
                                }}
                                dangerouslySetInnerHTML={{ __html: message.content }}
                              />
                              <div className={`flex items-center justify-end gap-2 mt-2 pt-1.5 ${message.type === "system" ? "text-blue-100" : "text-gray-500"
                                }`}>
                                {message.timestamp && (
                                  <span className="text-[10px]">
                                    {new Date(message.timestamp).toLocaleDateString('en-US', {
                                      month: 'numeric',
                                      day: 'numeric',
                                      year: 'numeric'
                                    })}
                                  </span>
                                )}
                                <span className="text-[10px] font-medium">
                                  {message.touchPoint}
                                </span>
                              </div>
                            </div>
                          </div>
                        ));
                      }).flat()
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <div className="text-center text-gray-500">
                          <MessageCircle className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                          <p className="text-sm font-medium">No conversation history available</p>
                          <p className="text-xs text-gray-400 mt-1">Messages will appear here</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Chat Input */}
                <div className="border-t border-gray-200 bg-white px-4 py-3">
                  <div className="flex items-center space-x-3">
                    <div className="flex-1 relative group">
                      <Input
                        type="text"
                        value={chatMessage}
                        onChange={(e) => setChatMessage(e.target.value)}
                        placeholder="Type your message..."
                        disabled={true}
                        className="cursor-not-allowed opacity-50 rounded-full bg-gray-100 border-gray-200 focus:ring-0"
                      />
                      {/* Tooltip */}
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                        Feature under development
                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        // Placeholder for send functionality
                        setChatMessage("");
                      }}
                      disabled={true}
                      className="p-2.5 bg-gray-200 text-gray-400 rounded-full cursor-not-allowed transition-colors hover:bg-gray-300"
                      title="Feature under development"
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Leads Dialog */}
      <Dialog open={showAddLeadsDialog} onOpenChange={setShowAddLeadsDialog}>
        <DialogContent className="w-[95vw] max-w-4xl mx-auto rounded-2xl overflow-auto max-h-[90vh]">
          <DialogHeader className="p-6 border-b border-gray-200">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <DialogTitle className="text-2xl font-semibold text-gray-900">
                  Add Leads to Enrichment
                </DialogTitle>
                <p className="text-sm text-gray-500 mt-1">
                  Select leads to add to the enrichment pipeline
                </p>
              </div>
              <DialogClose
                onClick={() => {
                  setShowAddLeadsDialog(false);
                  setSelectedLeads([]);
                  setLeadsSearchQuery("");
                }}
                className="cursor-pointer text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <XCircle className="w-6 h-6" />
              </DialogClose>
            </div>
          </DialogHeader>

          <div className="p-6">
            {isLeadsLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : transformedLeads.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <p>
                  No leads available.It looks you have already added all leads
                  to the pipeline.
                </p>
              </div>
            ) : (
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                {/* Search Input */}
                <div className="bg-white px-4 py-3 border-b border-gray-200">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      type="text"
                      placeholder="Search by name or email..."
                      value={leadsSearchQuery}
                      onChange={(e) => setLeadsSearchQuery(e.target.value)}
                      className="pl-10 max-w-sm"
                    />
                  </div>
                </div>

                <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={
                          filteredLeads.length > 0 &&
                          filteredLeads.every((lead) =>
                            selectedLeads.includes(lead.id)
                          )
                        }
                        onChange={handleSelectAll}
                        className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                      />
                      <span className="text-sm font-medium text-gray-700">
                        Select All (
                        {
                          filteredLeads.filter((lead) =>
                            selectedLeads.includes(lead.id)
                          ).length
                        }{" "}
                        of {filteredLeads.length})
                        {leadsSearchQuery &&
                          ` (${transformedLeads.length} total)`}
                      </span>
                    </label>
                  </div>
                </div>

                <div className="max-h-[400px] overflow-y-auto p-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50">
                        <TableHead className="w-12"></TableHead>
                        <TableHead className="font-semibold">Name</TableHead>
                        <TableHead className="font-semibold">Email</TableHead>
                        <TableHead className="font-semibold">Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredLeads.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={4}
                            className="text-center py-8 text-gray-500"
                          >
                            No leads found matching "{leadsSearchQuery}"
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredLeads.map((lead) => (
                          <TableRow key={lead.id} className="hover:bg-gray-50">
                            <TableCell>
                              <input
                                type="checkbox"
                                checked={selectedLeads.includes(lead.id)}
                                onChange={() => handleToggleLead(lead.id)}
                                className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary cursor-pointer"
                              />
                            </TableCell>
                            <TableCell className="font-medium text-gray-900">
                              {lead.name || "--"}
                            </TableCell>
                            <TableCell className="text-gray-600">
                              {lead.email}
                            </TableCell>
                            <TableCell>
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                                {lead.status}
                              </span>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-4 pt-4 border-t border-gray-200 mt-6">
              <Button
                variant="outline"
                onClick={() => {
                  setShowAddLeadsDialog(false);
                  setSelectedLeads([]);
                  setLeadsSearchQuery("");
                }}
              >
                Cancel
              </Button>
              <Button
                disabled={
                  selectedLeads.length === 0 || isUpdatingLeadsEnrichmentStatus
                }
                onClick={handleAddLeads}
              >
                {isUpdatingLeadsEnrichmentStatus ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Adding...
                  </>
                ) : (
                  `Add ${selectedLeads.length > 0 ? `(${selectedLeads.length})` : ""
                  } Leads`
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default EnrichmentPipeline;
