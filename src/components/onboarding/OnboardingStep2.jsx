import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, Search } from "lucide-react";

export const OnboardingStep2 = ({
  leads,
  totalLeads,
  searchQuery,
  selectedLeads,
  isLeadsLoading,
  isUpdatingLeadsEnrichmentStatus,
  onSearchChange,
  onToggleLead,
  onSelectAll,
  onBack,
  onNext,
}) => {
  const allFilteredSelected = leads.length > 0 && leads.every((lead) => selectedLeads.includes(lead.id));

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-gray-900">
          Select Leads
        </h3>
        <p className="text-sm text-gray-600">
          Choose which leads you want to include for enrichment and outreach.
        </p>
      </div>

      {/* Search Input */}
      <div className="bg-white">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Search by name or email..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-10 max-w-sm"
              />
            </div>
          </div>

      {isLeadsLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        </div>
      ) : leads.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p>No leads available.</p>
        </div>
      ) : (
        <div className="border border-gray-200 rounded-xl overflow-hidden">
          <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allFilteredSelected}
                  onChange={onSelectAll}
                  className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                />
                <span className="text-sm font-medium text-gray-700">
                  Select All ({leads.filter((lead) => selectedLeads.includes(lead.id)).length} of {leads.length})
                  {searchQuery && totalLeads && ` (${totalLeads} total)`}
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
                {leads.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                      No leads found matching "{searchQuery}"
                    </TableCell>
                  </TableRow>
                ) : (
                  leads.map((lead) => (
                    <TableRow
                      key={lead.id}
                      className="hover:bg-gray-50"
                    >
                      <TableCell>
                        <input
                          type="checkbox"
                          checked={selectedLeads.includes(lead.id)}
                          onChange={() => onToggleLead(lead.id)}
                          className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary cursor-pointer"
                        />
                      </TableCell>
                      <TableCell className="font-medium text-gray-900">
                        {lead.name || '--'}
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

      <div className="flex justify-end gap-4 pt-4 border-t border-gray-200">
        {/* <Button
          variant="outline"
          onClick={onBack}
        >
          Back
        </Button> */}
        <Button
          disabled={isUpdatingLeadsEnrichmentStatus}
          onClick={onNext}
        >
          Next Step
        </Button>
      </div>
    </div>
  );
};

