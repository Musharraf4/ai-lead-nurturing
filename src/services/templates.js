import { getSupabaseClient, handleErrorResponse } from "@/supabaseClient";
import { useMutation, useQuery } from "@tanstack/react-query";

export const useGetTemplatesQuery = ({ locationId }) => {
  return useQuery({
    queryKey: ["get-templates", locationId],
    queryFn: async () => {
      if (!locationId) return null;

      const { data: activeEmail, error: emailError } = await getSupabaseClient()
        .from("email_verifications")
        .select("email")
        .eq("location_id", locationId)
        .eq("is_active", true)
        .maybeSingle();

      const { data: templates, error } = await getSupabaseClient()
        .from("templates")
        .select(
          `
          *,
          touch_points (*)
        `
        )
        .eq("location_id", locationId)
        .order("created_at", { ascending: true });

      if (error) {
        handleErrorResponse(error || emailError, "get-templates");
      }
      return {
        templates,
        activeEmail: activeEmail?.email || null,
        hasActiveEmail: !!activeEmail,
      };
    },
    enabled: !!locationId,
    staleTime: 300000,
  });
};

export const useDeleteTemplateMutation = () => {
  return useMutation({
    mutationFn: async (payload) => {
      const { data, error } = await getSupabaseClient().functions.invoke("delete-template", {
        body: { template_id: payload },
      });
      if (error) {
        handleErrorResponse(error, "delete-template");
      }
      return data;
    },
  });
};

export const useCreateTemplateMutation = () => {
  return useMutation({
    mutationFn: async (payload) => {
      const { data, error } = await getSupabaseClient().functions.invoke("create-template", {
        body: payload,
      });

      if (error) {
        handleErrorResponse(error, "create-template");
      }

      return data;
    },
  });
};

export const useActivateTemplateMutation = () => {
  return useMutation({
    mutationFn: async (payload) => {
      const { data, error } = await getSupabaseClient().functions.invoke("activate-template", {
        body: payload,
      });

      if (error) {
        handleErrorResponse(error, "activate-template");
      }

      return data;
    },
  });
};

export const useUpdateTouchPointMutation = () => {
  return useMutation({
    mutationFn: async (payload) => {
      const { data, error } = await getSupabaseClient().functions.invoke("update-touch-point", {
        body: {
          id: payload.id,
          interval: payload.interval,
          prompt: payload.prompt,
          generated_email: payload.generatedPrompt,
          optional_email_sample: payload.emailSample,
          touch_point_num: payload.touch_point_num,
        },
      });

      if (error) {
        handleErrorResponse(error, "update-touch-point");
      }

      return { data, error };
    },
  });
};
