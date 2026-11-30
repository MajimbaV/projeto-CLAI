import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { ToastProvider } from "./contexts/ToastContext";
import { AuthProvider } from "./contexts/AuthProvider";
import "./index.css";
import App from "./App.jsx";

const NON_RETRYABLE_STATUS = new Set([400, 401, 403, 404, 422]);
const MAX_QUERY_RETRIES = 2;

function getHttpStatus(error) {
  return error?.response?.status ?? error?.status ?? null;
}

function shouldRetryQuery(failureCount, error) {
  const status = getHttpStatus(error);

  if (status !== null && NON_RETRYABLE_STATUS.has(status)) {
    return false;
  }

  return failureCount < MAX_QUERY_RETRIES;
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: shouldRetryQuery,
      refetchOnWindowFocus: false,
    },
    mutations: {
      // Mutations nunca repetem automaticamente (evita efeitos colaterais duplicados e loops em 401/403)
      retry: false,
    },
  },
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <BrowserRouter>
            <AuthProvider>
              <App />
            </AuthProvider>
          </BrowserRouter>
        </ToastProvider>
      </QueryClientProvider>
  </StrictMode>,
);
