import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { ClerkProvider } from "@clerk/clerk-react";
import App from "./App";
import "./index.css";
import "./styles/global.css";
import "./styles/landing.css";
import "./styles/auth.css";
import "./styles/sidebar.css";
import "./styles/dashboard.css";
import "./styles/debate.css";
import "./styles/layout.css";
import "./styles/debate-live.css";
import "./styles/report.css";
import { DebateProvider } from "./context/DebateContext";

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!PUBLISHABLE_KEY) {
  throw new Error("Missing Clerk Publishable Key");
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ClerkProvider publishableKey={PUBLISHABLE_KEY} afterSignOutUrl="/">
      <BrowserRouter>
        <DebateProvider>
          <App />
        </DebateProvider>
      </BrowserRouter>
    </ClerkProvider>
  </React.StrictMode>
);