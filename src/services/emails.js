import { getSupabaseClient, handleErrorResponse } from "@/supabaseClient";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";

export const useGetEmailsQuery = ({ location_id }) => {
  return useQuery({
    queryKey: ["get-emails", location_id],
    queryFn: async () => {
      const { data, error } = await getSupabaseClient()
        .from("email_verifications")
        .select("*")
        .eq("location_id", location_id)
        .order("created_at", { ascending: false });
      if (error) {
        handleErrorResponse(error, "get-emails");
      }
      return data;
    },
    enabled: !!location_id,
    staleTime: 300000,
  });
};

export const useVerifyEmailMutation = () => {
  return useMutation({
    mutationFn: async (payload) => {
      const { data, error } = await getSupabaseClient().functions.invoke("verify-email", {
        body: payload,
      });

      if (error) {
        handleErrorResponse(error, "verify-email");
      }
      if (data?.success === false) {
        throw new Error(data?.error || "Verification failed");
      }

      return data;
    },
    onError: (error) => {
      console.error("useVerifyEmailMutation ~ error:", error);
      toast.error(error.message || "Failed to verify email");
    },
  });
};

export const useActivateEmailMutation = () => {
  return useMutation({
    mutationFn: async (payload) => {
      const { data, error } = await getSupabaseClient().functions.invoke("set-active-email", {
        body: payload,
      });

      if (error) {
        handleErrorResponse(error, "set-active-email");
      }

      if (data?.success === false) {
        throw new Error(data?.error || "Verification failed");
      }

      return data;
    },
    onError: (error) => {
      console.error("useActivateEmailMutation ~ error:", error);
      toast.error(error.message || "Failed to activate email");
    },
  });
};

export const useGetEmailTemplatesQuery = ({ location_id }) => {
  return useQuery({
    queryKey: ["get-email-templates", location_id],
    queryFn: async () => {
      const { data: templates, error } = await getSupabaseClient()
        .from("email_templates")
        .select("*")
        .or(`created_by.eq.${location_id},created_by.is.null`);

      const { data: location, error: locationError } = await getSupabaseClient()
        .from("locations")
        .select("email_template_id")
        .eq("external_id", location_id)
        .maybeSingle();

      if (locationError || error) {
        handleErrorResponse(locationError, "get-email-templates");
      }

      const templatesWithSelection = templates.map((t) => ({
        ...t,
        is_selected: t.id === location?.email_template_id,
      }));

      return templatesWithSelection;
    },
    enabled: !!location_id,
    staleTime: 300000,
  });
};

export const useSelectEmailTemplateMutation = () => {
  return useMutation({
    mutationFn: async (payload) => {
      const { data, error } = await getSupabaseClient().functions.invoke("select-email-template", {
        body: payload,
      });
      if (error) {
        handleErrorResponse(error, "select-email-template");
      }
      if (data?.success === false) {
        throw new Error(data?.error || "Failed to select email template");
      }

      return data;
    },
  });
};
