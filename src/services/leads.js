import { getSupabaseClient, handleErrorResponse } from "@/supabaseClient";
import { useMutation, useQuery } from "@tanstack/react-query";

export const useGetLeadsQuery = ({ locationId,enrichmentStatus }) => {
  return useQuery({
    queryKey: ["get-leads", locationId, enrichmentStatus],
    queryFn: async () => {
      const { data, error } = await getSupabaseClient()
        .from("leads")
        .select(
          `
          id,
          payload,
          created_at,
          location_id,
          locations!inner (
            id,
            external_id
          )
        `,
          { count: "exact" }
        )
        .eq("locations.external_id", locationId);
      if (error) {
         handleErrorResponse(error,"get-leads");
      }
      // inverting array to show latest to the top
      const invertedData = data.map((lead) => ({
        ...lead,
        payload: Array.isArray(lead.payload) ? [...lead.payload].reverse() : [],
      }));

      if (enrichmentStatus) {
        return invertedData
          .map((lead) => ({
            ...lead,
            payload: lead.payload.filter(
              (item) =>
                item.status === "Prospective" &&
                item.enrichmentStatus === false
            ),
          }))
      } else {
        return invertedData;
      }
    },
    staleTime: 300000,
  });
};

export const useGetAquilaConnectionQuery = ({ locationId }) => {
  return useQuery({
    queryKey: ["get-aquila-connection", locationId],
    queryFn: async () => {
      const { data, error } = await getSupabaseClient()
        .from("api_keys")
        .select(
          `
         *
        `
        )
        .eq("location_id", locationId)
        .eq("name", "aquila")
        .single();

        if (error) {
          handleErrorResponse(error,"get-aquila-connection");
        }

      return data;
    },
    retry: 1,
    staleTime: 300000,
  });
};

export const useDisconnectAquilaMutation = () => {
  return useMutation({
    mutationFn: async ({ locationId }) => {
      const { error } = await getSupabaseClient()
        .from("api_keys")
        .delete()
        .eq("location_id", locationId)
        .eq("name", "aquila");

      if (error) {
        handleErrorResponse(error, "disconnect-aquila");
      }

      return true;
    },
  });
};

export const useSyncLeadsMutation = () => {
  return useMutation({
    mutationFn: async (payload) => {
      const { data, error } = await getSupabaseClient().functions.invoke("sync-leads", {
        body: payload,
      });
      if (error) {
        handleErrorResponse(error, "sync-leads");
      }
      return { data, error };
    },
  });
};
export const useGetSyncStatusMutation = () => {
  return useMutation({
    mutationFn: async (payload) => {
      const { data,error } = await getSupabaseClient().functions.invoke("is-synced", {
        body: payload,
      });
      if (error) {
        handleErrorResponse(error, "is-synced");
      }
      return data;
    },
  });
};

export const useGenerateEmailMutation = () => {
  return useMutation({
    mutationFn: async (payload) => {
      const {error, data } = await getSupabaseClient().functions.invoke("generate-email-service", {
        body: payload,
      });
      if (error) {
        handleErrorResponse(error, "generate-email-service");
      }
      return data;
    },
  });
};

export const useGetLeadsSummaryQuery = ({ locationId }) => {
  return useQuery({
    queryKey: ["leads-summary", locationId],
    queryFn: async () => {
      const { data, error } = await getSupabaseClient().functions.invoke("leads-summary", {
        body: { locationId },
      });
      if (error) {
        handleErrorResponse(error,"leads-summary");
      }
      return data;
    },
    staleTime: 300000,
  });
};

export const useGetEnrichmentPipelineQuery = ({ locationId }) => {
  return useQuery({
    queryKey: ["enrichment-pipeline", locationId],
    queryFn: async () => {
      const { data, error } = await getSupabaseClient().functions.invoke("enrichment-pipeline", {
        body: { locationId },
      });
      if (error) {
        handleErrorResponse(error,"enrichment-pipeline");
      }
      return data;
    },
    
    staleTime: 30000,
  });
};

export const useGetLeadsConversationQuery = ({ leadId, locationId }) => {
  return useQuery({
    queryKey: ["leads-conversation", leadId, locationId],
    queryFn: async () => {
      const { data, error } = await getSupabaseClient().functions.invoke("get-email-conversation", {
        body: {
          lead_id:leadId,
          location_id:locationId,
        },
      });
      if (error) {
        handleErrorResponse(error, "leads-conversation");
      }
      return Array.isArray(data?.data) ? data.data : [];
    },
    enabled: !!leadId && !!locationId,
    staleTime: 300000,
  });
};

export const useGetAllConversationsQuery = ({ locationId }) => {
  return useQuery({
    queryKey: ["all-conversations", locationId],
    queryFn: async () => {
      const { data, error } = await getSupabaseClient().functions.invoke("get-all-email-conversations", {
        body: {
          location_id: locationId,
        },
      });
      if (error) {
        handleErrorResponse(error, "all-conversations");
      }
      return Array.isArray(data?.data) ? data.data : [];
    },
    enabled: !!locationId,
    staleTime: 300000,
  });
};


export const useUpdateLeadsEnrichmentStatusMutation = () => {
  return useMutation({
    mutationFn: async (payload) => {
      const { data,error } = await getSupabaseClient().functions.invoke("update-enrichment-status", {
        body: payload,
      });
      if (error) {
        handleErrorResponse(error, "update-enrichment-status");
      }
      return data;
    },
  });
};

export const useMarkLeadAsReadMutation = () => {
  return useMutation({
    mutationFn: async (payload) => {
      const { data, error } = await getSupabaseClient().functions.invoke("mark-lead-as-read", {
        body: payload,
      });
      if (error) {
        handleErrorResponse(error, "mark-lead-as-read");
      }
      return data;
    },
  });
};