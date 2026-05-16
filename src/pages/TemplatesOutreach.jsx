import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { queryClient } from "@/queryClient";
import { useGenerateEmailMutation } from "@/services/leads";
import {
  useActivateTemplateMutation,
  useCreateTemplateMutation,
  useDeleteTemplateMutation,
  useGetTemplatesQuery,
  useUpdateTouchPointMutation,
} from "@/services/templates";
import { useSelectedLocationStore } from "@/store/selectedLocation";
import {
  Check,
  Clock,
  FileText,
  Info,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
  XCircle
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { Tooltip } from "react-tooltip";

// Skeleton Components
const TemplateCardSkeleton = () => (
  <div className="p-4 space-y-1 rounded-xl border-2 bg-white border-gray-200">
    <div className="flex items-center justify-between">
      <div className="flex items-center justify-end">
        <Skeleton className="w-4 h-4 mr-1" />
        <Skeleton className="w-20 h-4" />
      </div>
      <div className="flex items-center justify-end gap-2">
        <Skeleton className="w-16 h-8" />
        <Skeleton className="w-8 h-8" />
      </div>
    </div>
    <Skeleton className="w-32 h-5" />
  </div>
);

// Template Card Component
const TemplateCard = ({
  template,
  isSelected,
  onClick,
  onDelete,
  onActivate,
  isActivating,
  hasActiveEmail,
}) => {
  // Check if template has all generated prompts
  const hasAllGeneratedPrompts = template.touchPoints?.every(
    (tp) => tp.generatedPrompt && tp.generatedPrompt.trim() !== ""
  );
  const hasAllIntervals = template.touchPoints?.every(
    (tp) =>
      tp.interval &&
      typeof tp.interval === "string" &&
      tp.interval.trim() !== ""
  );
  const handleCardClick = () => {
    onClick(template);
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    onDelete(template);
  };

  const handleActivateClick = (e) => {
    e.stopPropagation();
    e.preventDefault();
    onActivate(template);
  };

  return (
    <div
      className={`p-4 space-y-1 rounded-xl border-2 cursor-pointer ${
        isSelected
          ? "bg-primary/10 border-primary shadow-md"
          : "bg-white border-gray-200 hover:border-gray-300 hover:shadow-sm"
      }`}
      onClick={handleCardClick}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center justify-end">
          <FileText className="w-4 h-4 mr-1" />
          <p className="text-sm text-gray-600">
            {template.touchPointCount} touch point
            {template.touchPointCount !== 1 ? "s" : ""}
          </p>
        </div>
        <div className="flex items-center justify-end gap-2">
          {template.isActive ? (
            <Check className="w-5 h-5 text-green-500" />
          ) : (
            <>
              <div className="relative group">
                {!hasAllGeneratedPrompts && (
                  <Tooltip
                    id={`activate-tooltip-${template.id}`}
                    place="bottom"
                    className="z-50"
                    content="Please complete all touch points to activate"
                  />
                )}
                <div 
                  data-tooltip-id={!hasAllGeneratedPrompts ? `activate-tooltip-${template.id}` : undefined}
                  className="inline-block"
                >
                  <Button
                    onClick={handleActivateClick}
                    size="sm"
                    variant={"outline"}
                    disabled={
                      isActivating || !hasAllGeneratedPrompts || !hasAllIntervals
                    }
                    className={`h-8 px-3 ${
                      template.isActive
                        ? "bg-primary hover:bg-primary/90 text-white"
                        : "text-primary border-primary hover:bg-primary/10"
                    } ${
                      !hasAllGeneratedPrompts || !hasAllIntervals
                        ? "opacity-50 cursor-not-allowed"
                        : ""
                    }`}
                  >
                    Activate
                  </Button>
                </div>
              </div>
              <Button
                onClick={handleDeleteClick}
                size="sm"
                variant="ghost"
                className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </>
          )}
        </div>
      </div>

      <h3 className="font-semibold text-gray-900 text-base">{template.name}</h3>
    </div>
  );
};

// Touch Point Card Component
const TouchPointCard = ({ touchPoint, isShowingDetails, onShowDetails }) => {
  const handleCardClick = () => {
    onShowDetails(touchPoint);
  };

  return (
    <div
      className={`p-4 space-y-2 rounded-xl border cursor-pointer ${
        isShowingDetails
          ? "bg-primary/10 border-primary shadow-lg border-2"
          : "bg-white border-gray-200 hover:border-gray-300 hover:shadow-md hover:bg-gray-50"
      }`}
      onClick={handleCardClick}
    >
      {!touchPoint.generatedPrompt ? (
        // Empty state
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mb-3">
            <FileText className="w-6 h-6 text-primary/80" />
          </div>
          <p className="text-sm font-medium text-gray-900 mb-1">
            Touch point {touchPoint.touch_point_num} is empty
          </p>
          <p className="text-xs text-gray-500">
            Click to add a prompt and generate an AI response
          </p>
        </div>
      ) : (
        // Content state
        <div className="space-y-2 mt-2">
          <div>
            <p className="text-xs text-gray-500 mb-1">Prompt:</p>
            <p
              className={`text-xs line-clamp-2 ${
                isShowingDetails ? "text-gray-800 font-medium" : "text-gray-700"
              }`}
            >
              {touchPoint.prompt || "No prompt added"}
            </p>
          </div>
          {touchPoint.emailSample && (
            <div>
              <p className="text-xs text-gray-500 mb-1">Email Sample:</p>
              <p
                className={`text-xs line-clamp-2 ${
                  isShowingDetails
                    ? "text-gray-800 font-medium"
                    : "text-gray-700"
                }`}
              >
                {touchPoint.emailSample}
              </p>
            </div>
          )}
          <div>
            <p className="text-xs text-gray-500 mb-1">Generated Email:</p>
            <p
              className={`text-xs line-clamp-2 ${
                isShowingDetails ? "text-gray-800 font-medium" : "text-gray-700"
              }`}
            >
              {touchPoint.generatedPrompt}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

// Prompt Details Component
const PromptDetails = ({
  touchPoint,
  selectedLocation,
  handleUpdateTouchPoint,
  isUpdatingTouchPoint,
  selectedTemplate,
}) => {
  const { mutateAsync: generateEmail, isPending: isGenerating } =
    useGenerateEmailMutation();

  const getDefaultIntervalForTouchPoint = (touchPointNumber) => {
    if (touchPointNumber === 1) return "*/1 * * * *"; // Immediate
    if (touchPointNumber === 2) return "0 0 */3 * *"; // After 3 days
    if (touchPointNumber === 3) return "0 0 */8 * *"; // After 8 days
    return "";
  };

  // Helper function to get prompt placeholder based on touch point number
  const getPromptPlaceholderByNumber = (touchPointNumber) => {
    if (touchPointNumber === 1) {
      return `Write a professional and friendly welcome email for a new user.

The email should:
- Welcome the user to our platform
- Encourage them to visit the platform
- Invite them to explore available plans and subscriptions
- Explain that they can review features and choose what suits them best
- End with a clear but gentle call to action

Keep the tone warm, clear, and professional.
The message should feel helpful, not salesy.
Length should be short and easy to read.`;
    }
    if (touchPointNumber === 2) {
      return `Write a follow-up email to re-engage the user after the initial contact.

The email should:
- Reference the previous interaction or initial contact
- Provide additional value or information
- Address any potential concerns or questions
- Offer next steps or resources
- Maintain a helpful and supportive tone

Keep it conversational and personalized.
Focus on building trust and providing value.
Avoid being pushy or overly sales-focused.`;
    }
    if (touchPointNumber === 3) {
      return `Write a final nurturing email to maintain engagement and encourage action.

The email should:
- Summarize key benefits or value propositions
- Include a clear call-to-action
- Address any remaining objections
- Offer special incentives or resources if appropriate
- Maintain a professional yet friendly tone

Keep it concise and action-oriented.
Focus on moving the relationship forward.
End with a clear next step for the user.`;
    }
    return "Explain what type of email you want to send in this touch point...";
  };

  // Helper function to get email sample placeholder based on touch point number
  const getEmailSamplePlaceholderByNumber = (touchPointNumber) => {
    if (touchPointNumber === 1) {
      return `Subject: Welcome to our platform

Hi [User's Name],

We're glad to have you with us. We noticed your interest in visiting the platform, and we'd love for you to take a look around. When you log in, you'll be able to explore our available plans and subscription options, review features, and see what best fits your needs.

Everything is designed to be flexible and easy to understand, so you can choose a subscription with confidence and at your own pace. If you have any questions while exploring, our platform provides clear guidance to help you along the way.

Visit the platform anytime to get started and make the most of what's available to you.`;
    }
    if (touchPointNumber === 2) {
      return `Subject: Following up on your interest

Hi [User's Name],

I wanted to follow up on our previous conversation and see if you had a chance to explore the platform. I noticed you showed interest in [specific feature/plan], and I thought you might find it helpful to know about [relevant benefit or resource].

If you have any questions or would like to learn more about how we can help you achieve [specific goal], I'm here to assist. Feel free to reply to this email or schedule a quick call at your convenience.

Looking forward to helping you get the most out of our platform.`;
    }
    if (touchPointNumber === 3) {
      return `Subject: Last chance to unlock your potential

Hi [User's Name],

I wanted to reach out one more time because I believe our platform can truly help you [specific benefit]. Based on your interest in [specific area], I think you'd find [specific feature] particularly valuable.

We're offering [special incentive or resource] for users who get started this month. This could be the perfect opportunity to take the next step.

If you're ready to move forward, [clear call-to-action]. If you have any concerns or questions, I'm here to address them.

Let's make this happen!`;
    }
    return "Share a sample email here...";
  };

  const currentTouchPointIndex = selectedTemplate?.touchPoints?.findIndex(
    (tp) => tp.id === touchPoint?.id
  );
  const currentTouchPointNumber =
    currentTouchPointIndex !== undefined && currentTouchPointIndex !== -1
      ? currentTouchPointIndex + 1
      : 1;

  const [formData, setFormData] = useState(() => {
    const promptPlaceholder = getPromptPlaceholderByNumber(currentTouchPointNumber);
    const emailSamplePlaceholder = getEmailSamplePlaceholderByNumber(currentTouchPointNumber);
    return {
      prompt: touchPoint?.prompt?.trim() || promptPlaceholder,
      emailSample: touchPoint?.emailSample?.trim() || emailSamplePlaceholder,
      generatedPrompt: touchPoint?.generatedPrompt || "",
      interval:
        touchPoint?.interval ||
        getDefaultIntervalForTouchPoint(currentTouchPointNumber),
    };
  });

  // Track original generatedPrompt to detect changes
  const [originalGeneratedPrompt, setOriginalGeneratedPrompt] = useState(
    touchPoint?.generatedPrompt || ""
  );

  // Track original interval to detect changes
  const [originalInterval, setOriginalInterval] = useState(
    touchPoint?.interval || ""
  );

  // Update form data when touchPoint changes
  useEffect(() => {
    const promptPlaceholder = getPromptPlaceholderByNumber(currentTouchPointNumber);
    const emailSamplePlaceholder = getEmailSamplePlaceholderByNumber(currentTouchPointNumber);
    const newGeneratedPrompt = touchPoint?.generatedPrompt || "";
    const newInterval =
      touchPoint?.interval ||
      getDefaultIntervalForTouchPoint(currentTouchPointNumber);
    setFormData({
      prompt: touchPoint?.prompt?.trim() || promptPlaceholder,
      emailSample: touchPoint?.emailSample?.trim() || emailSamplePlaceholder,
      generatedPrompt: newGeneratedPrompt,
      interval: newInterval,
    });
    setOriginalGeneratedPrompt(newGeneratedPrompt);
    setOriginalInterval(newInterval);
  }, [touchPoint, currentTouchPointNumber]);

  // Get placeholder text based on touch point number (wrapper for backward compatibility)
  const getPromptPlaceholder = () => {
    return getPromptPlaceholderByNumber(currentTouchPointNumber);
  };

  // Get email sample placeholder text based on touch point number (wrapper for backward compatibility)
  const getEmailSamplePlaceholder = () => {
    return getEmailSamplePlaceholderByNumber(currentTouchPointNumber);
  };

  // Build schedule options dynamically based on touch point number
  const scheduleOptions = (() => {
    if (currentTouchPointNumber === 1) {
      return [
        { label: "Immediate", value: "*/1 * * * *" },
        { label: "Every 2 minutes", value: "*/2 * * * *" },
        { label: "Every 5 minutes", value: "*/5 * * * *" },
        { label: "Every 10 minutes", value: "*/10 * * * *" },
        { label: "Every 15 minutes", value: "*/15 * * * *" },
        { label: "Every 30 minutes", value: "*/30 * * * *" },
        { label: "Every hour", value: "0 * * * *" },
        { label: "Every 2 hours", value: "0 */2 * * *" },
        { label: "Every 4 hours", value: "0 */4 * * *" },
        { label: "Every 6 hours", value: "0 */6 * * *" },
        { label: "Every 12 hours", value: "0 */12 * * *" },
      ];
    }
    if (currentTouchPointNumber === 2) {
      return [
        { label: "After 1 day", value: "0 0 */1 * *" },
        { label: "After 2 days", value: "0 0 */2 * *" },
        { label: "After 3 days", value: "0 0 */3 * *" },
        { label: "After 4 days", value: "0 0 */4 * *" },
        { label: "After 5 days", value: "0 0 */5 * *" },
        { label: "After 7 days", value: "0 0 */7 * *" },
      ];
    }
    if (currentTouchPointNumber === 3) {
      return [
        { label: "After 8 days", value: "0 0 */8 * *" },
        { label: "After 10 days", value: "0 0 */10 * *" },
        { label: "After 14 days", value: "0 0 */14 * *" },
        { label: "After 15 days", value: "0 0 */15 * *" },
        { label: "After 18 days", value: "0 0 */18 * *" },
        { label: "After 21 days", value: "0 0 */21 * *" },
        { label: "After 24 days", value: "0 0 */24 * *" },
        { label: "After 1 month", value: "0 0 1 * *" },
      ];
    }
    // Default fallback
    return [
      { label: "Immediate", value: "*/1 * * * *" },
      { label: "Every 5 minutes", value: "*/5 * * * *" },
      { label: "Every hour", value: "0 * * * *" },
      { label: "Daily", value: "0 0 * * *" },
    ];
  })();

  const selectedScheduleLabel =
    scheduleOptions.find((opt) => opt.value === formData.interval)?.label || "";

  const handleGenerate = async () => {
    // Find the touch point number within the selected template
    const touchPointIndex = selectedTemplate?.touchPoints?.findIndex(
      (tp) => tp.id === touchPoint?.id
    );
    const touchPointNumber =
      touchPointIndex !== undefined && touchPointIndex !== -1
        ? touchPointIndex + 1
        : "Unknown";

    const fallbackEmail = "We are reaching out to you to activate your membership! By visiting us for the first time, you'll be explore all the exclusive benefits waiting for you. Don't miss out on our introductory discounts designed to make your experience even more rewarding. With our \"Discount Focus\" approach, we ensure that your first visit is not only enjoyable but also cost-effective. Take advantage of this special offer and start your journey with us today! We cant wait to welcome you and help you unlock all that your membership has to offer.";

    // Simulate API call
    await generateEmail(
      { ...formData, touchPointNumber, templateName: selectedTemplate?.name },
      {
        onSuccess: (data) => {
          setFormData((prev) => ({
            ...prev,
            generatedPrompt: data?.generatedEmail || fallbackEmail,
          }));
        },
        onError: () => {
          setFormData((prev) => ({
            ...prev,
            generatedPrompt: fallbackEmail,
          }));
        },
      }
    );
  };

  const handleUpdate = async () => {
    await handleUpdateTouchPoint(formData);
    // Reset original values after successful update to disable button until new changes
    setOriginalGeneratedPrompt(formData.generatedPrompt);
    setOriginalInterval(formData.interval);
    await queryClient.invalidateQueries({
      queryKey: ["get-templates", selectedLocation.id],
    });
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <h3 className="font-semibold text-gray-900">
          Touch point email details
        </h3>
        <p className="text-sm text-gray-600">
          Customize and generate AI responses for this touch point
        </p>
      </div>

      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        <div>
          <Label htmlFor="prompt" className="text-sm font-medium text-gray-700">
            Prompt for email body generation{" "}
            <span className="text-red-500">*</span>
          </Label>

          <Textarea
            id="prompt"
            rows={4}
            disabled={isGenerating || isUpdatingTouchPoint}
            value={formData.prompt}
            onChange={(e) => handleInputChange("prompt", e.target.value)}
          />
        </div>

        <div>
          <Label
            htmlFor="emailSample"
            className="text-sm font-medium text-gray-700"
          >
            Email Sample(Optional)
          </Label>
          <Textarea
            id="emailSample"
            rows={4}
            disabled={isGenerating || isUpdatingTouchPoint}
            value={formData.emailSample}
            onChange={(e) => handleInputChange("emailSample", e.target.value)}
          />
        </div>

        <div>
          <Label htmlFor="generatedPrompt" className="text-sm font-medium text-gray-700">
            Generated Email
          </Label>
          <Textarea
            id="generatedPrompt"
            rows={8}
            disabled={isGenerating || isUpdatingTouchPoint}
            value={formData.generatedPrompt}
            onChange={(e) => handleInputChange("generatedPrompt", e.target.value)}
            placeholder="Generated email will appear here..."
            className="mt-2 font-mono text-sm"
          />
          <div className="flex justify-end mt-2">
            <Button
              onClick={handleGenerate}
              disabled={
                isGenerating || isUpdatingTouchPoint || !formData.prompt.trim()
              }
              size="sm"
              variant="outline"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-3 h-3 mr-1 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <RefreshCw className="w-3 h-3 mr-1" />
                  Generate AI Response
                </>
              )}
            </Button>
          </div>
        </div>

        <hr />

        {/* Enhanced Schedule Configuration */}
        <div>
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h3 className="text-md font-semibold text-gray-900">
                Email Schedule Configuration
              </h3>
              <p className="text-sm text-gray-600">
                Configure when this touch point needs to be sent
              </p>
            </div>
          </div>

          {/* Touch Point Info */}
          {/* <div className="mb-4 p-3 bg-white rounded-lg border border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center">
                  <span className="text-xs font-semibold text-primary">
                    {currentTouchPointNumber}
                  </span>
                </div>
                <span className="text-sm font-medium text-gray-700">
                  Touch Point {currentTouchPointNumber}
                </span>
              </div>
              <Badge
                variant="outline"
                className="text-primary border-primary/70"
              >
                {currentTouchPointNumber === 1
                  ? "Immediate"
                  : currentTouchPointNumber === 2
                  ? "Follow-up"
                  : "Final"}
              </Badge>
            </div>
          </div> */}

          {/* Enhanced Schedule Options */}
          <div className="space-y-4">
            <div>
              <Tooltip
                id={`schedule-timing-tooltip-${touchPoint?.id}`}
                place="right"
                className="z-50 max-w-md"
                content={
                  currentTouchPointNumber === 1 ? (
                    <>
                      {selectedScheduleLabel ? (
                        <>
                          First email in sequence. Selected:{" "}
                          <span className="font-semibold">
                            {selectedScheduleLabel}
                          </span>
                          . <br />
                          <span className="font-semibold">Example:</span> Launch today → Touch Point 1 sent {selectedScheduleLabel.toLowerCase()}.
                        </>
                      ) : (
                        "This is the first email. Select when it should be sent."
                      )}
                    </>
                  ) : currentTouchPointNumber === 2 ? (
                    <>
                      Sent{" "}
                      <span className="font-semibold">
                        {selectedScheduleLabel || "after the selected delay"}
                      </span>{" "}
                      after Touch Point 1. <br />
                      <span className="font-semibold">Example:</span> If TP1 sent today → TP2 sent{" "}
                      {selectedScheduleLabel
                        ? selectedScheduleLabel.toLowerCase()
                        : "later"}
                      .
                    </>
                  ) : (
                    <>
                      Sent{" "}
                      <span className="font-semibold">
                        {selectedScheduleLabel || "after the selected delay"}
                      </span>{" "}
                      after Touch Point 2. <br />
                      <span className="font-semibold">Example:</span> If TP2 sent today → TP3 sent{" "}
                      {selectedScheduleLabel
                        ? selectedScheduleLabel.toLowerCase()
                        : "later"}
                      .
                    </>
                  )
                }
              />
              <div>
                <Label
                  htmlFor="scheduleInterval"
                  className="text-sm font-semibold text-gray-800 flex items-center space-x-2"
                >
                  <Clock className="w-4 h-4" />
                  <span>Schedule Timing</span>
                  <Info className="w-4 h-4 text-gray-400" data-tooltip-id={`schedule-timing-tooltip-${touchPoint?.id}`}/>
                </Label>
              </div>
            </div>

            <div>
              {selectedTemplate?.isActive && (
                <Tooltip
                  id={`deactivate-tooltip-${touchPoint?.id}`}
                  place="top"
                  className="z-50"
                  content={
                      <span>Deactivate template to modify schedule</span>
                  }
                />
              )}
              <div data-tooltip-id={selectedTemplate?.isActive ? `deactivate-tooltip-${touchPoint?.id}` : undefined}>
                <select
                  id="scheduleInterval"
                  value={formData.interval}
                  onChange={(e) => handleInputChange("interval", e.target.value)}
                  disabled={selectedTemplate?.isActive}
                  className={`w-full border-2 rounded-xl bg-white text-gray-700 text-sm h-12 px-4 focus:outline-none  focus:border-primary transition-all duration-200 ${
                    selectedTemplate?.isActive
                      ? "cursor-not-allowed opacity-60 border-gray-200"
                      : "border-gray-200 hover:border-blue-300"
                  }`}
                >
                  <option value={""} disabled>
                    {currentTouchPointNumber === 1
                      ? "Select frequency for initial emails"
                      : currentTouchPointNumber === 2
                      ? "Select follow-up timing"
                      : "Select final touch point timing"}
                  </option>
                  {scheduleOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        <Button
          onClick={handleUpdate}
          disabled={
            isGenerating ||
            isUpdatingTouchPoint ||
            formData.generatedPrompt === "" ||
            formData.prompt === "" ||
            formData.interval === ""
          }
          className="w-full"
        >
          {isUpdatingTouchPoint ? (
            <>
              <RefreshCw className="w-3 h-3 mr-1 animate-spin" />
              Updating...
            </>
          ) : (
            "Update"
          )}
        </Button>
      </div>
    </div>
  );
};

// Template Delete Confirmation Dialog Component
const TemplateDeleteConfirmationDialog = ({
  isOpen,
  onClose,
  onConfirm,
  template,
  loading = false,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader className="p-6 border-b border-gray-200">
          <div className="flex justify-end">
            <DialogClose
              onClick={onClose}
              className="cursor-pointer text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg"
            >
              <XCircle className="w-6 h-6" />
            </DialogClose>
          </div>
          <div className="flex items-center space-x-3">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
            </div>
            <div>
              <DialogTitle className="text-lg font-semibold text-gray-900">
                Delete Template
              </DialogTitle>
              <p className="text-sm text-gray-500">
                Are you sure you want to delete this template and all its touch
                points?
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className="px-6 py-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-xs text-gray-600">
              {template?.touchPointCount} touch point
              {template?.touchPointCount !== 1 ? "s" : ""} will be deleted
            </p>
          </div>
          <p className="text-sm text-gray-600 mt-4">
            This action cannot be undone. The template and all its touch points
            will be permanently removed.
          </p>
        </div>

        <div className="flex justify-end space-x-3 px-6 pb-6">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={onConfirm}
            disabled={loading}
          >
            Delete Template{" "}
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Add Template Dialog Component
const AddTemplateDialog = ({ isOpen, onClose, locationId }) => {
  const { mutateAsync: createTemplate, isPending: isCreating } =
    useCreateTemplateMutation();
  const [formData, setFormData] = useState({
    name: "",
    touchPointCount: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createTemplate(
      { ...formData, locationId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: ["get-templates", locationId],
          });
          onClose();
          setFormData({ name: "", touchPointCount: "" });
        },
        onError: () => {
          toast.error("Unable to create template");
        },
      }
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader className="p-6 border-b border-gray-200">
          <div className="flex justify-end">
            <DialogClose
              onClick={onClose}
              className="cursor-pointer text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg"
            >
              <XCircle className="w-6 h-6" />
            </DialogClose>
          </div>
          <div className="flex items-center space-x-3">
            <div>
              <DialogTitle className="text-lg font-semibold text-gray-900">
                Create a Campaign
              </DialogTitle>
              <p className="text-sm text-gray-500">
                Create a new outreach campaign with multiple touch points.
              </p>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-6">
          <div>
            <Label
              htmlFor="templateName"
              className="text-sm font-medium text-gray-700"
            >
              Template Name
            </Label>
            <Input
              id="templateName"
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="Enter template name"
              className="mt-2"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              The template name will be used to provide context for AI-generated
              responses
            </p>
          </div>

          <div>
            <Label
              htmlFor="touchPointCount"
              className="text-sm font-medium text-gray-700"
            >
              Number of Touch Points
            </Label>
            <Input
              id="touchPointCount"
              type="number"
              value={formData.touchPointCount}
              onChange={(e) => {
                const value =
                  e.target.value === "" ? "" : parseInt(e.target.value) || "";
                setFormData({ ...formData, touchPointCount: value });
              }}
              className="mt-2 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              required
            />
            {formData.touchPointCount !== "" &&
            (formData.touchPointCount < 1 || formData.touchPointCount > 3) ? (
              <p className="text-xs text-red-500 mt-1">
                Number of touch points must be between 1 and 3
              </p>
            ) : null}
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                !formData.name.trim() ||
                !formData.touchPointCount ||
                formData.touchPointCount < 1 ||
                formData.touchPointCount > 3 ||
                isCreating
              }
            >
              Create Template{" "}
              {isCreating && <Loader2 className="w-4 h-4 animate-spin" />}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
function Templates() {
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [showingDetailsTouchPoint, setShowingDetailsTouchPoint] =
    useState(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isTemplateDeleteDialogOpen, setIsTemplateDeleteDialogOpen] =
    useState(false);
  const [templateToDelete, setTemplateToDelete] = useState(null);
  const [showCreateButtonTooltip, setShowCreateButtonTooltip] = useState(false);
  const createButtonRef = useRef(null);
  const { selectedLocation } = useSelectedLocationStore();

  const { mutateAsync: deleteTemplate, isPending: isDeleting } =
    useDeleteTemplateMutation();
  const { mutateAsync: activateTemplate, isPending: isActivating } =
    useActivateTemplateMutation();
  const { mutateAsync: updateTouchPoint, isPending: isUpdatingTouchPoint } =
    useUpdateTouchPointMutation();
  const { data, isLoading: isLoadingTemplates } = useGetTemplatesQuery({
    locationId: selectedLocation.id,
  });

  const templates = !!data?.templates?.length
    ? data?.templates?.map((template) => ({
        id: template.id,
        name: template.name,
        touchPointCount: template.touch_points?.length || 0,
        isActive: template.is_active,
        touchPoints:
          template.touch_points
            ?.map((touchPoint) => ({
              id: touchPoint.id,
              prompt: touchPoint.prompt,
              emailSample: touchPoint.optional_email_sample || "",
              generatedPrompt: touchPoint.generated_email || "",
              touch_point_num: touchPoint.touch_point_num,
              interval: touchPoint.interval,
            }))
            ?.sort((a, b) => a.touch_point_num - b.touch_point_num) || [],
      }))
    : [];

  // Preselect active template by default (first active), else first template
  useEffect(() => {
    if (!selectedTemplate && templates.length > 0) {
      const active = templates.find((t) => t.isActive);
      const initial = active || templates[0];
      setSelectedTemplate(initial);
      if (initial.touchPoints && initial.touchPoints.length > 0) {
        setShowingDetailsTouchPoint(initial.touchPoints[0]);
      }
    }
  }, [templates, selectedTemplate]);

  // Check for onboarding tooltip flag
  useEffect(() => {
    const showTooltip = sessionStorage.getItem("showTemplateTooltip");
    if (showTooltip === "true") {
      setShowCreateButtonTooltip(true);
      sessionStorage.removeItem("showTemplateTooltip");
      
      // Auto-hide tooltip after 5 seconds
      const timer = setTimeout(() => {
        setShowCreateButtonTooltip(false);
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, []);

  const handleTemplateSelect = (template) => {
    setSelectedTemplate(template);
    // Auto-show details for the first touchPoint if available
    if (template.touchPoints && template.touchPoints.length > 0) {
      setShowingDetailsTouchPoint(template.touchPoints[0]);
    } else {
      setShowingDetailsTouchPoint(null);
    }
  };

  const handleShowDetails = (touchPoint) => {
    setShowingDetailsTouchPoint(touchPoint);
  };

  const handleDeleteTemplate = (template) => {
    setTemplateToDelete(template);
    setIsTemplateDeleteDialogOpen(true);
  };

  const handleActivate = (template) => {
    activateTemplate(
      { template_id: template.id, location_id: selectedLocation.id },
      {
        onSuccess: () => {
          // Update selectedTemplate state if it's the one being activated
          if (selectedTemplate?.id === template.id) {
            setSelectedTemplate((prev) => ({
              ...prev,
              isActive: true,
            }));
          }

          // Update cache for data consistency
          queryClient.setQueryData(
            ["get-templates", selectedLocation.id],
            (oldData) => {
              if (!oldData) return oldData;

              return {
                ...oldData,
                templates:
                  oldData.templates?.map((t) => ({
                    ...t,
                    is_active: t.id === template.id,
                  })) || [],
              };
            }
          );
        },
        onError: () => {
          toast.error("Unable to activate template");
        },
      }
    );
  };

  const confirmDeleteTemplate = () => {
    if (templateToDelete) {
      deleteTemplate(templateToDelete.id, {
        onSuccess: async () => {
          // Clear selected template if it was deleted
          if (selectedTemplate?.id === templateToDelete.id) {
            setSelectedTemplate(null);
            setShowingDetailsTouchPoint(null);
          }
          setIsTemplateDeleteDialogOpen(false);
          setTemplateToDelete(null);
          toast.success("Template deleted successfully");
          queryClient.invalidateQueries({
            queryKey: ["get-templates", selectedLocation.id],
          });
        },
        onError: () => {
          toast.error("Unable to delete template");
          setIsTemplateDeleteDialogOpen(false);
          setTemplateToDelete(null);
        },
      });
    }
  };

  const handleUpdateTouchPoint = (touchPoint) => {
    const { emailSample, prompt, generatedPrompt, interval } = touchPoint;

    // Find the touch point number within the selected template
    const touchPointIndex = selectedTemplate?.touchPoints?.findIndex(
      (tp) => tp.id === showingDetailsTouchPoint?.id
    );
    const touchPointNumber =
      touchPointIndex !== undefined && touchPointIndex !== -1
        ? touchPointIndex + 1
        : 1;

    updateTouchPoint(
      {
        emailSample,
        prompt,
        interval,
        generatedPrompt,
        id: showingDetailsTouchPoint?.id,
        touch_point_num: touchPointNumber,
      },
      {
        onSuccess: () => {
          // Update selectedTemplate state directly
          if (selectedTemplate) {
            setSelectedTemplate((prev) => ({
              ...prev,
              touchPoints: prev.touchPoints.map((tp) =>
                tp.id === showingDetailsTouchPoint?.id
                  ? {
                      ...tp,
                      prompt: prompt,
                      generatedPrompt: generatedPrompt,
                      emailSample: emailSample,
                      interval: interval,
                    }
                  : tp
              ),
            }));

            // Also update the showingDetailsTouchPoint to reflect changes
            setShowingDetailsTouchPoint((prev) => ({
              ...prev,
              prompt,
              generatedPrompt,
              emailSample,
              interval,
            }));
          }

          // Also update cache for data consistency
          queryClient.invalidateQueries({
            queryKey: ["get-templates", selectedLocation.id],
          });
        },
      }
    );
  };

  return (
    <section>
      <div className="flex sm:items-center justify-between flex-col sm:flex-row gap-2 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Outreach Campaigns</h1>
        <div className="flex gap-4 flex-col sm:flex-row relative">
          <Button 
            ref={createButtonRef}
            onClick={() => {
              setIsAddDialogOpen(true);
              setShowCreateButtonTooltip(false);
            }} 
            className="ml-auto"
          >
            <Plus className="w-4 h-4" />
            Create a Campaign
          </Button>
          {showCreateButtonTooltip && createButtonRef.current && (
            <div 
              className="absolute right-0 top-full mt-2 px-4 py-3 bg-gray-900 text-white text-sm rounded-lg shadow-lg z-[99999] whitespace-nowrap"
              style={{
                transform: 'translateX(0)',
              }}
            >
              <div className="flex items-center gap-2">
                <span>Click here to create a new campaign template</span>
                <button
                  onClick={() => setShowCreateButtonTooltip(false)}
                  className="ml-2 text-white hover:text-gray-300"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </div>
              <div className="absolute bottom-full right-4 w-0 h-0 border-l-4 border-r-4 border-b-4 border-transparent border-b-gray-900"></div>
            </div>
          )}
        </div>
      </div>
      <div className="overflow-x-auto scrollbar-hide">
        <div className="flex h-[calc(100vh-15.5rem)] space-x-6 min-w-5xl">
          {/* Templates Column */}
          <div className="w-80 flex-shrink-0">
            <div className="bg-white rounded-xl border border-gray-200 h-full">
              <div className="p-4 border-b border-gray-200">
                <h3 className="font-semibold text-gray-900">Templates</h3>
                <p className="text-sm text-gray-600">
                  Select a template to view touch points
                </p>
              </div>
              <div className="p-4 space-y-3 overflow-y-auto h-[calc(100%-5rem)]">
                {isLoadingTemplates ? (
                  // Show skeleton loaders while loading
                  Array.from({ length: 3 }).map((_, index) => (
                    <TemplateCardSkeleton key={index} />
                  ))
                ) : templates.length > 0 ? (
                  templates.map((template) => (
                    <TemplateCard
                      key={template.id}
                      template={template}
                      isSelected={selectedTemplate?.id === template.id}
                      onClick={handleTemplateSelect}
                      onDelete={handleDeleteTemplate}
                      onActivate={handleActivate}
                      isActivating={isActivating}
                      hasActiveEmail={data?.hasActiveEmail}
                    />
                  ))
                ) : (
                  // Show empty state when no templates
                  <div className="flex flex-col items-center justify-center h-full text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                      <FileText className="w-8 h-8 text-gray-400" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      No Templates Found
                    </h3>
                    <p className="text-sm text-gray-500 mb-6 max-w-sm">
                      You haven't created any outreach templates yet. Create
                      your first template to get started with automated lead
                      nurturing.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Touch Points Column */}
          {selectedTemplate && (
            <div className="w-80 flex-shrink-0">
              <div className="bg-white rounded-xl border border-gray-200 h-full">
                <div className="p-4 border-b border-gray-200">
                  <h3 className="font-semibold text-gray-900">Touch Points</h3>
                  <p className="text-sm text-gray-600">
                    {selectedTemplate.touchPointCount} touch point
                    {selectedTemplate.touchPointCount !== 1 ? "s" : ""} in{" "}
                    {selectedTemplate.name}
                  </p>
                </div>
                <div className="p-4 space-y-4 overflow-y-auto h-[calc(100%-5rem)]">
                  {selectedTemplate.touchPoints.length > 0 ? (
                    selectedTemplate.touchPoints.map((touchPoint) => (
                      <div key={touchPoint.id} className="space-y-2">
                        <div className="flex justify-end">
                          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                            Touch Point {touchPoint.touch_point_num}
                          </span>
                        </div>
                        <TouchPointCard
                          touchPoint={touchPoint}
                          isShowingDetails={
                            showingDetailsTouchPoint?.id === touchPoint.id
                          }
                          onShowDetails={handleShowDetails}
                        />
                      </div>
                    ))
                  ) : (
                    <>asd</>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Prompt Details Column */}
          {showingDetailsTouchPoint && (
            <div className="flex-1">
              <div className="bg-white rounded-xl border border-gray-200 h-full">
                <PromptDetails
                  touchPoint={showingDetailsTouchPoint}
                  handleUpdateTouchPoint={handleUpdateTouchPoint}
                  isUpdatingTouchPoint={isUpdatingTouchPoint}
                  selectedTemplate={selectedTemplate}
                  selectedLocation={selectedLocation}
                />
              </div>
            </div>
          )}

          {/* Show skeleton for prompt details when loading */}
        </div>
      </div>

      <AddTemplateDialog
        isOpen={isAddDialogOpen}
        onClose={() => setIsAddDialogOpen(false)}
        locationId={selectedLocation?.id}
      />

      <TemplateDeleteConfirmationDialog
        isOpen={isTemplateDeleteDialogOpen}
        onClose={() => {
          setIsTemplateDeleteDialogOpen(false);
          setTemplateToDelete(null);
        }}
        loading={isDeleting}
        onConfirm={confirmDeleteTemplate}
        template={templateToDelete}
      />
    </section>
  );
}

export default Templates;
