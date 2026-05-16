import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { queryClient } from "@/queryClient";
import { useGetEmailTemplatesQuery, useSelectEmailTemplateMutation } from "@/services/emails";
import { useSelectedLocationStore } from "@/store/selectedLocation";
import { CheckCircle2, EyeIcon, FileText, Loader2 } from "lucide-react";
import { useState } from "react";

export const Templates = () => {
  const { selectedLocation } = useSelectedLocationStore();
  const { data: templates, isLoading } = useGetEmailTemplatesQuery({
    location_id: selectedLocation.id,
  });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { mutateAsync: selectTemplate, isPending: isSelectTemplatePending } =
    useSelectEmailTemplateMutation();

  const [previewTemplate, setPreviewTemplate] = useState(null);
  const handleSelectTemplate = (template) => {
    selectTemplate(
      { template_id: template.id, location_id: selectedLocation.id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["get-email-templates", selectedLocation.id] });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  const hasTemplates = templates && templates.length > 0;

  return (
    <div className="space-y-6">
      <Card className="p-6 min-h-[50vh]">
        {!hasTemplates ? (
          <div className="text-center py-12 text-gray-500">
            <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium mb-2">No templates yet</p>
            <p>Create your first email template to get started with outreach campaigns.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {templates.map((template) => (
              <Card
                key={template.id}
                className={`relative border transition-all duration-200 overflow-hidden flex flex-col ${
                  template.is_selected
                    ? "border-primary ring-1 ring-primary"
                    : "border-gray-200 hover:shadow-md"
                }`}
              >
                {/* Template Header */}
                <div className="p-4 border-b bg-gray-50 flex items-center justify-between gap-2 flex-shrink-0">
                  <h3 className="font-medium text-gray-900 truncate">{template.name}</h3>
                  <div className="flex items-center gap-2 ml-auto">
                    {/* <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setPreviewTemplate(template);
                        setIsDialogOpen(true);
                      }}
                    >
                      <EyeIcon className="h-5 w-5" />
                    </Button> */}
                    {template.is_selected ? (
                      <div className="text-primary">
                        <CheckCircle2 className="h-5 w-5" />
                      </div>
                    ) : (
                      <div>
                        <Button
                          size="sm"
                          onClick={() => {
                            handleSelectTemplate(template);
                          }}
                          variant="outline"
                          disabled={isSelectTemplatePending}
                        >
                          Select
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Template Preview Area */}
                <div className="flex-1 p-4 bg-white min-h-[420px] overflow-hidden">
                  {template.html_content ? (
                    <div className="h-full w-full border rounded-lg bg-gray-50 overflow-hidden pointer-events-none">
                      <iframe
                        title={`preview-${template.id}`}
                        className="w-full h-full border-0"
                        srcDoc={template.html_content}
                        style={{
                          transform: "scale(0.5)",
                          transformOrigin: "top left",
                          width: "200%",
                          height: "200%",
                        }}
                      />
                    </div>
                  ) : (
                    <div className="h-full w-full border rounded-lg bg-gray-50 flex items-center justify-center text-gray-500 text-sm">
                      No preview available
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </Card>

      {/* 🔍 Full Preview Modal */}
      <Dialog
        open={isDialogOpen}
        onOpenChange={() => setIsDialogOpen(false)}
      >
        <DialogContent className="w-[95vw] max-w-md sm:max-w-lg md:max-w-xl lg:max-w-2xl xl:max-w-3xl mx-auto rounded-2xl overflow-auto h-[95vh]">
          <DialogHeader>
            <DialogTitle>{previewTemplate?.name}</DialogTitle>
          </DialogHeader>
          <div className="border rounded-lg bg-gray-50 overflow-hidden">
            {previewTemplate?.html_content ? (
              <iframe
                title="template-preview"
                className="h-[70vh] border-0 pointer-events-none"
                srcDoc={previewTemplate.html_content}
              />
            ) : (
              <div className="text-center text-gray-500 py-12">No preview available</div>
            )}
          </div>
          <DialogClose
            aria-label="Close"
            onClick={() => setIsDialogOpen(false)}
            className="rounded-full py-1.5 px-3 text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition"
          >
            ✕
          </DialogClose>
        </DialogContent>
      </Dialog>
    </div>
  );
};
