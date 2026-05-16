import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, Building, MapPin, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const SelectDropdown = ({
  options = [],
  value,
  onValueChange,
  placeholder = "Select an option",
  className = "",
  disabled = false,
  type = "default", // "company" or "location"
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleDropdown = () => {
    if (!disabled) {
      setIsOpen(!isOpen);
    }
  };

  const handleOptionClick = (option) => {
    onValueChange(option);
    setIsOpen(false);
  };

  const selectedOption = options.find((option) => option.id === value?.id);

  return (
    <div
      className={cn("relative w-full", className)}
      ref={dropdownRef}
    >
      <button
        onClick={toggleDropdown}
        disabled={disabled}
        className={cn(
          "w-full flex items-center justify-between p-4 bg-white border-2 rounded-xl shadow-lg transition-all duration-300",
          "hover:shadow-xl hover:scale-[1.02] focus:outline-none focus:ring-1 focus:ring-primary",
          disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:border-primary/20",
          value ? "border-primary bg-gradient-to-r from-primary/10 to-indigo-50" : "border-gray-200"
        )}
      >
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {type === "company" ? (
            <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-r from-primary/10 to-indigo-100 rounded-xl flex items-center justify-center shadow-md">
              <Building className="w-5 h-5 text-primary" />
            </div>
          ) : (
            <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-r from-primary/10 to-indigo-100 rounded-xl flex items-center justify-center shadow-md">
              <MapPin className="w-5 h-5 text-primary" />
            </div>
          )}

          <div className="flex-1 min-w-0 text-left">
            {selectedOption ? (
              <div>
                <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                  {type === "company" ? "Company" : "Location"}
                </p>
                <p className="text-lg font-bold text-gray-900 truncate">{selectedOption.name}</p>
                {type === "location" && selectedOption.roles && (
                  <p className="text-sm text-gray-600 capitalize">
                    {selectedOption.roles[0] || "Staff"}
                  </p>
                )}
              </div>
            ) : (
              <div>
                <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                  {type === "company" ? "Company" : "Location"}
                </p>
                <p className="text-lg font-medium text-gray-400">{placeholder}</p>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {value && (
            <div className="w-6 h-6 bg-gradient-to-r from-primary to-indigo-600 rounded-full flex items-center justify-center shadow-lg">
              <Check className="w-3 h-3 text-white" />
            </div>
          )}
          <ChevronDown
            className={cn(
              "w-5 h-5 text-gray-500 transition-transform duration-300",
              isOpen && "rotate-180"
            )}
          />
        </div>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-gray-200 py-2 z-50 max-h-80 overflow-y-auto">
          {options.length === 0 ? (
            <div className="px-4 py-8 text-center text-gray-500">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                {type === "company" ? (
                  <Building className="w-6 h-6 text-gray-400" />
                ) : (
                  <MapPin className="w-6 h-6 text-gray-400" />
                )}
              </div>
              <p className="text-sm font-medium">No {type}s available</p>
              <p className="text-xs text-gray-400 mt-1">
                {type === "company" ? "No companies found" : "Select a company first"}
              </p>
            </div>
          ) : (
            options.map((option, index) => (
              <button
                key={option.id}
                onClick={() => handleOptionClick(option)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 text-left transition-all duration-200",
                  "hover:bg-gradient-to-r hover:from-primary/10 hover:to-indigo-50 hover:shadow-sm",
                  value?.id === option.id && "bg-gradient-to-r from-primary/10 to-indigo-50"
                )}
              >
                <div
                  className={cn(
                    "flex-shrink-0 w-8 h-8 bg-gradient-to-r from-primary/10 to-indigo-100 rounded-lg flex items-center justify-center shadow-sm"
                  )}
                >
                  {type === "company" ? (
                    <Building className="w-4 h-4 text-primary" />
                  ) : (
                    <MapPin className="w-4 h-4 text-primary" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-base font-semibold text-gray-900 truncate">{option.name}</p>
                  {type === "location" && option.roles && (
                    <div className="flex items-center gap-2 mt-1">
                      <Users className="w-3 h-3 text-gray-400" />
                      <p className="text-sm text-gray-600 capitalize">
                        {option.roles[0] || "Staff"}
                      </p>
                    </div>
                  )}
                </div>

                {value?.id === option.id && (
                  <div className="flex-shrink-0 w-5 h-5 bg-gradient-to-r from-primary to-indigo-600 rounded-full flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default SelectDropdown;
