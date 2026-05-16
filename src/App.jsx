import { QueryClientProvider } from "@tanstack/react-query";
import { Flip, ToastContainer } from "react-toastify";
import { queryClient } from "./queryClient";
import { AppRoutes } from "./routes";

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppRoutes />
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        transition={Flip}
      />
    </QueryClientProvider>
  );
}

export default App;
