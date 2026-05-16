import React from "react";
import { toast } from "react-toastify";

/**
 * ToastMessage component for displaying toast notifications
 * @param {Object} props Component props
 * @param {string} props.type Type of toast (success, error, info, warning)
 * @param {string} props.message Message to display in the toast
 * @returns {null} This component doesn't render anything as we use the global ToastContainer
 */
const ToastMessage = ({ type = "info", message }) => {
  // Show toast based on type
  React.useEffect(() => {
    if (!message) return;

    switch (type) {
      case "success":
        toast.success(message, {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
        break;
      case "error":
        toast.error(message, {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
        break;
      case "warning":
        toast.warning(message, {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
        break;
      case "info":
      default:
        toast.info(message, {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
        });
        break;
    }
  }, [type, message]);

  // We don't need to render anything as we use the global ToastContainer
  return null;
};

// Static method to directly show toasts without rendering the component
ToastMessage.show = (type, message) => {
  const toastOptions = {
    position: "top-right",
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
  };

  switch (type) {
    case "success":
      toast.success(message, toastOptions);
      break;
    case "error":
      toast.error(message, toastOptions);
      break;
    case "warning":
      toast.warning(message, toastOptions);
      break;
    case "info":
    default:
      toast.info(message, toastOptions);
      break;
  }
};

export default ToastMessage;
