import React from "react";

export const CustomTabs = ({ tabs, activeTab, onTabChange, className = "" }) => {
  return (
    <div className={`w-full ${className}`}>
      {/* Tab Navigation - Material UI Style */}
      <div className="relative mb-8">
        <div className="">
          <nav className="inline-flex border-b border-gray-200">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`
                    group relative flex items-center gap-2 px-4 py-4 text-sm font-medium border-b-2 transition-colors duration-200
                    ${
                      activeTab === tab.id
                        ? "text-primary border-primary"
                        : "text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300"
                    }
                  `}
                >
                  {Icon && <Icon className="h-4 w-4" />}
                  {tab.label}
                  {/* Active indicator */}
                  {activeTab === tab.id && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Tab Content - No Animation */}
      <div>{tabs.find((tab) => tab.id === activeTab)?.content}</div>
    </div>
  );
};
