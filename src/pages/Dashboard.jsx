import { GenericTable } from "@/components/Table";
import LineChart from "@/components/ui/LineChart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Dropdown from "@/components/ui/dropdown";
import { useGetLeadsQuery, useGetLeadsSummaryQuery } from "@/services/leads";
import { useSelectedLocationStore } from "@/store/selectedLocation";
import {
  Calendar,
  CheckCircle2,
  FolderOpen,
  RefreshCw,
  Settings,
  Target,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";

function Dashboard() {
  const { selectedLocation } = useSelectedLocationStore();
  const [timeFilter, setTimeFilter] = useState("thisWeek");
  const { data: leads, isLoading: isLeadsLoading } = useGetLeadsQuery({
    locationId: selectedLocation?.id,
    enrichmentStatus: false,
  });
  const { data: leadsSummary, isLoading: isLeadsSummaryLoading } = useGetLeadsSummaryQuery({
    locationId: selectedLocation?.id,
  });
  const [isIntegrationDialogOpen, setIsIntegrationDialogOpen] = useState(false);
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

  // Generate chart data based on selected time filter
  const generateChartData = () => {
    const today = new Date();
    const data = [];
    let dateFormat, labelFormat;

    switch (timeFilter) {
      case "thisWeek":
        // Last 7 days
        for (let i = 6; i >= 0; i--) {
          const date = new Date(today);
          date.setDate(date.getDate() - i);
          const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
          const dateStr = date.toISOString().split("T")[0];

          const leadsForDate =
            transformedData?.filter((lead) => lead.created_at === dateStr)?.length || 0;
          data.push({
            name: dayName,
            leads: leadsForDate,
            fullDate: dateStr,
          });
        }
        break;

      case "last7Days":
        // Previous 7 days (8-14 days ago)
        for (let i = 13; i >= 7; i--) {
          const date = new Date(today);
          date.setDate(date.getDate() - i);
          const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
          const dateStr = date.toISOString().split("T")[0];

          const leadsForDate =
            transformedData?.filter((lead) => lead.created_at === dateStr)?.length || 0;
          data.push({
            name: dayName,
            leads: leadsForDate,
            fullDate: dateStr,
          });
        }
        break;

      case "thisMonth":
        // Current month - show by weeks
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

        for (let i = 0; i < 4; i++) {
          const weekStart = new Date(startOfMonth);
          weekStart.setDate(startOfMonth.getDate() + i * 7);
          const weekEnd = new Date(weekStart);
          weekEnd.setDate(weekStart.getDate() + 6);

          const weekLabel = `Week ${i + 1}`;
          const leadsForWeek =
            transformedData?.filter((lead) => {
              const leadDate = new Date(lead.created_at);
              return leadDate >= weekStart && leadDate <= weekEnd;
            })?.length || 0;

          data.push({
            name: weekLabel,
            leads: leadsForWeek,
            fullDate: `${weekStart.toISOString().split("T")[0]} to ${
              weekEnd.toISOString().split("T")[0]
            }`,
          });
        }
        break;

      case "lastMonth":
        // Previous month - show by weeks
        const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);

        for (let i = 0; i < 4; i++) {
          const weekStart = new Date(lastMonth);
          weekStart.setDate(lastMonth.getDate() + i * 7);
          const weekEnd = new Date(weekStart);
          weekEnd.setDate(weekStart.getDate() + 6);

          const weekLabel = `Week ${i + 1}`;
          const leadsForWeek =
            transformedData?.filter((lead) => {
              const leadDate = new Date(lead.created_at);
              return leadDate >= weekStart && leadDate <= weekEnd;
            })?.length || 0;

          data.push({
            name: weekLabel,
            leads: leadsForWeek,
            fullDate: `${weekStart.toISOString().split("T")[0]} to ${
              weekEnd.toISOString().split("T")[0]
            }`,
          });
        }
        break;

      case "thisYear":
        // Current year - show by months
        for (let i = 0; i < 12; i++) {
          const month = new Date(today.getFullYear(), i, 1);
          const monthName = month.toLocaleDateString("en-US", { month: "short" });

          const leadsForMonth =
            transformedData?.filter((lead) => {
              const leadDate = new Date(lead.created_at);
              return leadDate.getFullYear() === today.getFullYear() && leadDate.getMonth() === i;
            })?.length || 0;

          data.push({
            name: monthName,
            leads: leadsForMonth,
            fullDate: month.toISOString().split("T")[0],
          });
        }
        break;

      default:
        return [];
    }

    return data;
  };

  const chartData = generateChartData();

  const filterOptions = [
    {
      label: "This Week",
      onClick: () => setTimeFilter("thisWeek"),
    },
    {
      label: "Last 7 Days",
      onClick: () => setTimeFilter("last7Days"),
    },
    {
      label: "This Month",
      onClick: () => setTimeFilter("thisMonth"),
    },
    {
      label: "Last Month",
      onClick: () => setTimeFilter("lastMonth"),
    },
    {
      label: "This Year",
      onClick: () => setTimeFilter("thisYear"),
    },
  ];

  const getFilterLabel = (value) => {
    const option = filterOptions.find((option) => {
      const filterMap = {
        thisWeek: "This Week",
        last7Days: "Last 7 Days",
        thisMonth: "This Month",
        lastMonth: "Last Month",
        thisYear: "This Year",
      };
      return filterMap[value] === option.label;
    });
    return option?.label || "This Week";
  };

  // Calculate leads change for last 7 days
  const calculateLeadsChange = () => {
    if (!transformedData || !transformedData.length) return 0;

    const today = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(today.getDate() - 7);

    const leadsInLast7Days = transformedData.filter((lead) => {
      if (!lead?.created_at) return false;
      const leadDate = new Date(lead.created_at);
      return leadDate >= sevenDaysAgo && leadDate <= today;
    });

    return leadsInLast7Days.length;
  };

  const leadsChange = calculateLeadsChange();

  const stats = [
    // {
    //   title: "Leads of this week",
    //   value: transformedData?.length || 0,
    //   icon: Calendar,
    //   color: "bg-blue-500",
    // },
    {
      title: "Total Leads",
      value: transformedData?.length || 0,
      icon: TrendingUp,
      color: "bg-indigo-500",
      change: `${leadsChange} in last 7 days`,
      isLoading: isLeadsLoading,
    },
    {
      title: "First Touch Point",
      value: leadsSummary?.firstTpCount || 0,
      icon: Target,
      color: "bg-green-500",
      isLoading: isLeadsSummaryLoading,
    },
    // {
    //   title: "Second Touch Point",
    //   value: "2",
    //   icon: CheckCircle,
    //   color: "bg-purple-500",
    // },

    {
      title: "Enrichment in progress",
      value: "0",
      icon: RefreshCw,
      color: "bg-orange-500",
      isLoading: false,
    },
    {
      title: "Successful Enrichment",
      value: "0",
      icon: CheckCircle2,
      color: "bg-emerald-500",
      isLoading: false,
    },
    {
      title: "Lead Sources",
      value: "0",
      icon: FolderOpen,
      color: "bg-cyan-500",
      showIntegrationButton: true,
      isLoading: false,
    },
  ];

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
              ? "bg-gray-100 text-gray-800 border-gray-200"
              : "bg-green-100 text-green-800 border-green-200"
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
      {/* Leads Chart */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-4">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Lead Sources</h3>
          </div>

          <Dropdown items={filterOptions}>
            <div className="flex items-center gap-2 rounded-lg transition-colors duration-200">
              <Calendar className="w-4 h-4 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">
                {getFilterLabel(timeFilter)}
              </span>
            </div>
          </Dropdown>
        </div>

        <LineChart
          data={chartData}
          height={250}
          showArea={true}
        />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5 mb-8">
        {stats?.map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-xl shadow-sm p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex gap-2">
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  {typeof stat.icon === "string" ? (
                    <img
                      src={stat.icon}
                      alt={stat.title}
                      className="h-6 w-6 text-white"
                    />
                  ) : (
                    <stat.icon className="h-6 w-6 text-white" />
                  )}
                </div>
              </div>
              <div className="text-right flex-1">
                <div className="flex items-center justify-end gap-2">
                  {stat.showIntegrationButton && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setIsIntegrationDialogOpen(true)}
                      className="flex items-center justify-center text-gray-500 hover:text-gray-700"
                    >
                      <Settings className="h-4 w-4" />
                    </Button>
                  )}
                  {stat.isLoading ? (
                    <div className="h-8 w-16 bg-gray-200 rounded animate-pulse"></div>
                  ) : (
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  )}
                </div>
                {stat.change && !stat.isLoading && (
                  <div className={`flex items-center space-x-1 mt-1`}>
                    <span className="text-xs font-medium text-gray-500">{stat.change}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-sm font-medium text-gray-500">{stat.title}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Leads Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <GenericTable
          columns={visibleColumns}
          isLoading={isLeadsLoading}
          data={transformedData?.slice(0, 7)}
          showColumnControl={true}
          minVisibleColumns={3}
          onColumnToggle={handleToggleColumn}
          onResetColumns={handleResetColumns}
          allColumns={columns}
          visibleColumns={visibleColumns}
          title="Recent Leads Activity"
          description="Track your leads and communication history"
        />
      </div>

      {/* Integration Dialog */}
      <Dialog
        open={isIntegrationDialogOpen}
        onOpenChange={setIsIntegrationDialogOpen}
      >
        <DialogContent className="w-[95vw] max-w-md sm:max-w-lg md:max-w-xl lg:max-w-2xl xl:max-w-3xl mx-auto rounded-2xl overflow-auto">
          <DialogHeader className="p-6 border-b border-gray-200">
            <div className="flex justify-end">
              <DialogClose
                onClick={() => setIsIntegrationDialogOpen(false)}
                className="cursor-pointer text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <XCircle className="w-6 h-6" />
              </DialogClose>
            </div>

            <div className="flex items-center space-x-3">
              <div>
                <DialogTitle className="text-lg font-semibold text-gray-900">
                  Connect Lead Sources
                </DialogTitle>
                <p className="text-sm text-gray-500">
                  Connect your lead sources to automatically import leads into your dashboard.
                </p>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4 px-6 py-6">
            {/* Abbi Integration */}
            <div className="flex sm:items-center flex-col sm:flex-row gap-2 justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <span className="text-green-600 font-semibold text-sm">A</span>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Abbi</h3>
                  <p className="text-sm text-gray-500">Lead Management</p>
                </div>
              </div>
              <Button
                size="sm"
                disabled
              >
                Connect
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default Dashboard;
