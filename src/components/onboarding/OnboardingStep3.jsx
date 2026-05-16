import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { queryClient } from "@/queryClient";
import { useGenerateEmailMutation } from "@/services/leads";
import { useUpdateTouchPointMutation } from "@/services/templates";
import { Clock, FileText, Info, Loader2, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Tooltip } from "react-tooltip";

export const OnboardingStep3 = ({
  templatesData,
  isTemplatesLoading,
  onGoToTemplates,
  onBack,
  onFinish,
  selectedLocation,
  onFinishLater,
}) => {
  const { mutateAsync: generateEmail, isPending: isGenerating } = useGenerateEmailMutation();
  const { mutateAsync: updateTouchPoint, isPending: isUpdatingTouchPoint } = useUpdateTouchPointMutation();
  const [disabled, setDisabled] = useState(false);
  // Find default/example template - look for templates with "default" or "example" in name (case insensitive)
  // or use the first template as an example
  const defaultTemplate = templatesData?.templates?.find(
    (t) =>
      t.name?.toLowerCase().includes("default") ||
      t.name?.toLowerCase().includes("example") ||
      t.name?.toLowerCase().includes("demo")
  ) || templatesData?.templates?.[0];

  const sortedTouchPoints = defaultTemplate?.touch_points
    ?.sort((a, b) => a.touch_point_num - b.touch_point_num) || [];

  // State for form data for each touch point
  const [touchPointForms, setTouchPointForms] = useState({});
  // State for active tab
  const [activeTab, setActiveTab] = useState("1");
  // State to track which touch points have been updated
  const [updatedTouchPoints, setUpdatedTouchPoints] = useState(new Set());

  // Initialize form data when template or touch points change
  useEffect(() => {
    if (sortedTouchPoints.length > 0) {
      const initialForms = {};
      const initialUpdated = new Set();
      sortedTouchPoints.forEach((tp) => {
        initialForms[tp.id] = {
          prompt: tp.prompt?.trim() || getPromptPlaceholder(tp.touch_point_num),
          emailSample: tp.optional_email_sample?.trim() || getEmailSamplePlaceholder(tp.touch_point_num),
          generatedPrompt: tp.generated_email?.trim() || "",
          interval: tp.interval || getDefaultIntervalForTouchPoint(tp.touch_point_num),
        };
        // If touch point already has all required data, mark it as updated
        if (tp.generated_email?.trim() && tp.prompt?.trim() && tp.interval) {
          initialUpdated.add(tp.id);
        }
      });
      setTouchPointForms(initialForms);
      setUpdatedTouchPoints(initialUpdated);
      // Set initial active tab to first touch point
      if (sortedTouchPoints[0]?.id) {
        setActiveTab(sortedTouchPoints[0].id.toString());
      }
    }
  }, [sortedTouchPoints]);

  // Get placeholder text based on touch point number
  const getPromptPlaceholder = (touchPointNumber) => {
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

    return "Explain what type of email you want to send in this touch point...";
  };

  // Get default interval for touch point
  const getDefaultIntervalForTouchPoint = (touchPointNumber) => {
    if (touchPointNumber === 1) return "*/1 * * * *"; // Immediate
    if (touchPointNumber === 2) return "0 0 */3 * *"; // After 3 days
    if (touchPointNumber === 3) return "0 0 */8 * *"; // After 8 days
    return "";
  };

  // Get schedule options based on touch point number
  const getScheduleOptions = (touchPointNumber) => {
    if (touchPointNumber === 1) {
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
    if (touchPointNumber === 2) {
      return [
        { label: "After 1 day", value: "0 0 */1 * *" },
        { label: "After 2 days", value: "0 0 */2 * *" },
        { label: "After 3 days", value: "0 0 */3 * *" },
        { label: "After 4 days", value: "0 0 */4 * *" },
        { label: "After 5 days", value: "0 0 */5 * *" },
        { label: "After 7 days", value: "0 0 */7 * *" },
      ];
    }
    if (touchPointNumber === 3) {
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
  };

  // Get email sample placeholder text based on touch point number
  const getEmailSamplePlaceholder = (touchPointNumber) => {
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

  const handleInputChange = (touchPointId, field, value) => {
    setTouchPointForms((prev) => ({
      ...prev,
      [touchPointId]: {
        ...prev[touchPointId],
        [field]: value,
      },
    }));
  };

  const handleGenerate = async (touchPoint) => {
    const formData = touchPointForms[touchPoint.id];
    if (!formData?.prompt?.trim()) {
      toast.error("Please enter a prompt first");
      return;
    }

    const fallbackEmail = "We are reaching out to you to activate your membership! By visiting us for the first time, you'll be explore all the exclusive benefits waiting for you. Don't miss out on our introductory discounts designed to make your experience even more rewarding. With our \"Discount Focus\" approach, we ensure that your first visit is not only enjoyable but also cost-effective. Take advantage of this special offer and start your journey with us today! We cant wait to welcome you and help you unlock all that your membership has to offer.";

    try {
      const data = await generateEmail({
        ...formData,
        touchPointNumber: touchPoint.touch_point_num,
        templateName: defaultTemplate?.name,
      });

      const generatedEmail = data?.generatedEmail || fallbackEmail;
      handleInputChange(touchPoint.id, "generatedPrompt", generatedEmail);
    } catch (error) {
      handleInputChange(touchPoint.id, "generatedPrompt", fallbackEmail);
    }
  };

  const handleUpdate = async (touchPoint) => {
    const formData = touchPointForms[touchPoint.id];
    if (!formData?.generatedPrompt?.trim()) {
      toast.error("Please generate an email first");
      return;
    }

    try {
      await updateTouchPoint({
        id: touchPoint.id,
        prompt: formData.prompt,
        emailSample: formData.emailSample,
        generatedPrompt: formData.generatedPrompt,
        interval: formData.interval || getDefaultIntervalForTouchPoint(touchPoint.touch_point_num),
        touch_point_num: touchPoint.touch_point_num,
      });

      // Mark this touch point as updated
      setUpdatedTouchPoints((prev) => new Set([...prev, touchPoint.id]));

      // Switch to next tab if available
      const currentIndex = sortedTouchPoints.findIndex((tp) => tp.id === touchPoint.id);
      if (currentIndex !== -1 && currentIndex < sortedTouchPoints.length - 1) {
        const nextTouchPoint = sortedTouchPoints[currentIndex + 1];
        setActiveTab(nextTouchPoint.id.toString());
      }

      // Invalidate templates query to refresh data
      if (selectedLocation?.id) {
        queryClient.invalidateQueries({
          queryKey: ["get-templates", selectedLocation.id],
        });
      }

    } catch (error) {
      toast.error("Unable to update touch point");
    }
  };

  // Check if all touch points have generated emails
  const allTouchPointsHaveGeneratedEmails = sortedTouchPoints.length > 0 &&
    sortedTouchPoints.every((touchPoint) => {
      const formData = touchPointForms[touchPoint.id];
      return formData?.generatedPrompt?.trim() || false;
    });

  // Check if all touch points have been updated
  const allTouchPointsUpdated = sortedTouchPoints.length > 0 &&
    sortedTouchPoints.every((touchPoint) => updatedTouchPoints.has(touchPoint.id));

  // Determine button state and tooltip content
  const isButtonDisabled = disabled || !allTouchPointsHaveGeneratedEmails || !allTouchPointsUpdated;
  const tooltipContent = isButtonDisabled
    ? "To finish setup, you need to generate emails and update all touch points"
    : "By finishing the setup, your campaign will be activated and emails will begin sending to your leads.";

  const handleFinish = async () => {
    if (!defaultTemplate) {
      toast.error("No template found");
      return;
    }

    setDisabled(true);

    try {
      // Build complete template object with updated touch points
      const updatedTemplate = {
        ...defaultTemplate,
        touch_points: sortedTouchPoints.map((touchPoint) => {
          const formData = touchPointForms[touchPoint.id] || {
            prompt: touchPoint.prompt || "",
            emailSample: touchPoint.optional_email_sample || "",
            generatedPrompt: touchPoint.generated_email || "",
            interval: touchPoint.interval || getDefaultIntervalForTouchPoint(touchPoint.touch_point_num),
          };

          return {
            ...touchPoint,
            prompt: formData.prompt,
            optional_email_sample: formData.emailSample,
            generated_email: formData.generatedPrompt,
            interval: formData.interval || getDefaultIntervalForTouchPoint(touchPoint.touch_point_num),
          };
        }),
      };

      // Pass the complete template object to onFinish and wait for it to complete
      await onFinish(updatedTemplate);
    } catch (error) {
      // Error handling is done in the parent component
      console.error("Error finishing onboarding:", error);
    } finally {
      setDisabled(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Outreach Templates
        </h3>
        <p className="text-sm text-gray-600 mb-6">
          We've suggested a default template for you. You can add more templates later in the Templates section.
        </p>
      </div> */}

      {isTemplatesLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        </div>
      ) : (
        <div className="space-y-4">
          {!defaultTemplate ? (
            <div className="bg-gray-50 rounded-xl p-6 border border-gray-200 text-center">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-sm text-gray-600 mb-4">
                No templates found. Click below to create your first template.
              </p>
              <Button onClick={onGoToTemplates}>
                Go to Templates
              </Button>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="p-4 border-b border-gray-200 bg-gray-50 flex justify-between flex-wrap gap-2">
                <div>
                  <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                    {defaultTemplate.name}
                  </h4>
                  <p className="text-sm text-gray-600 mt-1">
                    {sortedTouchPoints.length} touch point{sortedTouchPoints.length !== 1 ? "s" : ""} in {defaultTemplate.name}
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={onBack}
                  className="ml-auto"
                >
                  Create new campaign
                </Button>
              </div>
              <div className="p-4">
                {sortedTouchPoints.length > 0 ? (
                  <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${sortedTouchPoints.length}, 1fr)` }}>
                      {sortedTouchPoints.map((touchPoint) => (
                        <TabsTrigger key={touchPoint.id} value={touchPoint.id.toString()}>
                          Touch Point {touchPoint.touch_point_num}
                        </TabsTrigger>
                      ))}
                    </TabsList>
                    {sortedTouchPoints.map((touchPoint, index) => {
                      const formData = touchPointForms[touchPoint.id] || {
                        prompt: "",
                        emailSample: "",
                        generatedPrompt: "",
                        interval: getDefaultIntervalForTouchPoint(touchPoint.touch_point_num),
                      };

                      const scheduleOptions = getScheduleOptions(touchPoint.touch_point_num);
                      const selectedScheduleLabel = scheduleOptions.find((opt) => opt.value === formData.interval)?.label || "";

                      return (
                        <TabsContent key={touchPoint.id} value={touchPoint.id.toString()} className="mt-4">
                          <div className="space-y-4 p-4 rounded-xl border bg-white border-gray-200  max-h-[220px] overflow-auto">
                            <div className="flex justify-between items-center">
                              <span className="text-sm font-semibold text-gray-700">
                                Touch Point {touchPoint.touch_point_num}
                              </span>
                            </div>

                            {/* Prompt Field */}
                            <div>
                              <Label htmlFor={`prompt-${touchPoint.id}`} className="text-sm font-medium text-gray-700">
                                Prompt for email body generation{" "}
                                <span className="text-red-500">*</span>
                              </Label>
                              <Textarea
                                id={`prompt-${touchPoint.id}`}
                                rows={4}
                                disabled={isGenerating || isUpdatingTouchPoint}
                                value={formData.prompt}
                                onChange={(e) => handleInputChange(touchPoint.id, "prompt", e.target.value)}
                                className="mt-2"
                              />
                            </div>

                            {/* Email Sample Field */}
                            <div>
                              <Label
                                htmlFor={`emailSample-${touchPoint.id}`}
                                className="text-sm font-medium text-gray-700"
                              >
                                Email Sample (Optional)
                              </Label>
                              <Textarea
                                id={`emailSample-${touchPoint.id}`}
                                rows={4}
                                disabled={isGenerating || isUpdatingTouchPoint}
                                value={formData.emailSample}
                                onChange={(e) => handleInputChange(touchPoint.id, "emailSample", e.target.value)}
                                className="mt-2"
                              />
                            </div>

                            {/* Generated Prompt Field */}
                            <div>
                              <Label htmlFor={`generatedPrompt-${touchPoint.id}`} className="text-sm font-medium text-gray-700">
                                Generated Email
                              </Label>
                              <Textarea
                                id={`generatedPrompt-${touchPoint.id}`}
                                rows={6}
                                disabled={isGenerating || isUpdatingTouchPoint}
                                value={formData.generatedPrompt}
                                onChange={(e) => handleInputChange(touchPoint.id, "generatedPrompt", e.target.value)}
                                placeholder="Generated email will appear here..."
                                className="mt-2"
                              />
                              <div className="flex justify-end gap-2">
                                <Button
                                  onClick={() => handleGenerate(touchPoint)}
                                  disabled={
                                    isGenerating || isUpdatingTouchPoint || !formData.prompt.trim()
                                  }
                                  size="sm"
                                  className="mt-2"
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

                            {/* Schedule Timing Field */}
                            <div>
                              <Label
                                htmlFor={`scheduleInterval-${touchPoint.id}`}
                                className="text-sm font-semibold text-gray-800 flex items-center space-x-2"
                              >
                                <Clock className="w-4 h-4" />
                                <span>Schedule Timing</span>
                              </Label>
                              <select
                                id={`scheduleInterval-${touchPoint.id}`}
                                value={formData.interval}
                                onChange={(e) => handleInputChange(touchPoint.id, "interval", e.target.value)}
                                disabled={isGenerating || isUpdatingTouchPoint}
                                className={`w-full border-2 rounded-xl bg-white text-gray-700 text-sm h-12 px-4 focus:outline-none focus:border-primary transition-all duration-200 mt-2 ${isGenerating || isUpdatingTouchPoint
                                  ? "cursor-not-allowed opacity-60 border-gray-200"
                                  : "border-gray-200 hover:border-blue-300"
                                  }`}
                              >
                                <option value={""} disabled>
                                  {touchPoint.touch_point_num === 1
                                    ? "Select frequency for initial emails"
                                    : touchPoint.touch_point_num === 2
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

                            <div className="flex justify-end gap-2">

                              {/* Update Button */}
                              <Button
                                onClick={() => handleUpdate(touchPoint)}
                                disabled={
                                  isGenerating ||
                                  isUpdatingTouchPoint ||
                                  !formData.generatedPrompt.trim() ||
                                  !formData.prompt.trim() ||
                                  !formData.interval
                                }
                                size="sm"
                              >
                                {isUpdatingTouchPoint ? (
                                  <>
                                    <RefreshCw className="w-3 h-3 mr-1 animate-spin" />
                                    Updating...
                                  </>
                                ) : (
                                  `Update Touch Point ${index + 1}`
                                )}
                              </Button>
                            </div>
                          </div>
                        </TabsContent>
                      );
                    })}
                  </Tabs>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p className="text-sm">No touch points configured</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex justify-end gap-4 pt-4 border-t border-gray-200">
        <Tooltip
          id="finish-setup-tooltip"
          place="top"
          className="z-50 max-w-xs md:max-w-md"
          content={tooltipContent}
        />
        <Button
          variant="outline"
          onClick={onFinishLater}
        >
          Finish Later
        </Button>
        <div data-tooltip-id="finish-setup-tooltip">
          <Button
            onClick={handleFinish}
            disabled={isButtonDisabled}
          >
            Finish Setup
          </Button>
        </div>
      </div>
    </div>
  );
};

