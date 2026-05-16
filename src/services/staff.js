import { getSupabaseClient, handleErrorResponse } from "@/supabaseClient";
import { useMutation, useQuery } from "@tanstack/react-query";

export const useCreateStaffMutation = () => {
  return useMutation({
    mutationFn: async (payload) => {
      const { data } = await getSupabaseClient().functions.invoke("create-staff", {
        body: payload,
      });
      if (data?.error) {
        handleErrorResponse(data?.error, "create-staff");
      }
      return { data };
    },
  });
};

export const useUpdateStaffMutation = () => {
  return useMutation({
    mutationFn: async (payload) => {
      const { data } = await getSupabaseClient().functions.invoke("edit-staff", {
        body: payload,
        method: "PATCH",
      });
      if (data?.error) {
        handleErrorResponse(data?.error, "edit-staff");
      }
      return { data };
    },
  });
};

export const useDeleteStaffMutation = () => {
  return useMutation({
    mutationFn: async (payload) => {
      const { data } = await getSupabaseClient().functions.invoke("delete-staff", {
        body: payload,
      });
      if (data?.error) {
        handleErrorResponse(data?.error, "delete-staff");
      }
      return { data };
    },
  });
};

export const useGetStaffMembersQuery = ({ locationId }) => {
  return useQuery({
    queryKey: ["get-staff-members", locationId],
    queryFn: async () => {
      const { data, error } = await getSupabaseClient()
        .from("users")
        .select("*").contains("location_ids", [locationId])
        // .contains("location_id", [locationId])
        .order("created_at", { ascending: false });

      if (error) handleErrorResponse(error, "get-staff-members");
      return { data, error };
    },
    enabled: !!locationId,
    staleTime: 300000,
  });d
};