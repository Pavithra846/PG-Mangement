import { useState, type FormEvent } from "react";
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

type PaymentActivityStatus = "Completed" | "Pending" | "Overdue";

type PaymentActivity = {
  id: string;
  occupant: string;
  invoice: string;
  property: string;
  date: string;
  amount: number;
  method: "Cash" | "UPI" | "Bank Transfer";
  status: PaymentActivityStatus;
  reference?: string;
  notes?: string;
};

const seedPayments: PaymentActivity[] = [
  {
    id: "PAY-2026-001",
    occupant: "Priya Patel",
    invoice: "RNT-2026-001",
    property: "Maple Residency",
    date: "2026-12-24",
    amount: 6500,
    method: "UPI",
    status: "Completed",
  },
  {
    id: "PAY-2026-002",
    occupant: "Aarav Sharma",
    invoice: "RNT-2026-002",
    property: "The Urban Nest",
    date: "2026-12-22",
    amount: 3600,
    method: "Bank Transfer",
    status: "Completed",
  },
  {
    id: "PAY-2026-003",
    occupant: "Neha Rao",
    invoice: "RNT-2026-003",
    property: "Palm Grove PG",
    date: "2026-12-20",
    amount: 6800,
    method: "Cash",
    status: "Pending",
  },
  {
    id: "PAY-2026-004",
    occupant: "Rohan Reddy",
    invoice: "RNT-2026-004",
    property: "Maple Residency",
    date: "2026-12-18",
    amount: 6500,
    method: "UPI",
    status: "Completed",
  },
  {
    id: "PAY-2026-005",
    occupant: "Meera Iyer",
    invoice: "RNT-2026-005",
    property: "Palm Grove PG",
    date: "2026-12-12",
    amount: 6800,
    method: "Bank Transfer",
    status: "Overdue",
  },
  {
    id: "PAY-2026-006",
    occupant: "Divya Nair",
    invoice: "RNT-2026-006",
    property: "The Urban Nest",
    date: "2026-12-08",
    amount: 7200,
    method: "UPI",
    status: "Completed",
  },
];

const activityStatusTone: Record<PaymentActivityStatus, Tone> = {
  Completed: "teal",
  Pending: "amber",
  Overdue: "red",
};

const money = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));

type PaymentsTab = "overview" | "history";

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-lg border border-line p-3">
      <span className="block text-xs font-semibold text-muted">{label}</span>
      <span className="mt-1 block break-words text-sm font-semibold">
        {value}
      </span>
    </div>
  );
}
function ReceiptRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[140px_minmax(0,1fr)] gap-3 py-3 text-sm">
      <dt className="font-semibold text-muted">{label}</dt>
      <dd className="break-words text-right font-semibold">{value}</dd>
    </div>
  );
}
export function PaymentsWorkspace({
  defaultProperty = "all",
  properties = defaultProperties,
}: PaymentsProps) {
  const [activeTab, setActiveTab] = useState<PaymentsTab>("overview");
  const [selectedPaymentId, setSelectedPaymentId] = useState<string | null>(
    null,
  );
  const [detailsModal, setDetailsModal] = useState(false);
  const [receiptModal, setReceiptModal] = useState(false);
  const [propertyFilter, setPropertyFilter] = useState(
    defaultProperty === "all"
      ? ""
      : (properties[Number(defaultProperty)] ?? defaultProperty),
  );
  const [payments, setPayments] = useState<PaymentActivity[]>(seedPayments);
  const [recordModal, setRecordModal] = useState(false);
  const [formOccupant, setFormOccupant] = useState("");
  const [formInvoice, setFormInvoice] = useState("");
  const [formError, setFormError] = useState("");

  const occupantOptions = Array.from(
    new Set(payments.map((payment) => payment.occupant)),
  ).sort();

  const invoiceOptions = Array.from(
    new Set(
      payments
        .filter((payment) => payment.occupant === formOccupant)
        .map((payment) => payment.invoice),
    ),
  );

  const openRecordModal = () => {
    setFormError("");
    setRecordModal(true);
  };
  const openPaymentDetails = (paymentId: string) => {
    setSelectedPaymentId(paymentId);
    setDetailsModal(true);
  };
  const openReceiptPreview = () => {
    setDetailsModal(false);
    setReceiptModal(true);
  };

  const closeReceiptPreview = () => {
    setReceiptModal(false);
    setSelectedPaymentId(null);
  };

  const downloadReceipt = () => {
    if (!selectedPayment) return;

    const receiptText = [
      "PG MANAGEMENT SYSTEM",
      "PAYMENT RECEIPT",
      "",
      `Receipt / Payment ID: ${selectedPayment.id}`,
      `Property: ${selectedPayment.property}`,
      `Occupant: ${selectedPayment.occupant}`,
      `Invoice: ${selectedPayment.invoice}`,
      `Amount: ${money(selectedPayment.amount)}`,
      `Payment date: ${formatDate(selectedPayment.date)}`,
      `Payment method: ${selectedPayment.method}`,
      `Transaction/reference: ${selectedPayment.reference || "Not provided"}`,
      `Status: ${selectedPayment.status}`,
    ].join("\n");

    const blob = new Blob([receiptText], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `receipt-${selectedPayment.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  const closePaymentDetails = () => {
    setDetailsModal(false);
    setSelectedPaymentId(null);
  };

  const selectedPayment = payments.find(
    (payment) => payment.id === selectedPaymentId,
  );
  const closeRecordModal = () => {
    setRecordModal(false);
    setFormOccupant("");
    setFormInvoice("");
    setFormError("");
  };

  const savePayment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const data = new FormData(event.currentTarget);
    const amount = Number(data.get("amount"));
    const method = String(data.get("method") ?? "") as
      | "Cash"
      | "UPI"
      | "Bank Transfer";
    const reference = String(data.get("reference") ?? "").trim();
    const date = String(data.get("date") ?? "");
    const notes = String(data.get("notes") ?? "").trim();

    if (
      !formOccupant ||
      !formInvoice ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !method ||
      !reference ||
      !date
    ) {
      setFormError(
        "Select an occupant and invoice, and enter a valid amount, method, reference and date.",
      );
      return;
    }

    const occupantRecord = payments.find(
      (payment) => payment.occupant === formOccupant,
    );
    if (!occupantRecord) {
      setFormError("The selected occupant could not be found.");
      return;
    }

    const nextNumber =
      payments.reduce(
        (maximum, payment) =>
          Math.max(maximum, Number(payment.id.match(/(\d+)$/)?.[1] ?? 0)),
        0,
      ) + 1;

    const newPayment: PaymentActivity = {
      id: `PAY-2026-${String(nextNumber).padStart(3, "0")}`,
      occupant: formOccupant,
      invoice: formInvoice,
      property: occupantRecord.property,
      date,
      amount,
      method,
      status: "Completed",
      reference,
      notes,
    };

    setPayments((items) => [newPayment, ...items]);
    setActiveTab("history");
    closeRecordModal();
  };
  const [historyQuery, setHistoryQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [methodFilter, setMethodFilter] = useState("");
  const filteredHistoryPayments = payments.filter((payment) => {
    const normalizedQuery = historyQuery.trim().toLowerCase();
    const searchMatch =
      !normalizedQuery ||
      payment.occupant.toLowerCase().includes(normalizedQuery) ||
      payment.invoice.toLowerCase().includes(normalizedQuery) ||
      payment.id.toLowerCase().includes(normalizedQuery);

    return (
      searchMatch &&
      (!propertyFilter || payment.property === propertyFilter) &&
      (!statusFilter || payment.status === statusFilter) &&
      (!methodFilter || payment.method === methodFilter)
    );
  });

  const clearHistoryFilters = () => {
    setHistoryQuery("");
    setPropertyFilter("");
    setStatusFilter("");
    setMethodFilter("");
  };
  const filteredOverviewPayments = propertyFilter
    ? payments.filter((payment) => payment.property === propertyFilter)
    : payments;

  const totalCollected = filteredOverviewPayments
    .filter((payment) => payment.status === "Completed")
    .reduce((sum, payment) => sum + payment.amount, 0);

  const receivedThisMonth = filteredOverviewPayments
    .filter(
      (payment) =>
        payment.status === "Completed" && payment.date.startsWith("2026-12"),
    )
    .reduce((sum, payment) => sum + payment.amount, 0);

  const pendingAmount = filteredOverviewPayments
    .filter((payment) => payment.status === "Pending")
    .reduce((sum, payment) => sum + payment.amount, 0);

  const overdueAmount = filteredOverviewPayments
    .filter((payment) => payment.status === "Overdue")
    .reduce((sum, payment) => sum + payment.amount, 0);

  const overviewMetrics: [string, number, Tone][] = [
    ["Total Payments Collected", totalCollected, "violet"],
    ["Received This Month", receivedThisMonth, "teal"],
    ["Pending Payments", pendingAmount, "amber"],
    ["Overdue Amount", overdueAmount, "red"],
  ];

  const recentActivity = [...filteredOverviewPayments]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4);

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
        <button type="button" className={primary} onClick={openRecordModal}>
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
        <div className="space-y-[18px]" role="tabpanel">
          <section
            aria-label="Payment summaries"
            className="grid grid-cols-2 gap-2.5 xl:grid-cols-4"
          >
            {overviewMetrics.map(([label, amount, tone]) => (
              <div key={label} className={`${card} p-4`}>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-semibold text-muted">
                    {label}
                  </span>
                  <span
                    className={`size-2.5 rounded-full ${
                      tone === "violet"
                        ? "bg-[#6252df]"
                        : tone === "teal"
                          ? "bg-[#198a72]"
                          : tone === "red"
                            ? "bg-[#c94b56]"
                            : "bg-[#d89b38]"
                    }`}
                  />
                </div>
                <div className="mt-2 text-[27px] leading-tight font-bold tabular-nums">
                  {money(amount)}
                </div>
              </div>
            ))}
          </section>

          <section className={card}>
            <header className="px-4 py-3 sm:px-5">
              <h2 className="text-[17px] font-bold">Recent Payment Activity</h2>
              <p className="text-sm text-muted">
                Latest payments for the selected property.
              </p>
            </header>

            {recentActivity.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] border-collapse text-sm">
                  <thead className="bg-[#f8f9fc] text-left text-muted">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Occupant</th>
                      <th className="px-4 py-3 font-semibold">Invoice</th>
                      <th className="px-4 py-3 font-semibold">Date</th>
                      <th className="px-4 py-3 font-semibold">Method</th>
                      <th className="px-4 py-3 text-right font-semibold">
                        Amount
                      </th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                      <th className="px-5 py-3 text-right font-semibold">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentActivity.map((payment) => (
                      <tr key={payment.id} className="border-t border-line">
                        <td className="px-5 py-3.5 font-semibold">
                          {payment.occupant}
                        </td>
                        <td className="px-4 py-3.5">{payment.invoice}</td>
                        <td className="px-4 py-3.5">
                          {formatDate(payment.date)}
                        </td>
                        <td className="px-4 py-3.5">{payment.method}</td>
                        <td className="px-4 py-3.5 text-right font-semibold tabular-nums">
                          {money(payment.amount)}
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge tone={activityStatusTone[payment.status]}>
                            {payment.status}
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            className="inline-flex min-h-10 items-center justify-center rounded-md px-2 text-sm font-semibold text-brand hover:bg-[#efecff]"
                            onClick={() => openPaymentDetails(payment.id)}
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="px-5 pb-5 text-sm text-muted">
                No payment activity found for this property.
              </p>
            )}
          </section>
        </div>
      ) : (
        <section className={card} role="tabpanel">
          <header className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5">
            <div>
              <h2 className="text-[17px] font-bold">Payment History</h2>
              <p className="text-sm text-muted">
                Search and review payment records.
              </p>
            </div>
            <button
              type="button"
              className="inline-flex min-h-11 items-center justify-center rounded-md px-2 text-sm font-semibold text-brand hover:bg-[#efecff]"
              onClick={clearHistoryFilters}
            >
              Clear filters
            </button>
          </header>

          <div className="grid grid-cols-1 gap-3 px-4 pb-4 sm:grid-cols-2 lg:grid-cols-4 sm:px-5">
            <label className="block min-w-0 space-y-1.5 text-sm">
              <span className="block font-semibold">Search payments</span>
              <input
                type="search"
                className={`${control} w-full justify-start`}
                placeholder="Occupant, invoice or payment ID"
                value={historyQuery}
                onChange={(event) => setHistoryQuery(event.target.value)}
              />
            </label>

            <label className="block min-w-0 space-y-1.5 text-sm">
              <span className="block font-semibold">Status</span>
              <select
                className={`${control} w-full justify-start`}
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="">All statuses</option>
                <option value="Completed">Completed</option>
                <option value="Pending">Pending</option>
                <option value="Overdue">Overdue</option>
              </select>
            </label>

            <label className="block min-w-0 space-y-1.5 text-sm">
              <span className="block font-semibold">Payment method</span>
              <select
                className={`${control} w-full justify-start`}
                value={methodFilter}
                onChange={(event) => setMethodFilter(event.target.value)}
              >
                <option value="">All methods</option>
                <option value="Cash">Cash</option>
                <option value="UPI">UPI</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </select>
            </label>

            <div className="flex items-end">
              <div className="flex min-h-11 w-full items-center rounded-lg border border-line bg-[#f8f9fc] px-3 text-sm">
                {filteredHistoryPayments.length}{" "}
                {filteredHistoryPayments.length === 1 ? "record" : "records"}
              </div>
            </div>
          </div>

          {filteredHistoryPayments.length > 0 ? (
            <div className="overflow-x-auto border-t border-line">
              <table className="w-full min-w-[980px] border-collapse text-sm">
                <thead className="bg-[#f8f9fc] text-left text-muted">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Occupant</th>
                    <th className="px-4 py-3 font-semibold">Invoice</th>
                    <th className="px-4 py-3 font-semibold">Payment date</th>
                    <th className="px-4 py-3 text-right font-semibold">
                      Amount
                    </th>
                    <th className="px-4 py-3 font-semibold">Payment method</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHistoryPayments.map((payment) => (
                    <tr key={payment.id} className="border-t border-line">
                      <td className="px-5 py-3.5">
                        <div className="font-semibold">{payment.occupant}</div>
                        <div className="mt-0.5 text-xs text-muted">
                          {payment.id}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">{payment.invoice}</td>
                      <td className="px-4 py-3.5">
                        {formatDate(payment.date)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold tabular-nums">
                        {money(payment.amount)}
                      </td>
                      <td className="px-4 py-3.5">{payment.method}</td>
                      <td className="px-5 py-3.5">
                        <Badge tone={activityStatusTone[payment.status]}>
                          {payment.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="border-t border-line px-5 py-5 text-sm text-muted">
              No payment records match the selected filters.
            </p>
          )}
        </section>
      )}
      {detailsModal && selectedPayment && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101b32]/45 p-0 sm:items-center sm:p-4"
          role="presentation"
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-details-title"
            className="max-h-[92dvh] w-full overflow-y-auto rounded-t-[16px] bg-white shadow-xl sm:max-w-2xl sm:rounded-[16px]"
          >
            <header className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
              <div>
                <h2 id="payment-details-title" className="text-xl font-bold">
                  Payment Details
                </h2>
                <p className="mt-1 text-sm text-muted">{selectedPayment.id}</p>
              </div>
              <button
                type="button"
                onClick={closePaymentDetails}
                className={`${control} size-11 px-0`}
                aria-label="Close Payment Details"
              >
                ×
              </button>
            </header>

            <div className="space-y-5 p-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <DetailItem label="Occupant" value={selectedPayment.occupant} />
                <DetailItem label="Property" value={selectedPayment.property} />
                <DetailItem
                  label="Related invoice"
                  value={selectedPayment.invoice}
                />
                <DetailItem
                  label="Payment date"
                  value={formatDate(selectedPayment.date)}
                />
                <DetailItem
                  label="Amount"
                  value={money(selectedPayment.amount)}
                />
                <DetailItem
                  label="Payment method"
                  value={selectedPayment.method}
                />
                <DetailItem
                  label="Transaction/reference"
                  value={selectedPayment.reference || "Not provided"}
                />
                <div className="rounded-lg border border-line p-3">
                  <span className="block text-xs font-semibold text-muted">
                    Status
                  </span>
                  <div className="mt-2">
                    <Badge tone={activityStatusTone[selectedPayment.status]}>
                      {selectedPayment.status}
                    </Badge>
                  </div>
                </div>
              </div>

              <DetailItem
                label="Notes"
                value={selectedPayment.notes || "No notes added."}
              />

              <footer className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={closePaymentDetails}
                  className={control}
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={openReceiptPreview}
                  className={primary}
                >
                  Preview Receipt
                </button>
              </footer>
            </div>
          </section>
        </div>
      )}
      {receiptModal && selectedPayment && (
        <>
          <style>{`
            @media print {
              body * {
                visibility: hidden;
              }
              #payment-receipt,
              #payment-receipt * {
                visibility: visible !important;
              }
              #payment-receipt {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
              }
              .receipt-no-print {
                display: none !important;
              }
            }
          `}</style>

          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#101b32]/45 p-0 sm:items-center sm:p-4"
            role="presentation"
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="receipt-title"
              className="max-h-[92dvh] w-full overflow-y-auto rounded-t-[16px] bg-white shadow-xl sm:max-w-xl sm:rounded-[16px]"
            >
              <header className="receipt-no-print flex items-start justify-between gap-3 border-b border-line px-5 py-4">
                <div>
                  <h2 id="receipt-title" className="text-xl font-bold">
                    Receipt Preview
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    Review before printing or downloading.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeReceiptPreview}
                  className={`${control} size-11 px-0`}
                  aria-label="Close Receipt Preview"
                >
                  ×
                </button>
              </header>

              <div id="payment-receipt" className="p-5 sm:p-8">
                <div className="border-b border-line pb-5 text-center">
                  <h3 className="text-[22px] font-bold tracking-tight">
                    PG MANAGEMENT SYSTEM
                  </h3>
                  <p className="mt-1 text-sm text-muted">Payment Receipt</p>
                </div>

                <div className="mt-5 flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs font-semibold text-muted">
                      RECEIPT ID
                    </div>
                    <div className="mt-1 font-semibold">
                      {selectedPayment.id}
                    </div>
                  </div>
                  <Badge tone={activityStatusTone[selectedPayment.status]}>
                    {selectedPayment.status}
                  </Badge>
                </div>

                <dl className="mt-5 divide-y divide-line border-y border-line">
                  <ReceiptRow
                    label="Property"
                    value={selectedPayment.property}
                  />
                  <ReceiptRow
                    label="Occupant"
                    value={selectedPayment.occupant}
                  />
                  <ReceiptRow
                    label="Related invoice"
                    value={selectedPayment.invoice}
                  />
                  <ReceiptRow
                    label="Payment date"
                    value={formatDate(selectedPayment.date)}
                  />
                  <ReceiptRow
                    label="Payment method"
                    value={selectedPayment.method}
                  />
                  <ReceiptRow
                    label="Transaction/reference"
                    value={selectedPayment.reference || "Not provided"}
                  />
                </dl>

                <div className="mt-5 flex items-end justify-between gap-4 rounded-lg bg-[#f8f9fc] p-4">
                  <span className="font-semibold">Amount received</span>
                  <span className="text-[26px] font-bold tabular-nums">
                    {money(selectedPayment.amount)}
                  </span>
                </div>

                <p className="mt-6 text-center text-xs text-muted">
                  This is a frontend-generated receipt.
                </p>
              </div>

              <footer className="receipt-no-print flex flex-wrap justify-end gap-2 border-t border-line px-5 py-4">
                <button
                  type="button"
                  onClick={closeReceiptPreview}
                  className={control}
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={downloadReceipt}
                  className={control}
                >
                  Download
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className={primary}
                >
                  Print
                </button>
              </footer>
            </section>
          </div>
        </>
      )}
      {recordModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#101b32]/45 p-0 sm:items-center sm:p-4"
          role="presentation"
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="record-payment-title"
            className="max-h-[92dvh] w-full overflow-y-auto rounded-t-[16px] bg-white shadow-xl sm:max-w-2xl sm:rounded-[16px]"
          >
            <header className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
              <div>
                <h2 id="record-payment-title" className="text-xl font-bold">
                  Record Payment
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Save a payment using frontend mock data.
                </p>
              </div>
              <button
                type="button"
                onClick={closeRecordModal}
                className={`${control} size-11 px-0`}
                aria-label="Close Record Payment"
              >
                ×
              </button>
            </header>

            <form onSubmit={savePayment} className="space-y-4 p-5">
              {formError && (
                <p
                  role="alert"
                  className="rounded-lg border border-[#f3bdc2] bg-[#fff1f2] px-3 py-2 text-sm text-[#a32133]"
                >
                  {formError}
                </p>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5 text-sm">
                  <span className="block font-semibold">Occupant</span>
                  <select
                    className={`${control} w-full justify-start`}
                    value={formOccupant}
                    onChange={(event) => {
                      setFormOccupant(event.target.value);
                      setFormInvoice("");
                    }}
                    required
                  >
                    <option value="">Select occupant</option>
                    {occupantOptions.map((occupant) => (
                      <option key={occupant} value={occupant}>
                        {occupant}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5 text-sm">
                  <span className="block font-semibold">Invoice</span>
                  <select
                    className={`${control} w-full justify-start`}
                    value={formInvoice}
                    onChange={(event) => setFormInvoice(event.target.value)}
                    disabled={!formOccupant}
                    required
                  >
                    <option value="">Select invoice</option>
                    {invoiceOptions.map((invoice) => (
                      <option key={invoice} value={invoice}>
                        {invoice}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5 text-sm">
                  <span className="block font-semibold">Payment amount</span>
                  <input
                    name="amount"
                    type="number"
                    min="1"
                    step="1"
                    className={`${control} w-full justify-start`}
                    placeholder="Enter amount"
                    required
                  />
                </label>

                <label className="block space-y-1.5 text-sm">
                  <span className="block font-semibold">Payment method</span>
                  <select
                    name="method"
                    className={`${control} w-full justify-start`}
                    defaultValue="UPI"
                    required
                  >
                    <option value="Cash">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </label>

                <label className="block space-y-1.5 text-sm">
                  <span className="block font-semibold">
                    Transaction/reference ID
                  </span>
                  <input
                    name="reference"
                    type="text"
                    className={`${control} w-full justify-start`}
                    placeholder="Enter reference"
                    required
                  />
                </label>

                <label className="block space-y-1.5 text-sm">
                  <span className="block font-semibold">Payment date</span>
                  <input
                    name="date"
                    type="date"
                    className={`${control} w-full justify-start`}
                    defaultValue="2026-12-27"
                    required
                  />
                </label>
              </div>

              <label className="block space-y-1.5 text-sm">
                <span className="block font-semibold">Notes</span>
                <textarea
                  name="notes"
                  rows={3}
                  className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm"
                  placeholder="Add optional notes"
                />
              </label>

              <footer className="flex justify-end gap-2 border-t border-line pt-4">
                <button
                  type="button"
                  onClick={closeRecordModal}
                  className={control}
                >
                  Cancel
                </button>
                <button type="submit" className={primary}>
                  Save Payment
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
