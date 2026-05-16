import { CustomTabs } from "@/components/ui/custom-tabs";
import { FileText, Mail } from "lucide-react";
import { useState } from "react";
import { EmailVerification } from "./EmailVerification";
import { Templates } from "./Templates";

export const EmailSettings = () => {
  const [activeTab, setActiveTab] = useState("emails");

  const tabs = [
    {
      id: "emails",
      label: "Emails",
      icon: Mail,
      content: <EmailVerification />,
    },
    {
      id: "templates",
      label: "Templates",
      icon: FileText,
      content: <Templates />,
    },
  ];

  return (
    <div>
      <div className="mb-2">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Email Settings</h1>
        <p className="text-gray-600">Manage your email verification and template settings.</p>
      </div>

      {/* Custom Tabs */}
      <CustomTabs
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
    </div>
  );
};
