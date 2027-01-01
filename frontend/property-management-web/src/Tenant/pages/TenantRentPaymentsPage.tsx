import { useState, type ReactNode } from "react";

type IconName = "back" | "wallet" | "bolt" | "check" | "clock";

function Icon({
  name,
  size = 18,
  className = "",
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  const paths: Record<IconName, ReactNode> = {
    back: <path d="m15 18-6-6 6-6" />,
    wallet: (
      <>
        <path d="M4 6h14a2 2 0 0 1 2 2v11H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z" />
        <path d="M4 6V5a2 2 0 0 1 2-2h12" />
        <path d="M20 11h-5a2 2 0 0 0 0 4h5" />
      </>
    ),
    bolt: <path d="m13 2-8 12h7l-1 8 8-12h-7l1-8Z" />,
    check: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 2.5 2.5L16 9" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {paths[name]}
    </svg>
  );
}

type PaymentStatus = "Pending" | "Paid";

type PaymentHistoryItem = {
  id: string;
  period: string;
  amount: number;
  paidOn: string;
  status: "Paid";
  method: string;
};

const paymentHistory: PaymentHistoryItem[] = [
  {
    id: "PAY-2026-12",
    period: "December 2026",
    amount: 6500,
    paidOn: "Dec 24, 2026",
    status: "Paid",
    method: "UPI",
  },
  {
    id: "PAY-2026-11",
    period: "November 2026",
    amount: 6500,
    paidOn: "Nov 25, 2026",
    status: "Paid",
    method: "UPI",
  },
  {
    id: "PAY-2026-10",
    period: "October 2026",
    amount: 6500,
    paidOn: "Oct 23, 2026",
    status: "Paid",
    method: "UPI",
  },
];

export default function TenantRentPaymentsPage({
  onBack,
}: {
  onBack: () => void;
}) {
  const [rentStatus, setRentStatus] = useState<PaymentStatus>("Pending");
  const [paymentMessage, setPaymentMessage] = useState("");

  const payRent = () => {
    setRentStatus("Paid");
    setPaymentMessage("Rent payment completed successfully for January 2027.");
  };

  return (
    <section aria-labelledby="rent-payments-title" className="space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-brand hover:bg-[#efecff] hover:px-2"
      >
        <Icon name="back" size={17} />
        Back to Dashboard
      </button>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(300px,0.75fr)]">
        <article className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_2px_5px_#192c4e05]">
          <div className="border-b border-line px-5 py-5 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-xl bg-[#efecff] text-brand">
                <Icon name="wallet" size={21} />
              </span>

              <div>
                <h1
                  id="rent-payments-title"
                  className="text-xl font-extrabold tracking-[-0.02em] sm:text-2xl"
                >
                  Rent & Payments
                </h1>
                <p className="mt-0.5 text-sm text-muted">
                  Current month rent and payment history
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            {paymentMessage && (
              <div
                role="status"
                className="mb-5 flex items-start gap-3 rounded-xl border border-[#bde7d5] bg-[#e4f6ee] p-4 text-[#116652]"
              >
                <Icon name="check" size={21} className="shrink-0" />
                <p className="text-sm font-semibold">{paymentMessage}</p>
              </div>
            )}

            <div className="flex flex-col gap-5 rounded-xl border border-line bg-[#fafbfe] p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-muted">Current Month</p>
                <p className="mt-1 text-lg font-bold">January 2027</p>
                <p className="mt-3 text-3xl font-extrabold tracking-tight">
                  ₹6,500
                </p>
              </div>

              <div className="sm:text-right">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    rentStatus === "Paid"
                      ? "bg-[#e4f6ee] text-[#116652]"
                      : "bg-[#fff1dc] text-[#895215]"
                  }`}
                >
                  <Icon
                    name={rentStatus === "Paid" ? "check" : "clock"}
                    size={14}
                  />
                  {rentStatus}
                </span>

                {rentStatus === "Pending" && (
                  <button
                    type="button"
                    onClick={payRent}
                    className="mt-4 min-h-11 w-full rounded-lg bg-brand px-5 text-sm font-semibold text-white hover:bg-[#3828ad] sm:w-auto"
                  >
                    Pay Now
                  </button>
                )}
              </div>
            </div>
          </div>
        </article>

        <article className="rounded-2xl border border-line bg-white p-5 shadow-[0_2px_5px_#192c4e05] sm:p-6">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-[#eaf1ff] text-[#315ba3]">
              <Icon name="bolt" size={21} />
            </span>

            <div>
              <h2 className="text-base font-bold">Electricity Bill</h2>
              <p className="mt-0.5 text-xs text-muted">January 2027</p>
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-[#edf1f7] p-4">
            <p className="text-sm font-bold">Not Calculated</p>
            <p className="mt-1 text-xs text-muted">
              Electricity payment will be available after the current
              month&apos;s bill is calculated.
            </p>
          </div>

          <button
            type="button"
            disabled
            className="mt-5 min-h-11 w-full cursor-not-allowed rounded-lg bg-[#edf1f7] px-4 text-sm font-semibold text-muted"
          >
            Pay Now
          </button>
        </article>
      </div>

      <article className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_2px_5px_#192c4e05]">
        <div className="border-b border-line px-5 py-5 sm:px-6">
          <h2 className="text-base font-bold">Previous Payment History</h2>
        </div>

        <div className="divide-y divide-line">
          {paymentHistory.map((payment) => (
            <div
              key={payment.id}
              className="grid gap-3 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center sm:px-6"
            >
              <div>
                <p className="text-sm font-bold">{payment.period}</p>
                <p className="mt-1 text-xs text-muted">
                  Paid on {payment.paidOn} · {payment.method}
                </p>
              </div>

              <p className="text-sm font-bold">
                ₹{payment.amount.toLocaleString("en-IN")}
              </p>

              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#e4f6ee] px-2.5 py-1 text-xs font-semibold text-[#116652]">
                <Icon name="check" size={13} />
                {payment.status}
              </span>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
}
