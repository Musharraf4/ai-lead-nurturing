import { GenericTable } from "@/components/Table";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { queryClient } from "@/queryClient";
import {
  useCreateStaffMutation,
  useDeleteStaffMutation,
  useGetStaffMembersQuery,
  useUpdateStaffMutation,
} from "@/services/staff";
import { useCompaniesStore } from "@/store/companies";
import { useSelectedLocationStore } from "@/store/selectedLocation";
import { useUserStore } from "@/store/user";
import { CheckCircle2, PencilLine, Plus, Search, Trash2, XCircle } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { toast } from "react-toastify";

const defaultFormValues = {
  full_name: "",
  email: "",
  phone: "",
  gender: "male",
  role: "admin",
};
const defaultFormErrors = {
  full_name: "",
  email: "",
  phone: "",
};
export const Staff = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [formValues, setFormValues] = useState(defaultFormValues);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [formErrors, setFormErrors] = useState(defaultFormErrors);
  const [staffToDelete, setStaffToDelete] = useState(null);
  const { selectedLocation } = useSelectedLocationStore();
  const { companies } = useCompaniesStore();
  const { user } = useUserStore();
  const { mutate: createStaff, isPending: isCreatingStaff } = useCreateStaffMutation();
  const { mutate: deleteStaff, isPending: isDeletingStaff } = useDeleteStaffMutation();
  const { mutate: updateStaff, isPending: isUpdatingStaff } = useUpdateStaffMutation();
  const { data: staffMembers, isLoading: isLoadingStaffMembers } = useGetStaffMembersQuery({
    email: user.email,
    locationId: selectedLocation.id,
  });
  const staffList = staffMembers?.data ?? [];
  const handleOpenCreate = () => {
    setEditingStaff(null);
    setFormValues(defaultFormValues);
    setFormErrors(defaultFormErrors);
    setIsDialogOpen(true);
  };

  const handleEdit = useCallback((member) => {
    setEditingStaff(member);
    setFormValues(member);
    setFormErrors(defaultFormErrors);
    setIsDialogOpen(true);
  }, []);

  const handleOpenDelete = useCallback((member) => {
    setStaffToDelete(member);
    setIsDeleteDialogOpen(true);
  }, []);

  const filteredStaff = useMemo(() => {
    if (!searchQuery.trim()) return staffList;
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return staffList.filter((member) => {
      return (
        member.full_name?.toLowerCase().includes(normalizedQuery) ||
        member.email?.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [staffList, searchQuery]);

  const columns = useMemo(
    () => [
      {
        header: "Full Name",
        accessor: "full_name",
        minWidth: "160px",
      },
      {
        header: "Email",
        accessor: "email",
        minWidth: "220px",
      },
      {
        header: "Role",
        accessor: "role",
        minWidth: "120px",
        render: (value) => value?.replace(/_/g, " ") ?? "—",
      },
      // {
      //   header: "Status",
      //   accessor: "status",
      //   minWidth: "120px",
      //   render: (value) => (
      //     <div className="flex items-center gap-1">
      //       {value === "active" ? (
      //         <>
      //           <CheckCircle2 className="h-4 w-4 text-green-600" />
      //           <span className="text-green-600 text-sm">Verified</span>
      //         </>
      //       ) : (
      //         <>
      //           <XCircle className="h-4 w-4 text-red-500" />
      //           <span className="text-red-500 text-sm">Pending</span>
      //         </>
      //       )}
      //     </div>
      //   ),
      // },
      {
        header: "Created at",
        accessor: "created_at",
        minWidth: "160px",
        render: (value) => (value ? <span>{new Date(value).toLocaleDateString()}</span> : "—"),
      },
      {
        header: "Actions",
        accessor: "actions",
        minWidth: "140px",
        render: (_, row) => (
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleEdit(row)}
              aria-label="Edit staff"
            >
              <PencilLine className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-destructive"
              onClick={() => handleOpenDelete(row)}
              aria-label="Delete staff"
              disabled={isDeletingStaff && staffToDelete?.id === row.id}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ),
      },
    ],
    [handleEdit, handleOpenDelete, isDeletingStaff, staffToDelete?.id]
  );

  const handleFormChange = (field, value) => {
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: "" }));
    }
    setFormValues((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setFormValues(defaultFormValues);
    setFormErrors(defaultFormErrors);
    setEditingStaff(null);
  };

  const handleCloseDelete = () => {
    setStaffToDelete(null);
    setIsDeleteDialogOpen(false);
  };

  const validateForm = () => {
    const errors = {
      full_name: "",
      email: "",
      phone: "",
    };
    if (!formValues.full_name.trim()) {
      errors.full_name = "Full name is required.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formValues.email.trim()) {
      errors.email = "Email is required.";
    } else if (!emailRegex.test(formValues.email.trim())) {
      errors.email = "Enter a valid email address.";
    }

    if (!formValues.phone.trim()) {
      errors.phone = "Phone number is required.";
    }
    if (formValues.phone) {
      const sanitizedPhone = formValues.phone.replace(/[^\d+]/g, "");
      if (sanitizedPhone.length < 8) {
        errors.phone = "Please enter a valid phone number.";
      }
    }

    setFormErrors(errors);
    return !errors.full_name && !errors.email && !errors.phone;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validateForm()) {
      return;
    }
    const selectedCompanies =
      companies
        ?.map((company) => {
          const matchedLocation = company.locations?.find(
            (location) => location.id === selectedLocation.id
          );
          if (!matchedLocation) return null;
          return {
            ...company,
            locations: [matchedLocation],
          };
        })
        .filter(Boolean) ?? [];
    const method = editingStaff ? updateStaff : createStaff;
    method(
      {
        ...formValues,
        location_id: selectedLocation.id,
        ...(!editingStaff && { company: selectedCompanies[0] }),
      },
      {
        onSuccess: ({ data }) => {
          if (data?.error) {
            toast.error(data?.error || "Unable to create staff");
          } else {
            queryClient.invalidateQueries({
              queryKey: ["get-staff-members", selectedLocation.id],
            });
            handleDialogClose();
            toast.success(data?.message);
          }
        },
      }
    );
  };

  const handleConfirmDelete = () => {
    deleteStaff(
      { user_id: staffToDelete.user_id,location_id: selectedLocation.id },
      {
        onSuccess: ({ data }) => {
          if (data?.error) {
            toast.error(data?.error || "Unable to delete staff");
          } else {
            queryClient.invalidateQueries({
              queryKey: ["get-staff-members", selectedLocation.id],
            });
            toast.success("Staff deleted");
            handleCloseDelete();
          }
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className=" mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Staff members</h1>
        <h6 className="text-gray-600">{staffList.length} records</h6>
      </div>
      <div className="flex flex-wrap justify-end gap-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button onClick={handleOpenCreate}>
          <Plus className="h-4 w-4" />
          Add new staff
        </Button>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <GenericTable
          columns={columns}
          data={filteredStaff}
          isLoading={isLoadingStaffMembers}
        />
      </div>

      <Dialog
        open={isDialogOpen}
        onOpenChange={handleDialogClose}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingStaff ? "Edit staff details" : "Create new staff"}</DialogTitle>
            <DialogDescription>
              {editingStaff
                ? "Update the staff member information and save the changes."
                : "Fill in the details below to invite a new staff member."}
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={handleSubmit}
            className="space-y-4 px-6 pb-6"
          >
            <div className="space-y-2">
              <Label htmlFor="full_name">Full Name</Label>
              <Input
                id="full_name"
                value={formValues.full_name}
                onChange={(event) => handleFormChange("full_name", event.target.value)}
              />
              {formErrors.full_name && (
                <p className="text-xs text-red-500">{formErrors.full_name}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                value={formValues.email}
                onChange={(event) => handleFormChange("email", event.target.value)}
              />
              {formErrors.email && <p className="text-xs text-red-500">{formErrors.email}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                type="tel"
                value={formValues.phone}
                onChange={(event) => handleFormChange("phone", event.target.value)}
              />
              {formErrors.phone && <p className="text-xs text-red-500">{formErrors.phone}</p>}
            </div>
            <div className="space-y-2 relative">
              <Label htmlFor="gender">Gender</Label>
              <select
                id="gender"
                value={formValues.gender}
                onChange={(event) => handleFormChange("gender", event.target.value)}
                className="w-full rounded-md border border-gray-300 p-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/10"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <select
                id="role"
                value={formValues.role}
                onChange={(event) => handleFormChange("role", event.target.value)}
                className="w-full rounded-md border border-gray-300 p-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/10"
              >
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleDialogClose}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isCreatingStaff || isUpdatingStaff}
              >
                {editingStaff ? "Save changes" : "Create staff"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog
        open={isDeleteDialogOpen}
        onOpenChange={handleCloseDelete}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete staff member</DialogTitle>
            <DialogDescription>
              This action cannot be undone. Are you sure you want to remove{" "}
              <span className="font-semibold">{staffToDelete?.full_name}</span>?
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 px-6 pb-6">
            <Button
              variant="outline"
              onClick={handleCloseDelete}
              disabled={isDeletingStaff}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
              // disabled={isDeletingStaff}
            >
              {isDeletingStaff ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
