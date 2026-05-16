import React from "react";
import ColumnControl from "./ColumnControl";

export const GenericTable = ({
  columns,
  data,
  // page,
  // pageSize,
  // total,
  // onPageChange,
  isLoading,
  // hidePagination,
  minVisibleColumns = 1,
  showColumnControl = false,
  onColumnToggle,
  onResetColumns,
  allColumns = [],
  visibleColumns = [],
  title,
  description,
}) => {
  return (
    <div className="flex flex-col h-full">
      {/* Optional Header Section - Fixed */}
      {(title || description || showColumnControl) && (
        <div className="px-6 py-4 border-b border-gray-200 bg-white flex-shrink-0">
          <div className="flex sm:flex-row flex-col justify-between gap-3">
            <div>
              {title && <h3 className="text-lg font-semibold text-gray-900">{title}</h3>}
              {description && <p className="text-sm text-gray-500 mt-1">{description}</p>}
            </div>
            <div className="ml-auto">
              {showColumnControl && (
                <ColumnControl
                  allColumns={allColumns}
                  visibleColumns={visibleColumns}
                  onToggleColumn={onColumnToggle}
                  onResetColumns={onResetColumns}
                  defaultColumns={5}
                  minVisibleColumns={minVisibleColumns}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Table Container with Fixed Header and Scrollable Body */}
      <div className="flex-1 overflow-hidden">
        <div className="h-full overflow-auto">
          {/* Desktop Table View - Hidden on mobile */}
          <div className="hidden md:block">
            <table className="w-full divide-y divide-gray-200">
              {/* Fixed Header */}
              <thead className="bg-gray-50 sticky top-0 z-10">
                <tr>
                  {columns.map((col, i) => (
                    <th
                      key={i}
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap bg-gray-50"
                      style={{ minWidth: col.minWidth || "120px" }}
                    >
                      {col.header}
                    </th>
                  ))}
                </tr>
              </thead>

              {/* Scrollable Body */}
              {isLoading ? (
                <tbody className="bg-white divide-y divide-gray-200 animate-pulse">
                  {Array.from({ length: 5 }).map((_, rowIndex) => (
                    <tr key={rowIndex}>
                      {columns.map((col, colIndex) => (
                        <td
                          key={colIndex}
                          className="px-6 py-4 whitespace-nowrap"
                          style={{ minWidth: col.minWidth || "120px" }}
                        >
                          <div className="h-4 bg-gray-200 rounded w-20 md:w-32" />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              ) : (
                <tbody className="bg-white divide-y divide-gray-200">
                  {data?.length > 0 ? (
                    data?.map((row, rowIndex) => (
                      <tr
                        key={rowIndex}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        {columns.map((col, colIndex) => (
                          <td
                            key={colIndex}
                            className="px-6 py-4 whitespace-nowrap"
                            style={{ minWidth: col.minWidth || "120px" }}
                          >
                            {col.render ? col.render(row[col.accessor], row) : row[col.accessor]}
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={columns.length}
                        className="px-6 py-4 text-center text-gray-500"
                      >
                        No data found
                      </td>
                    </tr>
                  )}
                </tbody>
              )}
            </table>
          </div>

          {/* Mobile Card View - Visible only on screens smaller than md */}
          <div className="md:hidden">
            {isLoading ? (
              <div className="space-y-4 p-4">
                {Array.from({ length: 5 }).map((_, rowIndex) => (
                  <div
                    key={rowIndex}
                    className="bg-white border border-gray-200 rounded-lg p-4 animate-pulse"
                  >
                    <div className="space-y-3">
                      {columns.map((col, colIndex) => (
                        <div
                          key={colIndex}
                          className="flex justify-between items-center"
                        >
                          <div className="h-4 bg-gray-200 rounded w-20" />
                          <div className="h-4 bg-gray-200 rounded w-24" />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4 p-4">
                {data?.length > 0 ? (
                  data?.map((row, rowIndex) => (
                    <div
                      key={rowIndex}
                      className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="space-y-3">
                        {columns.map((col, colIndex) => (
                          <div
                            key={colIndex}
                            className="flex justify-between items-center"
                          >
                            <span className="text-sm font-medium text-gray-500 tracking-wider">
                              {col.header}:
                            </span>
                            <span className="text-sm text-gray-900 text-right flex-1 ml-2 flex justify-end">
                              {col.render ? col.render(row[col.accessor], row) : row[col.accessor]}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="bg-white border border-gray-200 rounded-lg p-8 text-center text-gray-500">
                    No data found
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
