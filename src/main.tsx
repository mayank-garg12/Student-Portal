import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { clearAccount } from "./lib/profile";
import { ThemeProvider } from "./theme/ThemeProvider";
import App from "./App";
import "./index.css";

/** One-time wipe when storage keys were renamed. */
try {
  if (!localStorage.getItem("student-portal.wipe.v1")) {
    clearAccount();
    localStorage.setItem("student-portal.wipe.v1", "1");
  }
} catch {
  /* ignore */
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
);
