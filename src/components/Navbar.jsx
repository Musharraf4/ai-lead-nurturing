import logo from "../assets/efc.svg";

function Navbar() {
  return (
    <nav className="sticky top-0 z-50 bg-white shadow-sm border-b border-gray-200">
      <div className="w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-1">
            <img src={logo} alt="logo" className="h-8" />
            <div
              className=" text-[#143D5C] text-3xl"
              style={{ fontWeight: "600" }}
            >
              Lead Nurturing
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
