import type { ReactNode } from "react";

type IconName = "back" | "bolt" | "check" | "clock" | "alert";

type ReadingStatus = "Pending" | "Rejected" | "Verified";

type MeterReading = {
  id: string;
  date: string;
  units: number;
  status: ReadingStatus;
};

const readings: MeterReading[] = [
  {
    id: "MR-2026-12",
    date: "Dec 28, 2026",
    units: 120,
    status: "Verified",
  },
  {
    id: "MR-2026-11",
    date: "Nov 28, 2026",
    units: 118,
    status: "Verified",
  },
  {
    id: "MR-2026-10",
    date: "Oct 28, 2026",
    units: 115,
    status: "Rejected",
  },
  {
    id: "MR-2026-09",
    date: "Sep 28, 2026",
    units: 113,
    status: "Verified",
  },
];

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
    alert: (
      <>
        <path d="M12 8v5" />
        <path d="M12 17h.01" />
        <path d="M10.3 4.8 2.8 18a1.7 1.7 0 0 0 1.5 2.5h15.4a1.7 1.7 0 0 0 1.5-2.5L13.7 4.8a2 2 0 0 0-3.4 0Z" />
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

const statusStyle: Record<ReadingStatus, string> = {
  Pending: "bg-[#fff1dc] text-[#895215]",
  Rejected: "bg-[#ffe8e9] text-[#a32133]",
  Verified: "bg-[#e4f6ee] text-[#116652]",
};

const statusIcon: Record<ReadingStatus, IconName> = {
  Pending: "clock",
  Rejected: "alert",
  Verified: "check",
};

export default function TenantElectricityHistoryPage({
  onBack,
}: {
  onBack: () => void;
}) {
  return (
    <section aria-labelledby="electricity-history-title" className="space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-brand hover:bg-[#efecff] hover:px-2"
      >
        <Icon name="back" size={17} />
        Back to Electricity
      </button>

      <article className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_2px_5px_#192c4e05]">
        <div className="border-b border-line px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-[#eaf1ff] text-[#315ba3]">
              <Icon name="bolt" size={21} />
            </span>

            <div>
              <h1
                id="electricity-history-title"
                className="text-xl font-extrabold tracking-[-0.02em] sm:text-2xl"
              >
                Electricity History
              </h1>
              <p className="mt-0.5 text-sm text-muted">
                Previous meter readings and verification statuses
              </p>
            </div>
          </div>
        </div>

        <div className="divide-y divide-line">
          {readings.map((reading) => (
            <div
              key={reading.id}
              className="grid gap-3 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center sm:px-6"
            >
              <div>
                <p className="text-sm font-bold">{reading.date}</p>
                <p className="mt-1 text-xs text-muted">Meter reading</p>
              </div>

              <p className="text-sm font-bold">{reading.units} units</p>

              <span
                className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle[reading.status]}`}
              >
                <Icon name={statusIcon[reading.status]} size={13} />
                {reading.status}
              </span>
            </div>
          ))}
        </div>
      </article>
    </section>
  );
}
