import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import TenantDashboard from "./Tenant/tenantDashboard";

import "./index.css";

const tenantRoutes = [
  "#/tenant",
  "#/tenant/room",
  "#/tenant/maintenance",
  "#/tenant/payments",
  "#/tenant/electricity",
  "#/tenant/electricity-history",
];
const isTenantRoute = tenantRoutes.includes(window.location.hash.toLowerCase());

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {isTenantRoute ? <TenantDashboard /> : <App />}
  </React.StrictMode>,
);
