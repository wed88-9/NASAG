import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";

import App from "./App.tsx";
import Admin from "./Admin.tsx";
import Requests from "./Requests.tsx";
import Login from "./Login.tsx";

export function Main() {
  const path = window.location.pathname;

  const isAdminPage =
    path === "/admin" || path === "/admin/requests";

  const [checking, setChecking] = useState(isAdminPage);

  useEffect(() => {
    if (!isAdminPage) return;

    const checkSession = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/auth/me",
          {
            method: "GET",
            credentials: "include",
          }
        );

        if (!response.ok) {
          window.location.replace("/login");
          return;
        }

        setChecking(false);
      } catch {
        window.location.replace("/login");
      }
    };

    checkSession();
  }, [isAdminPage]);

  if (checking) {
    return <div>جارٍ التحقق من تسجيل الدخول...</div>;
  }

  if (path === "/login") {
    return <Login />;
  }

  if (path === "/admin/requests") {
    return <Requests />;
  }

  if (path === "/admin") {
    return <Admin />;
  }

  return <App />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Main />
  </StrictMode>
);