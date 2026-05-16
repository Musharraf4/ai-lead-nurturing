import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, LogOut, User } from "lucide-react";

const Dropdown = ({ children, items, className = "", disabled = false }) => {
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

  return (
    <div
      className={`relative ${className}`}
      ref={dropdownRef}
    >
      <button
        onClick={toggleDropdown}
        disabled={disabled}
        className={`flex gap-1 items-center py-2 px-3 border rounded-lg transition-colors duration-200 text-sm ${
          disabled
            ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
            : "bg-white cursor-pointer border-gray-200 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-opacity-50"
        }`}
      >
        {children}
        <ChevronDown
          className={`w-4 h-4 transition-transform duration-200 ${
            disabled ? "text-gray-400" : "text-gray-500"
          } ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && !disabled && (
        <div className="absolute right-0 mt-2 min-w-30 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
          {items.map((item, index) => (
            <button
              key={index}
              onClick={() => {
                item.onClick();
                setIsOpen(false);
              }}
              className={`w-full flex items-center cursor-pointer space-x-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-200 ${
                item.danger ? "text-red-600 hover:bg-red-50" : ""
              }`}
            >
              {item.icon && (
                <div className="w-4 h-4 flex items-center justify-center">
                  {item.icon !== "placeholder" && <item.icon className="w-4 h-4" />}
                </div>
              )}
              <span className="text-nowrap">{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dropdown;
