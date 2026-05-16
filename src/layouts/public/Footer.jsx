import React from "react";

const Footer = () => {
  return (
    <footer className="bg-white/95 backdrop-blur-lg border-t border-gray-200/60 mt-auto shadow-sm relative z-0">
      <div className=" mx-auto px-6 py-6">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div className="flex items-center space-x-2">
            <div className="text-sm text-gray-600 font-medium">
              © {new Date().getFullYear()} Lead Nurturing. All rights reserved.
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
