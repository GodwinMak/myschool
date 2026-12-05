// @ts-nocheck
import { createRoot } from "react-dom/client";
import "./index.css";
import "react-toastify/dist/ReactToastify.css";
import * as React from "react";
import { App } from "./App";

createRoot(document.getElementById("root")).render(<React.StrictMode><App /></React.StrictMode>);
