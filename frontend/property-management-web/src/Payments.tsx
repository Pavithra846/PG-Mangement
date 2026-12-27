import { useState } from "react";
import { Badge, card, control, primary, type Tone } from "./ui";

type PaymentsProps = {
  defaultProperty?: string;
  properties?: string[];
};

const defaultProperties = [
  "Maple Residency",
  "The Urban Nest",
  "Palm Grove PG",
];

type PaymentsTab = "overview" | "history";

export function PaymentsWorkspace({
  defaultProperty = "all",
  properties = defaultProperties,
}: PaymentsProps) {
  const [activeTab, setActiveTab] = useState<PaymentsTab>("overview");
  const [propertyFilter, setPropertyFilter] = useState(
    defaultProperty === "all"
      ? ""
      : (properties[Number(defaultProperty)] ?? defaultProperty),
  );

  return (
    <div className="space-y-[18px]">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[28px] leading-tight font-bold tracking-[-0.045em] sm:text-[32px]">
            Payments
          </h1>
          <p className="mt-1 text-sm text-muted">
            Overview and manage occupant payments.
          </p>
        </div>
        <button
          type="button"
          disabled
          aria-disabled="true"
          title="Record Payment will be implemented in Batch 5"
          className={`${primary} cursor-not-allowed opacity-50`}
        >
          Record Payment
        </button>
      </header>

      <section className={`${card} p-3 sm:p-4`}>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div
            role="tablist"
            aria-label="Payments sections"
            className="inline-flex rounded-lg border border-line bg-[#f7f8fc] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "overview"}
              onClick={() => setActiveTab("overview")}
              className={`min-h-10 rounded-md px-4 text-sm font-semibold ${
                activeTab === "overview"
                  ? "bg-white text-ink shadow-sm"
                  : "text-muted hover:text-ink"
              }`}
            >
              Overview
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "history"}
              onClick={() => setActiveTab("history")}
              className={`min-h-10 rounded-md px-4 text-sm font-semibold ${
                activeTab === "history"
                  ? "bg-white text-ink shadow-sm"
                  : "text-muted hover:text-ink"
              }`}
            >
              Payment History
            </button>
          </div>

          <label className="block w-full text-sm lg:w-[250px]">
            <span className="mb-1.5 block font-semibold">Property</span>
            <select
              className={`${control} w-full justify-start`}
              value={propertyFilter}
              onChange={(event) => setPropertyFilter(event.target.value)}
            >
              <option value="">All properties</option>
              {properties.map((property) => (
                <option key={property} value={property}>
                  {property}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {activeTab === "overview" ? (
        <section className={`${card} p-5 sm:p-6`} role="tabpanel">
          <h2 className="text-[17px] font-bold">Payment Overview</h2>
          <p className="mt-1 text-sm text-muted">
            Summary cards and recent payment activity will be added in Batch 3.
          </p>
        </section>
      ) : (
        <section className={`${card} p-5 sm:p-6`} role="tabpanel">
          <h2 className="text-[17px] font-bold">Payment History</h2>
          <p className="mt-1 text-sm text-muted">
            The payment table, search and filters will be added in Batch 4.
          </p>
        </section>
      )}
    </div>
  );
}
