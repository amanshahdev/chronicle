import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { TaskProvider } from "./context/TaskContext";
import "./styles/globals.css";
import "react-datepicker/dist/react-datepicker.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <TaskProvider>
          <App />
          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: "#1A1612",
                color: "#F5F0E8",
                border: "1.5px solid #3D342A",
                borderRadius: "0",
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "0.85rem",
                boxShadow: "3px 3px 0 #3D342A",
                letterSpacing: "0.02em",
              },
              success: {
                iconTheme: { primary: "#4A7B5E", secondary: "#F5F0E8" },
              },
              error: {
                iconTheme: { primary: "#C4533A", secondary: "#F5F0E8" },
              },
            }}
          />
        </TaskProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
