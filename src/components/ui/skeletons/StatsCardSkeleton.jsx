import React from "react";

export const StatsCardSkeleton = () => (
  <>
    <div className="flex items-start justify-between mb-3 sm:mb-4">
      <div className="flex items-center space-x-2 sm:space-x-3">
        {/* Icon placeholder */}
        <div className="p-2 sm:p-3 rounded-lg bg-gray-200 w-10 h-10 sm:w-12 sm:h-12 flex-shrink-0" />
      </div>

      {/* Value placeholder */}
      <div className="text-right flex-shrink-0">
        <div className="h-5 w-12 sm:h-6 sm:w-16 bg-gray-200 rounded" />
      </div>
    </div>

    <div className="mt-auto">
      {/* Title placeholder */}
      <div className="h-3 w-16 sm:h-4 sm:w-20 md:w-32 bg-gray-200 rounded" />
  </div>
  </>
);
