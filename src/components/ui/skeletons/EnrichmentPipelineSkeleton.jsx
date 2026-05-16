import React from "react";
import { CheckCircle2, Mail, MessageCircle, RefreshCw, UserPlus, XCircle } from "lucide-react";

export const EnrichmentPipelineSkeleton = () => {
  const stages = [
    {
      id: "leads",
      title: "Leads",
      description: "To be enriched",
      color: "bg-blue-500",
      icon: UserPlus,
    },
    {
      id: "firstTpLeads",
      title: "First Touch Point Sent",
      description: "Initial outreach completed",
      color: "bg-purple-500",
      icon: Mail,
    },
    {
      id: "secondTpLeads",
      title: "Second Touch Point Sent",
      description: "Follow-up communication sent",
      color: "bg-orange-500",
      icon: MessageCircle,
    },
    {
      id: "partialEnrichment",
      title: "Partial Enrichment",
      description: "Enrichment in progress",
      color: "bg-cyan-500",
      icon: RefreshCw,
    },
    {
      id: "enrichmentCompleted",
      title: "Enrichment Completed",
      description: "Full enrichment data available",
      color: "bg-green-500",
      icon: CheckCircle2,
    },
    {
      id: "notInterestedLeads",
      title: "Not Interested",
      description: "Leads not interested",
      color: "bg-red-500",
      icon: XCircle,
    },
  ];

  return (
    <div className="relative">
      <div className="flex overflow-x-auto space-x-2 scrollbar-hide">
        {stages.map((stage) => {
          const StageIcon = stage.icon;
          return (
            <div
              key={stage.id}
              className="flex-shrink-0 w-70 bg-gradient-to-br from-gray-50 to-white rounded-2xl p-2 border shadow-sm"
            >
              {/* Stage Header - Show real content, only skeleton the count */}
              <div className="flex items-center justify-between mb-6 pt-2">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-xl ${stage.color} text-white shadow-md`}>
                    <StageIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm">{stage.title}</h3>
                    <p className="text-xs text-gray-500 mt-1">{stage.description}</p>
                  </div>
                </div>
                {/* Only skeleton the count */}
                <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse" />
              </div>

              {/* Leads Skeleton - Only skeleton the cards */}
              <div className="space-y-2 h-[calc(100vh-21rem)] overflow-y-auto">
                {[1, 2, 3, 4].map((lead) => (
                  <div
                    key={lead}
                    className="bg-white rounded-2xl border p-3 animate-pulse"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <div className="h-4 w-32 bg-gray-200 rounded" />
                          <div className="w-8 h-8 bg-gray-200 rounded-lg" />
                        </div>
                        <div className="flex items-center mb-1">
                          <div className="w-3 h-3 bg-gray-200 rounded mr-1" />
                          <div className="h-3 w-40 bg-gray-200 rounded" />
                        </div>
                        <div className="h-3 w-28 bg-gray-200 rounded" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
