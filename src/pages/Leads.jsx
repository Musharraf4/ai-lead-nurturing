import { GenericTable } from "@/components/Table";
import { Badge } from "@/components/ui/badge";
import { useGetLeadsQuery } from "@/services/leads";
import { useSelectedLocationStore } from "@/store/selectedLocation";
import { useMemo, useState } from "react";

function Leads() {
  const { selectedLocation } = useSelectedLocationStore();
  const { data: leads, isLoading: isLeadsLoading } = useGetLeadsQuery({
    locationId: selectedLocation?.id,
    enrichmentStatus: false,
  });

  const transformedData = leads?.flatMap((lead) =>
    lead?.payload?.map((item) => ({
      id: item?.id,
      eMail: item?.eMail,
      imageURL: item?.imageURL,
      firstName: item?.firstName,
      lastName: item?.lastName,
      name: `${item?.firstName} ${item?.lastName}`,
      contactFirstName: item?.contactFirstName,
      subscriptionFrequencies: item?.subscriptionFrequencies,
      subscriptionPaymentMethods: item?.subscriptionPaymentMethods,
      location: item?.location,
      locations: lead?.locations, // comes from parent
      reference: item?.reference,
      nextInvoiceAmount: item?.nextInvoiceAmount,
      lattitude: item?.lattitude,
      longitude: item?.longitude,
      contactLastName: item?.contactLastName,
      created_at: item?.registeredOn,
      status: item?.status,
      locationName: item?.location?.name,
    }))
  );

  const columns = [
    {
      header: "Name",
      accessor: "name",
      minWidth: "150px",
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <span className="font-medium text-gray-800">{row.name}</span>
        </div>
      ),
    },
    {
      header: "Email",
      accessor: "eMail",
      minWidth: "200px",
      render: (value) => <p>{value || "--"}</p>,
    },
    {
      header: "Status",
      accessor: "status",
      minWidth: "120px",
      render: (value) => {
        if (!value) return <Badge variant="outline">--</Badge>;

        let colorClasses = "";
        switch (value) {
          case "Enrolled":
            colorClasses = "bg-green-100 text-green-800 border-green-200";
            break;
          case "Prospective":
            colorClasses = "bg-blue-100 text-blue-800 border-blue-200";
            break;
          case "Inactive":
            colorClasses = "bg-gray-100 text-gray-800 border-gray-200";
            break;
          case "Trialist":
            colorClasses = "bg-yellow-100 text-yellow-800 border-yellow-200";
            break;
          default:
            colorClasses = "bg-slate-100 text-slate-800 border-slate-200";
        }

        return (
          <Badge
            variant="outline"
            className={`${colorClasses} px-3 py-1 rounded-full`}
          >
            {value}
          </Badge>
        );
      },
    },
    {
      header: "Enrichment Status",
      accessor: "enrichmentStatus",
      minWidth: "160px",
      render: (value) => {
        if (!value) return <Badge variant="outline">--</Badge>;

        let colorClasses = "";
        switch (value) {
          case "Completed":
            colorClasses = "bg-green-100 text-green-800 border-green-200";
            break;
          case "In Progress":
            colorClasses = "bg-blue-100 text-blue-800 border-blue-200";
            break;
          case "Pending":
            colorClasses = "bg-yellow-100 text-yellow-800 border-yellow-200";
            break;
          case "Failed":
            colorClasses = "bg-red-100 text-red-800 border-red-200";
            break;
          default:
            colorClasses = "bg-gray-100 text-gray-800 border-gray-200";
        }

        return (
          <Badge
            variant="outline"
            className={`${colorClasses} px-3 py-1 rounded-full`}
          >
            {value}
          </Badge>
        );
      },
    },
    {
      header: "Duplicate Leads",
      accessor: "duplicateLeads",
      minWidth: "140px",
      render: (value) => (
        <Badge
          variant="outline"
          className={`${
            value
              ? "bg-orange-100 text-orange-800 border-orange-200"
              : "bg-gray-100 text-gray-800 border-gray-200"
          } px-3 py-1 rounded-full`}
        >
          {value ? "Yes" : "No"}
        </Badge>
      ),
    },
    {
      header: "Enrichment in Progress",
      accessor: "enrichmentInProgress",
      minWidth: "180px",
      render: (value) => (
        <Badge
          variant="outline"
          className={`${
            value
              ? "bg-blue-100 text-blue-800 border-blue-200"
              : "bg-gray-100 text-gray-800 border-gray-200"
          } px-3 py-1 rounded-full`}
        >
          {value ? "Yes" : "No"}
        </Badge>
      ),
    },
    {
      header: "Program",
      accessor: "program",
      minWidth: "120px",
      render: (value) => <p>{value || "--"}</p>,
    },
    {
      header: "Ready to Review",
      accessor: "readyToReview",
      minWidth: "140px",
      render: (value) => (
        <Badge
          variant="outline"
          className={`${
            value
              ? "bg-green-100 text-green-800 border-green-200"
              : "bg-gray-100 text-gray-800 border-gray-200"
          } px-3 py-1 rounded-full`}
        >
          {value ? "Yes" : "No"}
        </Badge>
      ),
    },
    {
      header: "Archived",
      accessor: "archived",
      minWidth: "100px",
      render: (value) => (
        <Badge
          variant="outline"
          className={`${
            value
              ? "bg-green-100 text-green-800 border-green-200"
              : "bg-gray-100 text-gray-800 border-gray-200"
          } px-3 py-1 rounded-full`}
        >
          {value ? "Yes" : "No"}
        </Badge>
      ),
    },
    {
      header: "First Touch Point Sent",
      accessor: "firstTouchPointSent",
      minWidth: "180px",
      render: (value) => (
        <Badge
          variant="outline"
          className={`${
            value
              ? "bg-green-100 text-green-800 border-green-200"
              : "bg-gray-100 text-gray-800 border-gray-200"
          } px-3 py-1 rounded-full`}
        >
          {value ? "Yes" : "No"}
        </Badge>
      ),
    },
    {
      header: "Second Touch Point Sent",
      accessor: "secondTouchPointSent",
      minWidth: "200px",
      render: (value) => (
        <Badge
          variant="outline"
          className={`${
            value
              ? "bg-green-100 text-green-800 border-green-200"
              : "bg-gray-100 text-gray-800 border-gray-200"
          } px-3 py-1 rounded-full`}
        >
          {value ? "Yes" : "No"}
        </Badge>
      ),
    },
    {
      header: "Registered On",
      accessor: "created_at",
      minWidth: "130px",
      render: (value) => <p>{value || "--"}</p>,
    },
  ];

  // Column control state
  const [visibleColumnKeys, setVisibleColumnKeys] = useState(() => {
    // Default to first 5 columns
    return columns.slice(0, 5).map((col) => col.accessor);
  });

  // Filter columns based on visible keys
  const visibleColumns = useMemo(() => {
    return columns.filter((col) => visibleColumnKeys.includes(col.accessor));
  }, [columns, visibleColumnKeys]);

  // Handle column toggle
  const handleToggleColumn = (columnKey) => {
    setVisibleColumnKeys((prev) => {
      if (prev.includes(columnKey)) {
        // Remove column
        return prev.filter((key) => key !== columnKey);
      } else {
        // Add column
        return [...prev, columnKey];
      }
    });
  };

  // Handle reset to default columns
  const handleResetColumns = () => {
    setVisibleColumnKeys(columns.slice(0, 5).map((col) => col.accessor));
  };

  return (
    <div>
      <div className=" mb-6">
        <h1 className="text-2xl font-bold text-gray-900">All Leads</h1>
        <h6 className="text-gray-600">{transformedData?.length} records</h6>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-x-auto">
        <GenericTable
          columns={visibleColumns}
          isLoading={isLeadsLoading}
          data={transformedData}
          showColumnControl={true}
          minVisibleColumns={3}
          onColumnToggle={handleToggleColumn}
          onResetColumns={handleResetColumns}
          allColumns={columns}
          visibleColumns={visibleColumns}
          hidePagination
        />
      </div>
    </div>
  );
}

export default Leads;
