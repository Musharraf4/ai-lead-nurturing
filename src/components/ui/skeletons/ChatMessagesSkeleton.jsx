import React from "react";

const ChatMessagesSkeleton = () => {
  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
      {/* Sent message skeleton */}
      <div className="flex justify-end">
        <div className="max-w-xs lg:max-w-md px-4 py-2 rounded-2xl bg-gray-200 animate-pulse">
          <div className="h-4 bg-gray-300 rounded w-48 mb-2"></div>
          <div className="h-3 bg-gray-300 rounded w-20"></div>
        </div>
      </div>

      {/* Received message skeleton */}
      <div className="flex justify-start">
        <div className="max-w-xs lg:max-w-md px-4 py-2 rounded-2xl bg-gray-200 animate-pulse">
          <div className="h-4 bg-gray-300 rounded w-40 mb-2"></div>
          <div className="h-3 bg-gray-300 rounded w-16"></div>
        </div>
      </div>

      {/* Sent message skeleton */}
      <div className="flex justify-end">
        <div className="max-w-xs lg:max-w-md px-4 py-2 rounded-2xl bg-gray-200 animate-pulse">
          <div className="h-4 bg-gray-300 rounded w-56 mb-2"></div>
          <div className="h-3 bg-gray-300 rounded w-24"></div>
        </div>
      </div>

      {/* Received message skeleton */}
      <div className="flex justify-start">
        <div className="max-w-xs lg:max-w-md px-4 py-2 rounded-2xl bg-gray-200 animate-pulse">
          <div className="h-4 bg-gray-300 rounded w-44 mb-2"></div>
          <div className="h-3 bg-gray-300 rounded w-20"></div>
        </div>
      </div>

      {/* Sent message skeleton */}
      <div className="flex justify-end">
        <div className="max-w-xs lg:max-w-md px-4 py-2 rounded-2xl bg-gray-200 animate-pulse">
          <div className="h-4 bg-gray-300 rounded w-52 mb-2"></div>
          <div className="h-3 bg-gray-300 rounded w-22"></div>
        </div>
      </div>
    </div>
  );
};

export default ChatMessagesSkeleton;
