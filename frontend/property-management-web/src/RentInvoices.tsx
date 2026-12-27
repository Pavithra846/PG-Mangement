import { useId, useState, type FormEvent, type ReactNode } from "react";
import { Badge, card, control, primary, textLink, type Tone } from "./ui";

type InvoiceStatus = "Paid" | "Partially Paid" | "Pending" | "Overdue";
type Invoice = {
  id: string;
  occupant: string;
  occupantId: string;
  property: string;
  room: string;
  billingMonth: string;
  dueDate: string;
  amount: number;
  paid: number;
  status: InvoiceStatus;
};

type RentInvoicesProps = {
  defaultProperty?: string;
  properties?: string[];
};

const defaultProperties = [
  "Maple Residency",
  "The Urban Nest",
  "Palm Grove PG",
];
const seedInvoices: Invoice[] = [
  {
    id: "RNT-2026-001",
    occupant: "Priya Patel",
    occupantId: "OCC-1001",
    property: "Maple Residency",
    room: "204",
    billingMonth: "2026-12",
    dueDate: "2026-12-07",
    amount: 6500,
    paid: 6500,
    status: "Paid",
  },
  {
    id: "RNT-2026-002",
    occupant: "Aarav Sharma",
    occupantId: "OCC-1002",
    property: "The Urban Nest",
    room: "307",
    billingMonth: "2026-12",
    dueDate: "2026-12-07",
    amount: 7200,
    paid: 3600,
    status: "Partially Paid",
  },
  {
    id: "RNT-2026-003",
    occupant: "Neha Rao",
    occupantId: "OCC-1003",
    property: "Palm Grove PG",
    room: "102",
    billingMonth: "2026-12",
    dueDate: "2026-12-07",
    amount: 6800,
    paid: 0,
    status: "Pending",
  },
  {
    id: "RNT-2026-004",
    occupant: "Rohan Reddy",
    occupantId: "OCC-1004",
    property: "Maple Residency",
    room: "112",
    billingMonth: "2026-11",
    dueDate: "2026-11-07",
    amount: 6500,
    paid: 6500,
    status: "Paid",
  },
  {
    id: "RNT-2026-005",
    occupant: "Meera Iyer",
    occupantId: "OCC-1005",
    property: "Palm Grove PG",
    room: "108",
    billingMonth: "2026-11",
    dueDate: "2026-11-07",
    amount: 6800,
    paid: 0,
    status: "Overdue",
  },
];

const statusTone: Record<InvoiceStatus, Tone> = {
  Paid: "teal",
  "Partially Paid": "blue",
  Pending: "amber",
  Overdue: "red",
};

const money = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
const monthText = (value: string) => {
  const [year, month] = value.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
};
const dateText = (value: string) =>
  value
    ? new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block min-w-0 space-y-1.5 text-sm">
      <span className="block font-semibold">{label}</span>
      {children}
    </label>
  );
}

const field =
  "min-h-11 w-full min-w-0 rounded-lg border border-line bg-white px-3 text-sm text-ink";

export function RentInvoicesWorkspace({
  defaultProperty = "all",
  properties = defaultProperties,
}: RentInvoicesProps) {
  const [invoices, setInvoices] = useState(seedInvoices);
  const [query, setQuery] = useState("");
  const [propertyFilter, setPropertyFilter] = useState(
    defaultProperty === "all"
      ? ""
      : (properties[Number(defaultProperty)] ?? defaultProperty),
  );
  const [statusFilter, setStatusFilter] = useState("");
  const [monthFilter, setMonthFilter] = useState("");
  const [modal, setModal] = useState<"generate" | "details" | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const titleId = useId();
  const selected = invoices.find((invoice) => invoice.id === selectedId);

  const matches = invoices.filter((invoice) => {
    const normalized = query.trim().toLowerCase();
    const searchMatch =
      !normalized ||
      invoice.occupant.toLowerCase().includes(normalized) ||
      invoice.id.toLowerCase().includes(normalized) ||
      invoice.occupantId.toLowerCase().includes(normalized);
    return (
      searchMatch &&
      (!propertyFilter || invoice.property === propertyFilter) &&
      (!statusFilter || invoice.status === statusFilter) &&
      (!monthFilter || invoice.billingMonth === monthFilter)
    );
  });

  const invoiced = matches.reduce((sum, invoice) => sum + invoice.amount, 0);
  const collected = matches.reduce((sum, invoice) => sum + invoice.paid, 0);
  const outstanding = invoiced - collected;
  const overdue = matches
    .filter((invoice) => invoice.status === "Overdue")
    .reduce((sum, invoice) => sum + invoice.amount - invoice.paid, 0);
  const metrics: [string, string, Tone][] = [
    ["Total Invoiced", money(invoiced), "violet"],
    ["Collected", money(collected), "teal"],
    ["Outstanding", money(outstanding), "amber"],
    ["Overdue", money(overdue), "red"],
  ];

  const openDetails = (id: string) => {
    setSelectedId(id);
    setModal("details");
  };

  const generateInvoices = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const billingMonth = String(data.get("billingMonth") ?? "");
    const property = String(data.get("property") ?? "");
    const defaultRent = Number(data.get("defaultRent"));
    if (
      !billingMonth ||
      !property ||
      !Number.isFinite(defaultRent) ||
      defaultRent <= 0
    ) {
      setError(
        "Choose a property and billing month, and enter a valid rent amount.",
      );
      return;
    }
    const nextNumber =
      invoices.reduce(
        (max, invoice) =>
          Math.max(max, Number(invoice.id.match(/(\d+)$/)?.[1] ?? 0), 0),
        0,
      ) + 1;
    const generated: Invoice = {
      id: `RNT-${billingMonth.slice(0, 4)}-${String(nextNumber).padStart(3, "0")}`,
      occupant:
        property === "Maple Residency"
          ? "Priya Patel"
          : property === "The Urban Nest"
            ? "Aarav Sharma"
            : "Neha Rao",
      occupantId:
        property === "Maple Residency"
          ? "OCC-1001"
          : property === "The Urban Nest"
            ? "OCC-1002"
            : "OCC-1003",
      property,
      room:
        property === "Maple Residency"
          ? "204"
          : property === "The Urban Nest"
            ? "307"
            : "102",
      billingMonth,
      dueDate: `${billingMonth}-07`,
      amount: defaultRent,
      paid: 0,
      status: "Pending",
    };
    setInvoices((items) => [generated, ...items]);
    setError("");
    setModal(null);
  };

  const clearFilters = () => {
    setQuery("");
    setPropertyFilter(
      defaultProperty === "all"
        ? ""
        : (properties[Number(defaultProperty)] ?? defaultProperty),
    );
    setStatusFilter("");
    setMonthFilter("");
  };

  return (
    <div className="space-y-[18px]">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[28px] leading-tight font-bold tracking-[-0.045em] sm:text-[32px]">
            Rent &amp; Invoices
          </h1>
          <p className="mt-1 text-sm text-muted">
            Generate monthly rent invoices and track their payment status.
          </p>
        </div>
        <button
          className={primary}
          onClick={() => {
            setError("");
            setModal("generate");
          }}
        >
          Generate Invoices
        </button>
      </header>

      <section
        aria-label="Rent invoice summaries"
        className="grid grid-cols-2 gap-2.5 xl:grid-cols-4"
      >
        {metrics.map(([label, value, tone]) => (
          <div key={label} className={`${card} p-4`}>
            <div className="flex items-start justify-between gap-2">
              <span className="text-sm font-semibold text-muted">{label}</span>
              <span
                className={`size-2.5 rounded-full ${tone === "violet" ? "bg-[#6252df]" : tone === "teal" ? "bg-[#198a72]" : tone === "red" ? "bg-[#c94b56]" : "bg-[#d89b38]"}`}
              />
            </div>
            <div className="mt-1 text-[27px] leading-tight font-bold tabular-nums">
              {value}
            </div>
          </div>
        ))}
      </section>

      <section className={card}>
        <header className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5">
          <div>
            <h2 className="text-[17px] font-bold">Invoice register</h2>
            <p className="text-sm text-muted">
              Search and review rent invoices.
            </p>
          </div>
          <button className={textLink} onClick={clearFilters}>
            Clear filters
          </button>
        </header>
        <div className="grid grid-cols-1 gap-3 px-4 pb-4 sm:grid-cols-2 lg:grid-cols-4 sm:px-5">
          <Field label="Search invoices">
            <input
              type="search"
              className={field}
              placeholder="Occupant or invoice ID"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </Field>
          <Field label="Property">
            <select
              className={field}
              value={propertyFilter}
              onChange={(event) => setPropertyFilter(event.target.value)}
            >
              <option value="">All properties</option>
              {properties.map((property) => (
                <option key={property}>{property}</option>
              ))}
            </select>
          </Field>
          <Field label="Payment status">
            <select
              className={field}
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="">All statuses</option>
              {(["Paid", "Partially Paid", "Pending", "Overdue"] as const).map(
                (status) => (
                  <option key={status}>{status}</option>
                ),
              )}
            </select>
          </Field>
          <Field label="Billing month">
            <input
              type="month"
              className={field}
              value={monthFilter}
              onChange={(event) => setMonthFilter(event.target.value)}
            />
          </Field>
        </div>
        <div
          role="region"
          aria-label="Rent invoices table, scroll to see all columns"
          tabIndex={0}
          className="max-w-full overflow-x-auto"
        >
          <table className="w-full min-w-[1080px] border-collapse text-left text-sm">
            <thead className="border-y border-line bg-canvas text-muted">
              <tr>
                {[
                  "Invoice",
                  "Occupant",
                  "Property",
                  "Room",
                  "Billing month",
                  "Due date",
                  "Amount",
                  "Paid",
                  "Status",
                  "Action",
                ].map((header) => (
                  <th
                    scope="col"
                    key={header}
                    className="px-3 py-3 font-semibold whitespace-nowrap first:pl-5 last:sticky last:right-0 last:border-l last:border-line last:bg-canvas"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matches.map((invoice) => (
                <tr
                  key={invoice.id}
                  className="border-b border-line last:border-0"
                >
                  <th scope="row" className="px-3 py-2.5 pl-5 font-semibold">
                    {invoice.id}
                  </th>
                  <td className="px-3 py-2.5 font-medium whitespace-nowrap">
                    {invoice.occupant}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    {invoice.property}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    {invoice.room}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    {monthText(invoice.billingMonth)}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    {dateText(invoice.dueDate)}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    {money(invoice.amount)}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    {money(invoice.paid)}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge tone={statusTone[invoice.status]}>
                      {invoice.status}
                    </Badge>
                  </td>
                  <td className="sticky right-0 border-l border-line bg-white px-2 py-2.5">
                    <button
                      className={textLink}
                      onClick={() => openDetails(invoice.id)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!matches.length && (
            <p className="px-4 py-8 text-center text-sm text-muted">
              No matching invoices. Try clearing the filters.
            </p>
          )}
        </div>
        <p className="border-t border-line px-4 py-3 text-sm text-muted sm:px-5">
          {matches.length} {matches.length === 1 ? "invoice" : "invoices"}
        </p>
      </section>

      {modal && (
        <RentModal
          title={
            modal === "generate" ? "Generate Rent Invoices" : "Invoice Details"
          }
          titleId={titleId}
          close={() => {
            setModal(null);
            setError("");
          }}
        >
          {modal === "generate" && (
            <form onSubmit={generateInvoices} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="Property">
                  <select
                    name="property"
                    className={field}
                    defaultValue={propertyFilter || properties[0]}
                  >
                    {properties.map((property) => (
                      <option key={property}>{property}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Billing month">
                  <input
                    name="billingMonth"
                    type="month"
                    className={field}
                    required
                  />
                </Field>
                <Field label="Default monthly rent">
                  <input
                    name="defaultRent"
                    type="number"
                    min="1"
                    className={field}
                    defaultValue="6500"
                    required
                  />
                </Field>
              </div>
              {error && (
                <p
                  role="alert"
                  className="text-sm font-semibold text-[#a32133]"
                >
                  {error}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                <button className={primary}>Generate invoice</button>
                <button
                  type="button"
                  className={control}
                  onClick={() => setModal(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
          {modal === "details" && selected && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold">{selected.id}</h3>
                  <p className="text-sm text-muted">
                    {selected.occupant} · {selected.occupantId}
                  </p>
                </div>
                <Badge tone={statusTone[selected.status]}>
                  {selected.status}
                </Badge>
              </div>
              <dl className="grid grid-cols-2 gap-3 rounded-lg bg-canvas p-4 text-sm sm:grid-cols-3">
                {[
                  ["Property", selected.property],
                  ["Room", selected.room],
                  ["Billing month", monthText(selected.billingMonth)],
                  ["Due date", dateText(selected.dueDate)],
                  ["Amount", money(selected.amount)],
                  ["Paid", money(selected.paid)],
                  ["Outstanding", money(selected.amount - selected.paid)],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-muted">{label}</dt>
                    <dd className="mt-1 font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="text-sm text-muted">
                Invoice details are sample data and are maintained in local
                React state.
              </p>
            </div>
          )}
        </RentModal>
      )}
    </div>
  );
}

function RentModal({
  title,
  titleId,
  close,
  children,
}: {
  title: string;
  titleId: string;
  close: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-navy/55 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[85dvh] w-full max-w-3xl overflow-auto rounded-[14px] border border-line bg-white p-5 shadow-2xl sm:p-6"
      >
        <header className="mb-4 flex items-start justify-between gap-3 border-b border-line pb-4">
          <h2 id={titleId} className="text-xl font-bold">
            {title}
          </h2>
          <button
            aria-label="Close"
            className={`${control} size-11 px-0`}
            onClick={close}
          >
            ×
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}
