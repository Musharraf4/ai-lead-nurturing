import React, { useState } from "react";
import { Button } from "./ui/button";
import { Settings, Plus, X } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "./ui/dropdown-menu";

const ColumnControl = ({
  allColumns,
  visibleColumns,
  onToggleColumn,
  onResetColumns,
  minVisibleColumns = 1,
  defaultColumns = 5,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleToggleColumn = (columnKey) => {
    onToggleColumn(columnKey);
  };

  const getColumnDisplayName = (column) => {
    return column.header || column.accessor;
  };

  // Get visible and available columns based on current state
  const visibleColumnKeys = visibleColumns.map((col) => col.accessor);
  const availableColumns = allColumns.filter((col) => !visibleColumnKeys.includes(col.accessor));

  return (
    <DropdownMenu
      open={isOpen}
      onOpenChange={setIsOpen}
    >
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="flex items-center gap-2"
        >
          <Settings className="h-4 w-4" />
          Columns ({visibleColumns.length})
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        className="w-80 max-h-96 overflow-y-auto"
        align="end"
      >
        <DropdownMenuLabel>
          <div className="flex flex-col">
            <span className="text-sm font-medium">Manage Columns</span>
            <span className="text-xs text-gray-500 font-normal">
              Click to add or remove columns from the table
            </span>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        {/* Visible Columns */}
        <DropdownMenuLabel className="text-xs text-gray-600">
          Visible Columns ({visibleColumns.length})
          {visibleColumns.length === minVisibleColumns && (
            <span className="block text-xs text-gray-500 mt-1">
              At least {minVisibleColumns} column must remain visible
            </span>
          )}
        </DropdownMenuLabel>
        {visibleColumns.map((column) => {
          const isLastColumn = visibleColumns.length === minVisibleColumns;
          return (
            <DropdownMenuItem
              key={column.accessor}
              className={`flex items-center justify-between p-2 ${
                isLastColumn ? "cursor-not-allowed opacity-50" : "cursor-pointer"
              }`}
              onSelect={(e) => {
                e.preventDefault(); // Prevent dropdown from closing
                if (!isLastColumn) {
                  handleToggleColumn(column.accessor);
                }
              }}
            >
              <span className="text-sm text-gray-700">{getColumnDisplayName(column)}</span>
              <X className={`h-3 w-3 ${isLastColumn ? "text-gray-300" : "text-gray-400"}`} />
            </DropdownMenuItem>
          );
        })}

        {/* Available Columns */}
        {availableColumns.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-xs text-gray-600">
              Available Columns ({availableColumns.length})
            </DropdownMenuLabel>
            {availableColumns.map((column) => (
              <DropdownMenuItem
                key={column.accessor}
                className="flex items-center justify-between p-2 cursor-pointer"
                onSelect={(e) => {
                  e.preventDefault(); // Prevent dropdown from closing
                  handleToggleColumn(column.accessor);
                }}
              >
                <span className="text-sm text-gray-600">{getColumnDisplayName(column)}</span>
                <Plus className="h-3 w-3 text-gray-400" />
              </DropdownMenuItem>
            ))}
          </>
        )}

        <DropdownMenuSeparator />

        {/* Reset Button */}
        <div className="p-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (onResetColumns) {
                onResetColumns();
              }
            }}
            className="w-full"
          >
            Reset to Default ({defaultColumns})
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ColumnControl;
