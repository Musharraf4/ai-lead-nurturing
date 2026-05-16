import { GenericTable } from "@/components/Table";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { queryClient } from "@/queryClient";
import {
  useActivateEmailMutation,
  useGetEmailsQuery,
  useVerifyEmailMutation,
} from "@/services/emails";
import { useSelectedLocationStore } from "@/store/selectedLocation";
import { CheckCircle2, Mail, Plus, XCircle } from "lucide-react";
import { useMemo, useState } from "react";

export const EmailVerification = () => {
  const [emailVerification, setEmailVerification] = useState({
    from_email: "",
    from_name: "",
    address: "",
    city: "",
    country: "",
  });
  const { mutateAsync: verifyEmail, isPending } = useVerifyEmailMutation();
  const { mutateAsync: activateEmail, isPending: isActivatePending } = useActivateEmailMutation();
  const { selectedLocation } = useSelectedLocationStore();
  const { data: emails, isLoading } = useGetEmailsQuery({ location_id: selectedLocation.id });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const handleFormInputChange = (field, value) => {
    setEmailVerification((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear error for this field when user starts typing
    if (formErrors[field]) {
      setFormErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  const isValidEmail = (value) => {
    const email = value.trim();
    if (!email) return false;
    const basicPattern = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
    if (!basicPattern.test(email)) return false;
    // Extra guards: no consecutive dots, local and domain rules
    const [local, domain] = email.split("@");
    if (local.startsWith(".") || local.endsWith(".")) return false;
    if (domain.startsWith("-") || domain.endsWith("-")) return false;
    if (email.includes("..")) return false;
    if (!domain.includes(".")) return false;
    return true;
  };

  const validateForm = (useFormErrors = false) => {
    const newErrors = {};

    if (!emailVerification.from_email.trim()) {
      newErrors.from_email = "Email address is required";
    } else if (!isValidEmail(emailVerification.from_email)) {
      newErrors.from_email = "Please enter a valid email address";
    }

    if (!emailVerification.from_name.trim()) {
      newErrors.from_name = "Name is required";
    }

    if (!emailVerification.address.trim()) {
      newErrors.address = "Address is required";
    }

    if (!emailVerification.city.trim()) {
      newErrors.city = "City is required";
    }

    if (!emailVerification.country.trim()) {
      newErrors.country = "Country is required";
    }

    if (useFormErrors) {
      setFormErrors(newErrors);
    }
    return Object.keys(newErrors).length === 0;
  };

  const handleFormSave = async () => {
    if (!validateForm(true)) {
      return;
    }
    await verifyEmail(
      { ...emailVerification, location_id: selectedLocation.id },
      {
        onSuccess: () => {
          setIsFormDialogOpen(false);
          setIsDialogOpen(true);
          // Reset form
          setEmailVerification({
            from_email: "",
            from_name: "",
            address: "",
            city: "",
            country: "",
          });
          setFormErrors({});
          // Refetch emails list so newly added shows up
          queryClient.invalidateQueries({ queryKey: ["get-emails", selectedLocation.id] });
        },
      }
    );
  };

  const resetForm = () => {
    setEmailVerification({
      from_email: "",
      from_name: "",
      address: "",
      city: "",
      country: "",
    });
    setFormErrors({});
  };

  // Define columns for the email table
  const columns = useMemo(
    () => [
      {
        header: "Name",
        accessor: "name",
        minWidth: "200px",
        render: (_, row) => <span className="font-medium text-gray-900">{row.name}</span>,
      },
      {
        header: "Email",
        accessor: "email",
        minWidth: "200px",
        render: (value) => (
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-gray-400" />
            <span className="font-medium text-gray-900">{value}</span>
          </div>
        ),
      },
      {
        header: "Verified",
        accessor: "is_verified",
        minWidth: "100px",
        render: (value) => (
          <div className="flex items-center gap-1">
            {value ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <span className="text-green-600 text-sm">Verified</span>
              </>
            ) : (
              <>
                <XCircle className="h-4 w-4 text-red-600" />
                <span className="text-red-600 text-sm">Pending</span>
              </>
            )}
          </div>
        ),
      },
      {
        header: "Created At",
        accessor: "created_at",
        minWidth: "150px",
        render: (value) => (
          <span className="text-gray-600">{new Date(value).toLocaleDateString()}</span>
        ),
      },
      {
        header: "Active",
        accessor: "is_active",
        render: (value, row) => {
          const disabled = !Boolean(row.is_verified) || Boolean(row.is_active);
          return (
            <Switch
              checked={Boolean(value)}
              disabled={disabled || isActivatePending}
              onCheckedChange={(checked) => {
                if (disabled || !checked) return; // Only allow activating
                const queryKey = ["get-emails", selectedLocation.id];
                const previous = queryClient.getQueryData(queryKey);
                // Optimistically set this email active and others inactive
                queryClient.setQueryData(queryKey, (old) =>
                  (old || []).map((e) => ({ ...e, is_active: e.id === row.id }))
                );

                activateEmail(
                  { email: row.email, location_id: selectedLocation.id },
                  {
                    onError: () => {
                      // Rollback to previous
                      queryClient.setQueryData(queryKey, previous);
                    },
                    onSettled: () => {
                      // Ensure server truth
                      queryClient.invalidateQueries({ queryKey });
                    },
                  }
                );
              }}
              title={
                disabled
                  ? "Verify email to activate"
                  : isActivatePending
                  ? "Activating..."
                  : "Toggle active"
              }
            />
          );
        },
      },
    ],
    []
  );

  // Column control state
  const [visibleColumnKeys, setVisibleColumnKeys] = useState(() => {
    return columns.map((col) => col.accessor);
  });

  // Filter columns based on visible keys
  const visibleColumns = useMemo(() => {
    return columns.filter((col) => visibleColumnKeys.includes(col.accessor));
  }, [columns, visibleColumnKeys]);

  // Handle column toggle
  const handleToggleColumn = (columnKey) => {
    setVisibleColumnKeys((prev) => {
      if (prev.includes(columnKey)) {
        return prev.filter((key) => key !== columnKey);
      } else {
        return [...prev, columnKey];
      }
    });
  };

  // Handle reset to default columns
  const handleResetColumns = () => {
    setVisibleColumnKeys(columns.map((col) => col.accessor));
  };

  return (
    <>
      <section>
        <div className="mb-8">
          <div className="flex justify-end items-center">
            <Button
              onClick={() => setIsFormDialogOpen(true)}
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Email
            </Button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
          <GenericTable
            columns={visibleColumns}
            data={emails || []}
            isLoading={isLoading}
            onColumnToggle={handleToggleColumn}
            onResetColumns={handleResetColumns}
            allColumns={columns}
          />
        </div>
      </section>

      {/* Verify Email Dialog */}
      <Dialog
        open={isDialogOpen}
        onOpenChange={() => setIsDialogOpen(false)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Verify your email</DialogTitle>
            <DialogDescription>
              We sent a verification email to {emailVerification.from_email || "your address"}.
              Please check your inbox and click the verification link to complete setup.
              <p className="text-red-500">within 10 minutes</p>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              onClick={() => setIsDialogOpen(false)}
            >
              Got it
            </Button>
          </DialogFooter>
          <DialogClose
            aria-label="Close"
            onClick={() => setIsDialogOpen(false)}
            className="rounded-full py-1.5 px-3 text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition"
          >
            ✕
          </DialogClose>
        </DialogContent>
      </Dialog>

      {/* Email Form Dialog */}
      <Dialog
        open={isFormDialogOpen}
        onOpenChange={() => setIsFormDialogOpen(false)}
      >
        <DialogContent className="w-[95vw] max-w-md sm:max-w-lg md:max-w-xl lg:max-w-2xl xl:max-w-3xl mx-auto  rounded-2xl overflow-y-auto max-h-[95vh]">
          <DialogHeader className="">
            <DialogTitle>Add Email Verification</DialogTitle>
            <DialogDescription>
              Enter your email details for verification. We'll send a verification link to confirm
              your email address.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 p-4 md:p-6">
            {/* Email Address Field */}
            <div className="space-y-2">
              <Label
                htmlFor="dialog_from_email"
                className="text-sm font-medium text-gray-700"
              >
                Email Address
              </Label>
              <Input
                id="dialog_from_email"
                type="email"
                value={emailVerification.from_email}
                onChange={(e) => handleFormInputChange("from_email", e.target.value)}
                onBlur={(e) => {
                  const value = e.target.value;
                  if (!value.trim()) {
                    setFormErrors((prev) => ({ ...prev, from_email: "Email address is required" }));
                  } else if (!isValidEmail(value)) {
                    setFormErrors((prev) => ({
                      ...prev,
                      from_email: "Please enter a valid email address",
                    }));
                  }
                }}
                className={formErrors.from_email ? "border-red-500" : ""}
              />
              {formErrors.from_email && (
                <p className="text-sm text-red-600 flex items-center gap-1">
                  {formErrors.from_email}
                </p>
              )}
            </div>

            {/* From Name Field */}
            <div className="space-y-2">
              <Label
                htmlFor="dialog_from_name"
                className="text-sm font-medium text-gray-700"
              >
                From Name
              </Label>
              <Input
                id="dialog_from_name"
                type="text"
                value={emailVerification.from_name}
                onChange={(e) => handleFormInputChange("from_name", e.target.value)}
                className={formErrors.from_name ? "border-red-500" : ""}
              />
              {formErrors.from_name && (
                <p className="text-sm text-red-600 flex items-center gap-1">
                  {formErrors.from_name}
                </p>
              )}
            </div>

            {/* Address Field */}
            <div className="space-y-2">
              <Label
                htmlFor="dialog_address"
                className="text-sm font-medium text-gray-700"
              >
                Address
              </Label>
              <Input
                id="dialog_address"
                value={emailVerification.address}
                onChange={(e) => handleFormInputChange("address", e.target.value)}
                className={formErrors.address ? "border-red-500" : ""}
              />
              {formErrors.address && (
                <p className="text-sm text-red-600 flex items-center gap-1">{formErrors.address}</p>
              )}
            </div>

            {/* City and Country Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label
                  htmlFor="dialog_city"
                  className="text-sm font-medium text-gray-700"
                >
                  City
                </Label>
                <Input
                  id="dialog_city"
                  value={emailVerification.city}
                  onChange={(e) => handleFormInputChange("city", e.target.value)}
                  className={formErrors.city ? "border-red-500" : ""}
                />
                {formErrors.city && (
                  <p className="text-sm text-red-600 flex items-center gap-1">{formErrors.city}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="dialog_country"
                  className="text-sm font-medium text-gray-700"
                >
                  Country
                </Label>
                <Input
                  id="dialog_country"
                  value={emailVerification.country}
                  onChange={(e) => handleFormInputChange("country", e.target.value)}
                  className={formErrors.country ? "border-red-500" : ""}
                />
                {formErrors.country && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    {formErrors.country}
                  </p>
                )}
              </div>
            </div>
          </div>

          <DialogFooter className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsFormDialogOpen(false);
                resetForm();
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleFormSave}
              disabled={isPending}
            >
              {isPending ? "Adding Email..." : "Add Email"}
            </Button>
          </DialogFooter>
          <DialogClose
            aria-label="Close"
            onClick={() => {
              setIsFormDialogOpen(false);
              resetForm();
            }}
          >
            ✕
          </DialogClose>
        </DialogContent>
      </Dialog>
    </>
  );
};
