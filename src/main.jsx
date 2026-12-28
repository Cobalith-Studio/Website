import React from "react";
import ReactDOM from "react-dom/client";
import { createHashRouter, RouterProvider } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import App from "./App";
import CookieConsent from "./privacy/CookieConsent";
import "./styles/global.css";

// Keep the existing hash addresses and let editors intercept history navigation.
const router = createHashRouter([{
  path: "*",
  element: <AuthProvider><CookieConsent><App /></CookieConsent></AuthProvider>
}]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
