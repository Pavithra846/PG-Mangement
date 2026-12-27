import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ComplaintsWorkspace } from "./Complaints.tsx";
import {
  complaintCounts,
  dateTime,
  seedComplaints,
  type Complaint,
  type Role,
} from "./complaints";
import {
  Badge,
  card,
  control,
  primary,
  textLink,
  tones,
  type Tone,
} from "./ui";
import { OccupantsWorkspace } from "./Occupants.tsx";
import { RentInvoicesWorkspace } from "./RentInvoices.tsx";
import { ElectricityWorkspace } from "./Electricity.tsx";
import { PaymentsWorkspace } from "./Payments.tsx";

const icons = {
  logo: "M3 20h18M5 20V8l7-5 7 5v12M9 20v-5h6v5M9 10h.01M15 10h.01",
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  building:
    "M3 21h18M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16M9 7h.01M15 7h.01M9 11h.01M15 11h.01M10 21v-5h4v5",
  door: "M3 21h18M6 21V4l10-2v19M11 12h.01M16 5h3v16",
  bed: "M2 18v-7m20 7v-5a2 2 0 0 0-2-2H2m0 5h20M5 11V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4M7 11V8h4v3m2 0V8h4v3",
  users:
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4m-2-12a4 4 0 0 1 0 8M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  receipt: "M5 3l3 2 4-2 4 2 3-2v18l-3-2-4 2-4-2-3 2zM9 9h6m-6 5h6",
  bolt: "M13 2 4 14h7l-1 8 9-12h-7l1-8Z",
  wallet:
    "M20 8V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v13a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-4M3 8h17a1 1 0 0 1 1 1v1m0 0h-5a2.5 2.5 0 0 0 0 5h5z",
  exit: "M10 17l5-5-5-5m5 5H3m9-8h7a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-7",
  report:
    "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm0 0v6h6M8 13h8m-8 4h8",
  shield: "M12 22s7-3 7-9V5l-7-3-7 3v8c0 6 7 9 7 9Zm-3-10 2 2 4-4",
  settings:
    "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM10 2h4l.7 3 2 .9 2.7-1.5 2 3.4-2 2.3v2.8l2 2.3-2 3.4-2.7-1.5-2 .9-.7 3h-4l-.7-3-2-.9-2.7 1.5-2-3.4 2-2.3v-2.8l-2-2.3 2-3.4 2.7 1.5 2-.9z",
  chevron: "m6 9 6 6 6-6",
  right: "m9 18 6-6-6-6",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  calendar:
    "M8 2v4m8-4v4M3 9h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z",
  bell: "M18 8a6 6 0 1 0-12 0c0 8-3 8-3 10h18c0-2-3-2-3-10m-8 13a2 2 0 0 0 4 0",
  download: "M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4",
  plus: "M12 5v14M5 12h14",
  clock: "M12 7v5l3 2m7-2a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z",
  alert:
    "M12 8v4m0 4h.01M10.3 4.8 2.8 18a1.7 1.7 0 0 0 1.5 2.5h15.4a1.7 1.7 0 0 0 1.5-2.5L13.7 4.8a2 2 0 0 0-3.4 0Z",
  close: "m6 6 12 12M18 6 6 18",
  menu: "M4 6h16M4 12h16M4 18h16",
  check: "m5 12 4 4L19 6",
  layers: "m12 2 10 5-10 5L2 7l10-5Zm10 10-10 5-10-5m20 5-10 5-10-5",
  activity: "M2 12h5l3-8 4 16 3-8h5",
  spark: "M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10Z",
  tool: "M14.5 6.5 18 3a6 6 0 0 0-7.2 7.2L4 17a2.8 2.8 0 0 0 4 4l6.9-6.9A6 6 0 0 0 22 7l-3.5 3.5z",
};
type IconName = keyof typeof icons;
function Icon({
  name,
  size = 18,
  className,
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}

const money = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
const fmt = (date: Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-IN", options).format(date);
const today = new Date();
const monthDate = (offset: number) =>
  new Date(today.getFullYear(), today.getMonth() + offset, 1);
const properties = [
  {
    name: "Maple Residency",
    area: "Koramangala, Bengaluru",
    rooms: 24,
    beds: 66,
    occupied: 56,
  },
  {
    name: "The Urban Nest",
    area: "Indiranagar, Bengaluru",
    rooms: 18,
    beds: 48,
    occupied: 39,
  },
  {
    name: "Palm Grove PG",
    area: "HSR Layout, Bengaluru",
    rooms: 12,
    beds: 30,
    occupied: 25,
  },
];
const firstNames = [
  "Aarav",
  "Priya",
  "Rohan",
  "Ananya",
  "Vikram",
  "Meera",
  "Dhruv",
  "Ishita",
  "Arjun",
  "Kavya",
  "Rahul",
  "Neha",
  "Aditya",
  "Sana",
  "Varun",
  "Aditi",
  "Aisha",
  "Riya",
  "Karan",
  "Anika",
  "Divya",
  "Vishal",
  "Nikhil",
  "Sneha",
  "Akash",
  "Naina",
  "Om",
];
const lastNames = [
  "Sharma",
  "Patel",
  "Reddy",
  "Iyer",
  "Nair",
  "Shah",
  "Rao",
  "Menon",
  "Gupta",
  "Joshi",
  "Singh",
  "Kulkarni",
  "Das",
];
const methods = ["UPI", "Bank transfer", "UPI", "Cash"];
const bills = Array.from({ length: 6 }, (_, m) =>
  properties.flatMap((p, prop) =>
    Array.from(
      { length: p.occupied - Math.floor(((5 - m) * (prop + 2)) / 2) },
      (_, i) => {
        const date = monthDate(m - 5);
        const end =
          m === 5
            ? today.getDate()
            : new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
        const seed = i * 37 + prop * 17 + m * 13;
        const day = m === 5 ? Math.max(1, end - (seed % 10)) : (seed % end) + 1;
        const rentDays = seed % 6 === 0 ? 12 : 24;
        const rent = rentDays >= 16 ? 6500 : 3250;
        const electricity = 220 + (seed % 53) * 13;
        const pending =
          m === 5 ? seed % 7 === 0 : seed % (26 + (5 - m) * 4) === 0;
        const rentPaid = pending ? (seed % 2 === 0 ? 0 : rent / 2) : rent;
        const powerPaid = seed % (m === 5 ? 9 : 33) === 0 ? 0 : electricity;
        return {
          id: `${prop + 1}${m}${String(i + 1).padStart(3, "0")}`,
          m,
          prop,
          date: new Date(date.getFullYear(), date.getMonth(), day),
          name: `${firstNames[(i + prop * 4) % firstNames.length]} ${lastNames[(i * 3 + prop * 4 + Math.floor(i / firstNames.length)) % lastNames.length]}`,
          room: `${1 + (i % p.rooms)}`,
          method: methods[seed % methods.length],
          rentDays,
          rent,
          electricity,
          rentPaid,
          powerPaid,
        };
      },
    ),
  ),
).flat();
type Bill = (typeof bills)[number];
type Entry = {
  title: string;
  subtitle: string;
  label?: string;
  tone?: Tone;
  icon?: IconName;
  amount?: number;
  info?: [string, string][];
  open?: () => void;
};
const complaintsLabel = "Complaints & Maintenance";
const occupantsLabel = "Occupants";
const total = (
  data: Bill[],
  key: "rent" | "electricity" | "rentPaid" | "powerPaid",
) => data.reduce((sum, item) => sum + item[key], 0);
const initials = (name: string) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("");
const groups: { label: string; items: [string, IconName][] }[] = [
  {
    label: "Workspace",
    items: [
      ["Overview", "grid"],
      ["Rooms & Beds", "bed"],
      [occupantsLabel, "users"],
    ],
  },
  {
    label: "Operations",
    items: [
      ["Rent & Invoices", "receipt"],
      ["Electricity", "bolt"],
      ["Payments", "wallet"],
      ["Checkouts", "exit"],
      [complaintsLabel, "tool"],
    ],
  },
  {
    label: "Management",
    items: [
      ["Reports", "report"],
      ["Staff & Approvals", "shield"],
      ["Settings", "settings"],
    ],
  },
];

function SelectFilter({
  label,
  value,
  options,
  onChange,
  icon,
}: {
  label: string;
  value: string;
  options: [string, string][];
  onChange: (v: string) => void;
  icon: IconName;
}) {
  return (
    <label className="relative inline-flex min-w-0 flex-1 items-center sm:flex-none">
      <Icon
        name={icon}
        className="pointer-events-none absolute left-3.5 text-muted"
        size={17}
      />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${control} w-full cursor-pointer appearance-none pr-9 pl-10 text-left`}
      >
        {options.map(([key, name]) => (
          <option key={key} value={key}>
            {name}
          </option>
        ))}
      </select>
      <Icon
        name="chevron"
        size={15}
        className="pointer-events-none absolute right-3 text-muted"
      />
    </label>
  );
}

function Metric({
  label,
  value,
  sub,
  icon,
  tone,
}: {
  label: string;
  value: string | number;
  sub: string;
  icon: IconName;
  tone: Tone;
}) {
  return (
    <div className={`${card} flex flex-col gap-2.5 p-4 lg:p-[17px]`}>
      <div className="flex min-h-9 items-center justify-between gap-2">
        <span className="text-sm font-semibold text-muted">{label}</span>
        <span
          className={`grid size-9 shrink-0 place-items-center rounded-[10px] ${tones[tone]}`}
        >
          <Icon name={icon} size={18} />
        </span>
      </div>
      <div>
        <div className="text-[21px] leading-tight font-bold tracking-[-0.045em] tabular-nums text-ink min-[380px]:text-[25px] xl:text-[27px]">
          {value}
        </div>
        <p className="mt-1 text-sm text-muted">{sub}</p>
      </div>
    </div>
  );
}

function HeroArt() {
  const id = useId();
  return (
    <svg
      viewBox="0 0 480 172"
      aria-hidden="true"
      className="pointer-events-none absolute right-0 bottom-0 hidden h-full w-auto sm:block"
      fill="none"
    >
      <defs>
        <linearGradient
          id={id}
          x1="100"
          x2="455"
          y1="155"
          y2="10"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#6a7bff" stopOpacity="0" />
          <stop offset=".55" stopColor="#8894ff" stopOpacity=".55" />
          <stop offset="1" stopColor="#a5aaff" stopOpacity=".88" />
        </linearGradient>
      </defs>
      <g stroke={`url(#${id})`} strokeWidth="1.1" strokeLinejoin="round">
        <path
          d="m39 143 153-85 274 71-121 70L39 143Zm36-20 299 61M115 101l292 65M152 79l284 67M93 154l148-84m-90 96 151-83m-89 96 153-80m-92 91 153-76"
          opacity=".5"
        />
        <path
          d="m208 86 53-29 69 18-53 31-69-20v54l69 20 53-31V75m-53 31v54m-69-56 69 20 53-31m-122 29 69 20 53-31m-103-20v54m24-47v54m43-56v54m18-64v53"
          fill="#6877ff"
          fillOpacity=".08"
        />
        <path
          d="m284 51 53-29 68 18-53 31-68-20v71l68 20 53-31V40m-53 31v71m-68-73 68 20 53-31m-121 29 68 20 53-31m-121 29 68 20 53-31m-102-38v72m24-65v72m43-74v71m18-81v71"
          fill="#7681ff"
          fillOpacity=".11"
        />
        <path
          d="m362 87 42-24 54 14-41 24-55-14v49l55 15 41-24V77m-41 24v50m-55-48 55 15 41-24m-96 26 55 14 41-24m-77-18v50m17-45v50m35-56v49m13-57v49"
          fill="#6472ff"
          fillOpacity=".08"
        />
        <path d="M245 25v12m-6-6h12M437 36v14m-7-7h14M172 64v10m-5-5h10M461 22v8m-4-4h8" />
        <circle cx="216" cy="48" r="2" />
        <circle cx="418" cy="19" r="2" />
      </g>
    </svg>
  );
}

type ChartMode = "Collection" | "Rent vs electricity" | "Outstanding";
const modes: ChartMode[] = ["Collection", "Rent vs electricity", "Outstanding"];
function CollectionChart({
  data,
  months,
  mode,
}: {
  data: Bill[];
  months: number[];
  mode: ChartMode;
}) {
  const series = months.map((m) => {
    const rows = data.filter((b) => b.m === m);
    const rent = total(rows, "rentPaid"),
      power = total(rows, "powerPaid");
    return {
      label: fmt(monthDate(m - 5), { month: "short" }),
      rent: mode === "Outstanding" ? total(rows, "rent") - rent : rent,
      power:
        mode === "Outstanding" ? total(rows, "electricity") - power : power,
    };
  });
  const stacked = mode === "Rent vs electricity";
  const max = Math.max(
    1,
    ...series.map((s) =>
      stacked ? s.rent + s.power : Math.max(s.rent, s.power),
    ),
  );
  const magnitude = 10 ** Math.floor(Math.log10(max));
  const ceiling = Math.ceil(max / (magnitude / 2)) * (magnitude / 2);
  const colors = ["bg-[#6252df]", "bg-[#35b79d]"];
  return (
    <>
      <div
        aria-label={series
          .map(
            (s) =>
              `${s.label}: rent ${money(s.rent)}, electricity ${money(s.power)}`,
          )
          .join("; ")}
        role="img"
        className="mt-5 grid h-[183px] grid-cols-[auto_1fr] grid-rows-[1fr_auto] gap-x-2 sm:gap-x-3"
      >
        <div className="relative row-start-1 min-w-9 text-right text-xs text-muted">
          {[1, 0.75, 0.5, 0.25, 0].map((n) => (
            <span
              key={n}
              className="absolute right-0 -translate-y-1/2 whitespace-nowrap"
              style={{ top: `${(1 - n) * 100}%` }}
            >
              {n === 0 ? "₹0" : `₹${Math.round((ceiling * n) / 100) / 10}k`}
            </span>
          ))}
        </div>
        <div className="relative col-start-2 row-start-1">
          {[0, 25, 50, 75, 100].map((n) => (
            <div
              aria-hidden="true"
              key={n}
              className="absolute inset-x-0 border-t border-dashed border-line"
              style={{ top: `${n}%` }}
            />
          ))}
          <div
            className="relative grid h-full"
            style={{
              gridTemplateColumns: `repeat(${series.length}, minmax(0, 1fr))`,
            }}
          >
            {series.map((s) => (
              <div
                key={s.label}
                className={`group relative flex h-full min-w-0 items-end justify-center ${stacked ? "flex-col-reverse items-center justify-start" : "gap-1 sm:gap-[5px]"}`}
              >
                {[s.rent, s.power].map((v, i) => (
                  <div
                    aria-hidden="true"
                    title={`${s.label} ${i === 0 ? "rent" : "electricity"}: ${money(v)}`}
                    key={i}
                    className={`${colors[i]} ${stacked ? `w-8 sm:w-11 ${i === 1 ? "rounded-t-[4px]" : ""}` : "w-[24%] max-w-[22px] rounded-t-[4px]"} transition-[height] duration-300`}
                    style={{ height: `${(v / ceiling) * 100}%` }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
        <div
          className="col-start-2 row-start-2 mt-3 grid text-center text-xs font-medium text-muted"
          style={{
            gridTemplateColumns: `repeat(${series.length}, minmax(0, 1fr))`,
          }}
        >
          {series.map((s) => (
            <span key={s.label}>{s.label}</span>
          ))}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
        {["Rent", "Electricity"].map((s, i) => (
          <div key={s} className="flex items-center gap-2 text-sm text-muted">
            <span className={`size-2.5 rounded-[3px] ${colors[i]}`} />
            {s}
            {mode === "Outstanding" ? " due" : " collection"}
          </div>
        ))}
      </div>
    </>
  );
}

function Occupancy({
  beds,
  occupied,
  selected,
}: {
  beds: number;
  occupied: number;
  selected: typeof properties;
}) {
  const rate = beds ? Math.round((100 * occupied) / beds) : 0;
  return (
    <section className={`${card} p-5`}>
      <h2 className="text-[17px] font-bold tracking-tight">Occupancy rate</h2>
      <p className="mt-1 text-sm text-muted">Current bed utilization</p>
      <div className="my-4 flex items-center justify-center gap-5 sm:gap-7">
        <div className="relative size-[124px] shrink-0">
          <svg
            className="size-full -rotate-90"
            viewBox="0 0 120 120"
            aria-hidden="true"
          >
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke="#eeebfc"
              strokeWidth="12"
            />
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke="#6252df"
              strokeWidth="12"
              strokeLinecap="round"
              pathLength="100"
              strokeDasharray={`${(occupied / Math.max(1, beds)) * 100} 100`}
            />
          </svg>
          <div className="absolute inset-0 grid content-center text-center">
            <div className="text-[27px] leading-tight font-bold tracking-[-0.045em]">
              {rate}%
            </div>
            <span className="text-sm text-muted">Occupied</span>
          </div>
        </div>
        <div className="space-y-3">
          {[
            ["Occupied", occupied, "bg-[#6252df]"],
            ["Available", beds - occupied, "bg-[#d9d1f8]"],
          ].map(([label, value, color]) => (
            <div key={label} className="flex items-center gap-2.5">
              <span className={`size-2.5 rounded-full ${color}`} />
              <div>
                <div className="text-sm text-muted">{label}</div>
                <div className="text-sm font-bold">{value} beds</div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-2.5 border-t border-line pt-3">
        {selected.map((p) => (
          <div
            key={p.name}
            className="grid grid-cols-[minmax(0,1fr)_36px] items-center gap-2.5 text-sm"
          >
            <div className="min-w-0">
              <div className="mb-1 truncate font-medium" title={p.name}>
                {p.name}
              </div>
              <div className="h-[5px] rounded-full bg-[#eeebfc]">
                <div
                  className="h-full rounded-full bg-[#8172eb]"
                  style={{ width: `${(p.occupied / p.beds) * 100}%` }}
                />
              </div>
            </div>
            <span className="text-right font-semibold text-muted">
              {Math.round((100 * p.occupied) / p.beds)}%
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

type Panel = {
  title: string;
  description?: string;
  entries?: Entry[];
  entry?: Entry;
  system?: boolean;
};
function Dialog({
  panel,
  close,
  show,
}: {
  panel: Panel | null;
  close: () => void;
  show: (p: Panel) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const active = !!panel;
  useEffect(() => {
    if (active && !ref.current?.open) ref.current?.showModal();
    if (!active && ref.current?.open) ref.current.close();
  }, [active]);
  useEffect(() => {
    if (panel && ref.current?.open) heading.current?.focus();
  }, [panel]);
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-xl overflow-auto rounded-2xl border border-line bg-white p-0 text-ink shadow-2xl backdrop:bg-navy/55"
    >
      {panel && (
        <div className="p-5 sm:p-6">
          <header className="mb-4 flex items-start justify-between gap-3 border-b border-line pb-4">
            <div>
              <h2
                id="dialog-title"
                ref={heading}
                tabIndex={-1}
                className="text-xl font-bold tracking-tight"
              >
                {panel.title}
              </h2>
              {panel.description && (
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  {panel.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close dialog"
              className={`${control} size-11 shrink-0 px-0`}
            >
              <Icon name="close" />
            </button>
          </header>
          {panel.entry && (
            <div className="space-y-3">
              <p className="text-sm text-muted">{panel.entry.subtitle}</p>
              {panel.entry.label && (
                <Badge tone={panel.entry.tone}>{panel.entry.label}</Badge>
              )}
              {panel.entry.info?.map(([key, value]) => (
                <div
                  className="flex items-start justify-between gap-4 border-b border-line py-2 text-sm"
                  key={key}
                >
                  <span className="text-muted">{key}</span>
                  <span className="text-right font-semibold">{value}</span>
                </div>
              ))}
            </div>
          )}
          {panel.entries && (
            <div>
              {panel.entries.length ? (
                panel.entries.map((entry, i) => (
                  <EntryRow
                    key={`${entry.title}-${i}`}
                    entry={entry}
                    onClick={
                      entry.open ?? (() => show({ title: entry.title, entry }))
                    }
                  />
                ))
              ) : (
                <p className="rounded-lg bg-canvas p-4 text-sm text-muted">
                  No records match the selected filters.
                </p>
              )}
            </div>
          )}
          {panel.system && (
            <div className="space-y-5">
              <div>
                <h3 className="mb-2 font-bold">Color foundations</h3>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {[
                    ["Navy", "#101b32"],
                    ["Indigo", "#4535c7"],
                    ["Teal", "#0f7968"],
                    ["Canvas", "#f5f7fb"],
                  ].map(([n, hex]) => (
                    <div
                      key={n}
                      className="rounded-lg border border-line p-2 text-sm"
                    >
                      <div
                        className="mb-2 h-10 rounded"
                        style={{ backgroundColor: hex }}
                      />
                      <strong>{n}</strong>
                      <div className="text-muted">{hex}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="mb-2 font-bold">Typography and spacing</h3>
                <p className="text-[24px] font-bold tracking-tight">
                  Inter / Dashboard heading
                </p>
                <p className="mt-1 text-sm text-muted">
                  14 px body · 12 px badges · 4 px spacing base · 44 px controls
                </p>
              </div>
              <div>
                <h3 className="mb-2 font-bold">Status and controls</h3>
                <div className="mb-3 flex flex-wrap gap-2">
                  <Badge tone="teal">Verified</Badge>
                  <Badge tone="amber">Pending</Badge>
                  <Badge tone="blue">In review</Badge>
                  <Badge tone="neutral">Inactive</Badge>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    className={primary}
                    onClick={() =>
                      show({
                        title: "Primary action",
                        description:
                          "A sample confirmation using the shared dialog component.",
                      })
                    }
                  >
                    Primary action
                  </button>
                  <button className={control} onClick={close}>
                    Close library
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}

function EntryRow({ entry, onClick }: { entry: Entry; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex min-h-14 w-full items-center gap-3 border-b border-line py-2 text-left last:border-0 hover:bg-canvas"
    >
      <span
        className={`grid size-9 shrink-0 place-items-center rounded-[10px] text-xs font-bold ${tones[entry.tone ?? "violet"]}`}
      >
        {entry.icon ? (
          <Icon name={entry.icon} size={17} />
        ) : (
          initials(entry.title)
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">
          {entry.title}
        </span>
        <span className="block truncate text-sm text-muted">
          {entry.subtitle}
        </span>
      </span>
      {entry.amount !== undefined && (
        <span className="shrink-0 text-sm font-bold tabular-nums">
          {money(entry.amount)}
        </span>
      )}
      {entry.label && entry.amount === undefined && (
        <Badge tone={entry.tone}>{entry.label}</Badge>
      )}
      <Icon name="right" size={15} className="shrink-0 text-muted" />
    </button>
  );
}

export default function App() {
  const [property, setProperty] = useState("all");
  const [range, setRange] = useState("6");
  const [chartMode, setChartMode] = useState<ChartMode>("Collection");
  const [panel, setPanel] = useState<Panel | null>(null);
  const [menu, setMenu] = useState(false);
  const [toast, setToast] = useState("");
  const [complaints, setComplaints] = useState(seedComplaints);
  const [role, setRole] = useState<Role>("admin");
  const [readNotices, setReadNotices] = useState<Set<string>>(() => new Set());
  const idCounter = useRef(complaints.length);
  type WorkspacePage =
    | "complaints"
    | "occupants"
    | "rent"
    | "electricity"
    | "Payments";
  const [workspace, setWorkspace] = useState<{
    page: WorkspacePage;
    property: string;
    complaint?: string;
    token: number;
  } | null>(null);
  const openOccupantsPage = (scope = "all") => {
    console.log("[openOccupantsPage] called with scope:", scope);

    setPanel(null);
    setMenu(false);
    setRole("admin");

    setWorkspace((previous) => {
      const next = {
        page: "occupants" as const,
        property: scope,
        token: (previous?.token ?? 0) + 1,
      };
      console.log("[openOccupantsPage] workspace state:", { previous, next });
      return next;
    });

    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const updateComplaint = useCallback(
    (id: string, update: (c: Complaint) => Complaint) => {
      setComplaints((items) => items.map((c) => (c.id === id ? update(c) : c)));
    },
    [],
  );
  const createComplaint = (c: Omit<Complaint, "id">) => {
    const id = `CMP-${String(++idCounter.current).padStart(4, "0")}`;
    setComplaints((items) => [...items, { ...c, id }]);
    return id;
  };
  const openComplaintsPage = (scope = "all", complaint?: string) => {
    setPanel(null);
    setMenu(false);
    setRole("admin");
    setWorkspace((previous) => ({
      page: "complaints",
      property: scope,
      complaint,
      token: (previous?.token ?? 0) + 1,
    }));
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const selected = properties.filter(
    (_, i) => property === "all" || String(i) === property,
  );
  const matches = (p: number) => property === "all" || String(p) === property;
  const scopedComplaints = complaintCounts(
    complaints.filter((c) => matches(c.prop)),
  );
  const allNewComplaints = complaintCounts(complaints).new;
  const complaintNotices = complaints
    .flatMap((c) =>
      c.activity.filter((a) => a.notice && !a.private).map((a) => ({ c, a })),
    )
    .sort((l, r) => r.a.time - l.a.time);
  const unreadNotices = complaintNotices.filter(
    ({ a }) => !readNotices.has(a.id),
  ).length;
  const rows = bills.filter((b) => matches(b.prop) && b.m >= 6 - Number(range));
  const chartMonths = Array.from(
    { length: Number(range) },
    (_, i) => 6 - Number(range) + i,
  );
  const beds = selected.reduce((n, p) => n + p.beds, 0);
  const occupied = selected.reduce((n, p) => n + p.occupied, 0);
  const roomCount = selected.reduce((n, p) => n + p.rooms, 0);
  const rentCollected = total(rows, "rentPaid");
  const powerCollected = total(rows, "powerPaid");
  const due =
    total(rows, "rent") +
    total(rows, "electricity") -
    rentCollected -
    powerCollected;
  const period = fmt(monthDate(0), { month: "long", year: "numeric" });
  const dateLabel =
    range === "1"
      ? period
      : `${fmt(monthDate(1 - Number(range)), { month: "short", year: "numeric" })} – ${fmt(monthDate(0), { month: "short", year: "numeric" })}`;
  const itemDate = (date: Date) =>
    fmt(date, { day: "numeric", month: "short", year: "numeric" });
  const recent = [...rows]
    .filter((b) => b.rentPaid > 0 || b.powerPaid > 0)
    .sort((a, b) => +b.date - +a.date)
    .map(
      (b, i): Entry => ({
        title: b.name,
        subtitle: `${properties[b.prop].name} · ${b.method}`,
        amount: b.rentPaid + b.powerPaid,
        tone: (["violet", "teal", "blue", "amber"] as const)[(i + b.prop) % 4],
        label: "Verified",
        info: [
          ["Reference", `PAY-${b.id}`],
          ["Property / room", `${properties[b.prop].name} / ${b.room}`],
          ["Payment date", itemDate(b.date)],
          ["Method", b.method],
          ["Rent allocation", money(b.rentPaid)],
          ["Electricity allocation", money(b.powerPaid)],
          ["Total paid", money(b.rentPaid + b.powerPaid)],
        ],
      }),
    );
  const rentQueue = rows
    .filter((b) => b.rentPaid < b.rent)
    .map(
      (b): Entry => ({
        title: b.name,
        subtitle: `${properties[b.prop].name} · Room ${b.room}`,
        amount: b.rent - b.rentPaid,
        icon: "receipt",
        tone: "amber",
        label: b.rentPaid ? "Partially paid" : "Finalized",
        info: [
          ["Invoice", `RNT-${b.id}`],
          [
            "Billing month",
            fmt(monthDate(b.m - 5), { month: "long", year: "numeric" }),
          ],
          ["Occupied days", String(b.rentDays)],
          ["Applied slab", b.rentDays <= 15 ? "1–15 days" : "16+ days"],
          ["Rent amount", money(b.rent)],
          ["Paid", money(b.rentPaid)],
          ["Outstanding", money(b.rent - b.rentPaid)],
        ],
      }),
    );
  const powerQueue = rows
    .filter((b) => b.powerPaid < b.electricity)
    .map(
      (b): Entry => ({
        title: b.name,
        subtitle: `${properties[b.prop].name} · Room ${b.room}`,
        amount: b.electricity - b.powerPaid,
        icon: "bolt",
        tone: "amber",
        label: "Unpaid",
        info: [
          ["Bill", `ELC-${b.id}`],
          [
            "Billing month",
            fmt(monthDate(b.m - 5), { month: "long", year: "numeric" }),
          ],
          ["Electricity charge", money(b.electricity)],
          ["Paid", money(b.powerPaid)],
          ["Outstanding", money(b.electricity - b.powerPaid)],
        ],
      }),
    );
  const meters = properties.flatMap((p, i): Entry[] =>
    matches(i)
      ? Array.from({ length: i === 0 ? 2 : 1 }, (_, k) => ({
          title: `Meter ${i + 1}0${k + 1} · Room ${i + 1}0${k + 1}`,
          subtitle: p.name,
          icon: "bolt",
          tone: "blue",
          label: "Needs review",
          info: [
            ["Reading date", itemDate(today)],
            ["Previous reading", `${1820 + i * 70} kWh`],
            ["Suggested reading", `${1953 + i * 70 + k * 20} kWh`],
            ["Status", "Awaiting admin verification — not a verified reading"],
          ],
        }))
      : [],
  );
  const checkouts = properties.flatMap((p, i): Entry[] => {
    if (!matches(i)) return [];
    const date = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() + i + 2,
    );
    return [
      {
        title: ["Rohan Reddy", "Meera Shah", "Aditi Menon"][i],
        subtitle: `${p.name} · ${itemDate(date)}`,
        icon: "exit",
        tone: "violet",
        label: "Requested",
        info: [
          ["Proposed checkout", itemDate(date)],
          ["Occupancy", "Active"],
          ["Settlement", "Not yet finalized"],
        ],
      },
    ];
  });
  const staff = properties.flatMap((p, i): Entry[] =>
    matches(i)
      ? [
          {
            title: [
              "Anjali Rao verified a payment",
              "Dev Shah uploaded a reading",
              "Anjali Rao reviewed an invoice",
            ][i],
            subtitle: `${p.name} · ${itemDate(today)}`,
            icon: "activity",
            tone: "teal",
            label: "Logged",
            info: [
              ["Property", p.name],
              ["Recorded", itemDate(today)],
            ],
          },
        ]
      : [],
  );
  const queues: {
    title: string;
    entries: Entry[];
    icon: IconName;
    tone: Tone;
    description: string;
  }[] = [
    {
      title: "Pending rent invoices",
      entries: rentQueue,
      icon: "receipt",
      tone: "amber",
      description:
        "Rent invoices with an unpaid balance in the selected period.",
    },
    {
      title: "Pending electricity bills",
      entries: powerQueue,
      icon: "bolt",
      tone: "amber",
      description:
        "Electricity bills with an unpaid balance in the selected period.",
    },
    {
      title: "Meter readings to verify",
      entries: meters,
      icon: "activity",
      tone: "blue",
      description:
        "Current readings awaiting admin verification. Suggested values are not verified readings.",
    },
    {
      title: "Upcoming checkouts",
      entries: checkouts,
      icon: "exit",
      tone: "violet",
      description:
        "Upcoming requests for the selected properties, independent of collection dates.",
    },
  ];
  const split = (title: string, entries: Entry[], description?: string) =>
    setPanel({ title, entries, description });
  const showNotifications = () => {
    const noticeEntries: Entry[] = complaintNotices.map(({ c, a }) => ({
      title: a.notice ?? "Complaint updated",
      subtitle: `${c.id} · ${c.title} · ${dateTime(a.time)}`,
      icon: "tool",
      tone: readNotices.has(a.id) ? "neutral" : "violet",
      label: readNotices.has(a.id) ? undefined : "Unread",
      open: () => openComplaintsPage(String(c.prop), c.id),
    }));
    setReadNotices(new Set(complaintNotices.map(({ a }) => a.id)));
    split(
      "Notifications",
      [
        ...noticeEntries,
        ...queues.map(
          (q): Entry => ({
            title: q.title,
            subtitle: `${q.entries.length} items in the current view`,
            icon: q.icon,
            tone: q.tone,
            open: () => split(q.title, q.entries, q.description),
          }),
        ),
      ],
      "Complaint updates and dashboard attention items.",
    );
  };
  const system = () =>
    setPanel({
      title: "StayLedger design system",
      description:
        "The shared foundations and components used across this dashboard.",
      system: true,
    });
  const navigate = (label: string) => {
    setMenu(false);
    switch (label) {
      case "Overview":
        setWorkspace(null);
        setRole("admin");
        window.scrollTo({ top: 0, behavior: "instant" });
        break;
      case complaintsLabel:
        openComplaintsPage();
        break;
      case "Rooms & Beds":
        split(
          label,
          bills
            .filter((b) => b.m === 5 && matches(b.prop))
            .map((b) => ({
              title: `Room ${b.room}`,
              subtitle: `${properties[b.prop].name} · ${b.name}`,
              label: "Occupied",
              tone: "teal",
              info: [
                ["Property", properties[b.prop].name],
                ["Occupant", b.name],
              ],
            })),
          "Current room and bed allocation.",
        );
        break;
      case occupantsLabel:
        openOccupantsPage();
        break;
      case "Rent & Invoices":
        setPanel(null);
        setWorkspace((previous) => ({
          page: "rent",
          property: "all",
          token: (previous?.token ?? 0) + 1,
        }));
        window.scrollTo({ top: 0, behavior: "instant" });
        break;
      case "Electricity":
        setPanel(null);
        setWorkspace((previous) => ({
          page: "electricity",
          property: "all",
          token: (previous?.token ?? 0) + 1,
        }));
        window.scrollTo({ top: 0, behavior: "instant" });
        break;
      case "Payments":
        setPanel(null);
        setWorkspace((previous) => ({
          page: "Payments",
          property: "all",
          token: (previous?.token ?? 0) + 1,
        }));
        window.scrollTo({ top: 0, behavior: "instant" });
        break;
      case "Checkouts":
        split(label, checkouts, queues[3].description);
        break;
      case "Staff & Approvals":
        split(
          label,
          staff,
          "Latest sample staff activity for the selected properties.",
        );
        break;
      case "Reports":
        setPanel({
          title: "Reports snapshot",
          entry: {
            title: "Reports snapshot",
            subtitle: dateLabel,
            info: [
              ["Rent collected", money(rentCollected)],
              ["Electricity collected", money(powerCollected)],
              ["Outstanding payments", money(due)],
              ["Bed occupancy", `${occupied} of ${beds}`],
            ],
          },
          description:
            "Use Export CSV on the overview to download the filtered financial records.",
        });
        break;
      case "Settings":
        system();
        break;
    }
  };
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);
  function exportRows() {
    const csv = [
      [
        "Reference",
        "Occupant",
        "Property",
        "Date",
        "Room",
        "Rent billed (INR)",
        "Rent paid (INR)",
        "Electricity billed (INR)",
        "Electricity paid (INR)",
        "Outstanding (INR)",
      ],
      ...rows.map((b) => [
        b.id,
        b.name,
        properties[b.prop].name,
        itemDate(b.date),
        b.room,
        b.rent,
        b.rentPaid,
        b.electricity,
        b.powerPaid,
        b.rent + b.electricity - b.rentPaid - b.powerPaid,
      ]),
    ]
      .map((row) =>
        row
          .map((value) => `"${String(value).replaceAll('"', '""')}"`)
          .join(","),
      )
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "stayledger-dashboard.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setToast("Filtered dashboard report downloaded.");
  }
  const inventory: {
    label: string;
    value: number;
    sub: string;
    tone: Tone;
    icon: IconName;
  }[] = [
    {
      label: "Total properties",
      value: selected.length,
      sub: "Active locations",
      tone: "violet",
      icon: "building",
    },
    {
      label: "Total rooms",
      value: roomCount,
      sub: "Across selected properties",
      tone: "blue",
      icon: "door",
    },
    {
      label: "Total beds",
      value: beds,
      sub: "Total bed capacity",
      tone: "violet",
      icon: "bed",
    },
    {
      label: "Occupied beds",
      value: occupied,
      sub: `${Math.round((occupied / Math.max(1, beds)) * 100)}% occupancy`,
      tone: "teal",
      icon: "check",
    },
    {
      label: "Available beds",
      value: beds - occupied,
      sub: "Ready for allocation",
      tone: "blue",
      icon: "bed",
    },
  ];
  const financial: {
    label: string;
    value: string | number;
    sub: string;
    tone: Tone;
    icon: IconName;
  }[] = [
    {
      label: "Total occupants",
      value: occupied,
      sub: "Currently staying",
      tone: "violet",
      icon: "users",
    },
    {
      label: "Rent collected",
      value: money(rentCollected),
      sub: dateLabel,
      tone: "teal",
      icon: "wallet",
    },
    {
      label: "Electricity collected",
      value: money(powerCollected),
      sub: dateLabel,
      tone: "teal",
      icon: "bolt",
    },
    {
      label: "Outstanding payments",
      value: money(due),
      sub: "Rent and electricity due",
      tone: "amber",
      icon: "clock",
    },
  ];
  const complaintsScreen = workspace?.page === "complaints" && (
    <ComplaintsWorkspace
      key={workspace.token}
      complaints={complaints}
      properties={properties.map((p) => p.name)}
      defaultProperty={workspace.property}
      initialId={workspace.complaint}
      update={updateComplaint}
      create={createComplaint}
      role={role}
      onRole={setRole}
    />
  );
  const occupantsScreen = workspace?.page === "occupants" && (
    <OccupantsWorkspace
      key={workspace.token}
      defaultProperty={workspace.property}
      properties={properties.map((p) => p.name)}
    />
  );
  const rentScreen = workspace?.page === "rent" && (
    <RentInvoicesWorkspace
      key={workspace.token}
      defaultProperty={workspace.property}
      properties={properties.map((p) => p.name)}
    />
  );
  const electricityScreen = workspace?.page === "electricity" && (
    <ElectricityWorkspace
      key={workspace.token}
      defaultProperty={workspace.property}
      properties={properties.map((p) => p.name)}
    />
  );
  const paymentsScreen = workspace?.page === "Payments" && (
    <PaymentsWorkspace
      key={workspace.token}
      defaultProperty={workspace.property}
      properties={properties.map((p) => p.name)}
    />
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
      <a
        href="#main"
        className="sr-only z-50 rounded bg-white p-3 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to dashboard
      </a>
      <aside
        id="sidebar"
        className={`${menu ? "block" : "hidden"} absolute inset-x-0 top-[70px] z-20 max-h-[calc(100dvh-70px)] overflow-auto border-b border-[#27334b] bg-navy text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:max-h-none lg:flex-col lg:border-0`}
      >
        <div className="hidden h-[70px] shrink-0 items-center gap-3 border-b border-[#28344b] px-5 lg:flex">
          <Brand />
        </div>
        <div className="flex flex-col px-3 pt-4 pb-2">
          <div className="mx-1 mb-3 flex items-center gap-2.5 rounded-lg border border-[#334059] bg-[#1a2943] px-2.5 py-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-md bg-[#303d60] text-[#dfddff]">
              <Icon name="building" size={17} />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">
                Aaranya Living
              </span>
              <span className="block text-xs text-[#c2cce1]">
                Owner workspace
              </span>
            </span>
          </div>
          <nav aria-label="Workspace navigation" className="space-y-3">
            {groups.map((group) => (
              <div key={group.label}>
                <h2 className="mb-1 px-3 text-xs font-semibold tracking-[0.11em] text-[#aebbd3] uppercase">
                  {group.label}
                </h2>
                {group.items.map(([label, icon]) => {
                  const active =
                    label ===
                    (workspace?.page === "occupants"
                      ? occupantsLabel
                      : workspace?.page === "complaints"
                        ? complaintsLabel
                        : workspace?.page === "rent"
                          ? "Rent & Invoices"
                          : workspace?.page === "electricity"
                            ? "Electricity"
                            : workspace?.page === "Payments"
                              ? "Payments"
                              : "Overview");
                  return (
                    <button
                      type="button"
                      key={label}
                      onClick={() => navigate(label)}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 text-left text-sm font-medium ${active ? "bg-[#4636bd] text-white" : "text-[#d1d9ed] hover:bg-[#22324e] hover:text-white"}`}
                    >
                      <Icon name={icon} size={17} className="shrink-0" />
                      <span>{label}</span>
                      {label === complaintsLabel && allNewComplaints > 0 && (
                        <span className="ml-auto">
                          <Badge tone="amber">
                            {allNewComplaints}
                            <span className="sr-only"> new complaints</span>
                          </Badge>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>
        <div className="mt-auto px-4 pt-2 pb-4">
          <button
            onClick={system}
            className="flex min-h-11 w-full items-center gap-3 rounded-lg border border-[#35425c] px-3 text-left text-sm font-medium text-[#e1e6f7] hover:bg-[#22324e]"
          >
            <Icon name="layers" size={17} />
            Design system
            <Icon name="right" size={14} className="ml-auto" />
          </button>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="flex min-h-[70px] items-center justify-between gap-2 border-b border-line bg-white px-4 sm:px-6 xl:px-8">
          <div className="hidden items-center gap-2.5 text-sm lg:flex">
            <span className="text-muted">Workspace</span>
            <Icon name="right" size={14} className="text-muted" />
            <span className="font-semibold">
              {workspace?.page === "occupants"
                ? occupantsLabel
                : workspace?.page === "complaints"
                  ? complaintsLabel
                  : workspace?.page === "rent"
                    ? "Rent & Invoices"
                    : workspace?.page === "electricity"
                      ? "Electricity"
                      : workspace?.page === "Payments"
                        ? "Payments"
                        : "Overview"}
            </span>
          </div>
          <div className="flex items-center gap-2 lg:hidden">
            <button
              aria-label={menu ? "Close navigation" : "Open navigation"}
              aria-controls="sidebar"
              aria-expanded={menu}
              onClick={() => setMenu((v) => !v)}
              className={`${control} size-11 px-0`}
            >
              <Icon name={menu ? "close" : "menu"} />
            </button>
            <Brand />
          </div>
          <div className="flex items-center gap-2.5 sm:gap-4">
            <button
              aria-label={
                unreadNotices
                  ? `Notifications, ${unreadNotices} unread complaint updates`
                  : "Notifications"
              }
              onClick={showNotifications}
              className="relative grid size-11 shrink-0 place-items-center rounded-lg border border-line text-muted hover:bg-canvas"
            >
              <Icon name="bell" size={19} />
              {unreadNotices > 0 && (
                <span className="absolute top-2.5 right-2.5 size-2 rounded-full border-2 border-white bg-[#6855df]" />
              )}
            </button>
            <button
              aria-label="Owner profile"
              onClick={() =>
                setPanel({
                  title: "Owner profile",
                  entry: {
                    title: "Arjun Mehta",
                    subtitle: "Sample owner profile",
                    info: [
                      ["Name", "Arjun Mehta"],
                      ["Workspace", "Aaranya Living"],
                      ["Role", "Property owner"],
                      ["Phone", "+91 98765 43210"],
                    ],
                  },
                })
              }
              className="flex min-h-11 shrink-0 items-center gap-2.5 rounded-lg px-1.5 text-left hover:bg-canvas"
            >
              <span className="grid size-9 place-items-center rounded-full bg-[#eae5ff] text-sm font-bold text-brand">
                AM
              </span>
              <span className="hidden sm:block">
                <span className="block text-sm font-bold">Arjun Mehta</span>
                <span className="block text-xs text-muted">Property owner</span>
              </span>
              <Icon
                name="chevron"
                size={15}
                className="hidden text-muted sm:block"
              />
            </button>
          </div>
        </header>
        <main
          id="main"
          className="mx-auto max-w-[1680px] space-y-[18px] px-4 pt-5 pb-8 sm:px-6 xl:px-8"
        >
          {complaintsScreen ||
            occupantsScreen ||
            rentScreen ||
            electricityScreen ||
            paymentsScreen || (
              <>
                <div className="flex flex-wrap items-end justify-between gap-x-5 gap-y-3">
                  <div>
                    <h1 className="text-[28px] leading-tight font-bold tracking-[-0.045em] sm:text-[32px]">
                      Portfolio overview
                    </h1>
                    <p className="mt-1 text-sm text-muted">
                      Track occupancy, collections and daily operations.
                    </p>
                  </div>
                  <div className="flex w-full flex-wrap gap-2 sm:w-auto">
                    <SelectFilter
                      label="Filter by property"
                      value={property}
                      options={[
                        ["all", "All properties"],
                        ...properties.map((p, i): [string, string] => [
                          String(i),
                          p.name,
                        ]),
                      ]}
                      onChange={setProperty}
                      icon="building"
                    />
                    <SelectFilter
                      label="Filter by date range"
                      value={range}
                      options={[
                        ["1", "This month"],
                        ["3", "Last 3 months"],
                        ["6", "Last 6 months"],
                      ]}
                      onChange={setRange}
                      icon="calendar"
                    />
                    <button onClick={exportRows} className={control}>
                      <Icon name="download" size={17} />
                      <span>Export CSV</span>
                    </button>
                  </div>
                </div>
                <section className="relative isolate overflow-hidden rounded-[15px] bg-[linear-gradient(105deg,#141e39_8%,#212656_55%,#373282_100%)] px-5 py-5 text-white shadow-[0_5px_14px_#272b5c23] sm:px-7">
                  <HeroArt />
                  <div className="relative z-10">
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#7777ae] bg-[#2b3263] px-2.5 py-1 text-xs font-semibold tracking-[0.1em] text-[#f2efff] uppercase">
                      <span className="size-1.5 rounded-full bg-[#7de6c6]" />{" "}
                      Operations dashboard
                    </div>
                    <h2 className="mt-2.5 text-2xl font-bold tracking-[-0.04em] sm:text-[29px]">
                      Welcome back, Arjun.
                    </h2>
                    <p className="mt-1.5 max-w-[38ch] text-sm leading-relaxed text-[#e0e5fa] sm:max-w-[52ch]">
                      Here’s how your properties are performing.
                    </p>
                  </div>
                </section>
                <section aria-labelledby="inventory" className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <h2
                      id="inventory"
                      className="text-[17px] font-bold tracking-tight"
                    >
                      Portfolio at a glance
                    </h2>
                    <span className="flex items-center gap-2 text-sm font-medium text-muted">
                      <span className="size-2 rounded-full bg-[#198a72]" />
                      Current occupancy
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-5 xl:gap-3">
                    {inventory.map((m) => (
                      <Metric key={m.label} {...m} />
                    ))}
                  </div>
                </section>
                <section
                  aria-label="Occupant and financial summaries"
                  className="grid grid-cols-2 gap-2.5 xl:grid-cols-4 xl:gap-3"
                >
                  {financial.map((m) => (
                    <Metric key={m.label} {...m} />
                  ))}
                </section>
                <div className="grid gap-3 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] xl:gap-4">
                  <section className={`${card} p-5`}>
                    <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
                      <div>
                        <h2 className="text-[17px] font-bold tracking-tight">
                          Collection analytics
                        </h2>
                        <p className="mt-1 text-sm text-muted">
                          {dateLabel} · monthly breakdown
                        </p>
                      </div>
                      <SelectFilter
                        label="Chart view"
                        value={chartMode}
                        options={modes.map((mode) => [mode, mode])}
                        onChange={(v) => setChartMode(v as ChartMode)}
                        icon={
                          chartMode === "Outstanding" ? "clock" : "activity"
                        }
                      />
                    </div>
                    <CollectionChart
                      data={rows}
                      months={chartMonths}
                      mode={chartMode}
                    />
                  </section>
                  <Occupancy
                    beds={beds}
                    occupied={occupied}
                    selected={selected}
                  />
                </div>
                <div className="grid gap-3 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] xl:gap-4">
                  <section className={`${card} px-5 pt-3.5 pb-2`}>
                    <div className="flex flex-wrap items-center justify-between gap-x-2">
                      <div>
                        <h2 className="text-[17px] font-bold tracking-tight">
                          Recent payments
                        </h2>
                        <p className="mt-1 text-sm text-muted">
                          Verified payments in the selected period
                        </p>
                      </div>
                      <button
                        className={textLink}
                        onClick={() => navigate("Payments")}
                      >
                        View payments <Icon name="arrow" size={15} />
                      </button>
                    </div>
                    <div className="mt-2">
                      {recent.length ? (
                        recent
                          .slice(0, 4)
                          .map((entry, i) => (
                            <EntryRow
                              key={i}
                              entry={entry}
                              onClick={() =>
                                setPanel({ title: "Payment details", entry })
                              }
                            />
                          ))
                      ) : (
                        <p className="mt-3 rounded-lg bg-canvas p-4 text-sm text-muted">
                          No payments in this period.
                        </p>
                      )}
                    </div>
                  </section>
                  <section className={`${card} px-5 pt-4 pb-2`}>
                    <div className="flex items-center gap-2">
                      <h2 className="text-[17px] font-bold tracking-tight">
                        Needs attention
                      </h2>
                      <Badge tone="amber">
                        {queues.reduce((n, q) => n + q.entries.length, 0) +
                          scopedComplaints.open}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted">
                      Items to review across your properties
                    </p>
                    <div className="mt-2.5">
                      {queues.map((q) => (
                        <EntryRow
                          key={q.title}
                          entry={{
                            title: q.title,
                            subtitle: q.entries.length
                              ? `${q.entries.length} ${q.entries.length === 1 ? "item" : "items"} to review`
                              : "No items to review",
                            icon: q.icon,
                            tone: q.tone,
                          }}
                          onClick={() =>
                            split(q.title, q.entries, q.description)
                          }
                        />
                      ))}
                      <button
                        onClick={() => openComplaintsPage(property)}
                        className="my-2 flex min-h-14 w-full items-center gap-2.5 rounded-lg border border-[#efdfc1] bg-[#fffbf1] p-2.5 text-left hover:bg-[#fff1dc]"
                      >
                        <span
                          className={`grid size-9 shrink-0 place-items-center rounded-[10px] ${tones[scopedComplaints.open ? "amber" : "teal"]}`}
                        >
                          <Icon
                            name={scopedComplaints.open ? "alert" : "check"}
                            size={18}
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-bold">
                            Occupant Complaints{" "}
                            <Badge
                              tone={scopedComplaints.open ? "amber" : "teal"}
                            >
                              {scopedComplaints.open} unresolved
                            </Badge>
                            {scopedComplaints.urgent > 0 && (
                              <Badge tone="red">
                                {scopedComplaints.urgent} high / urgent
                              </Badge>
                            )}
                          </span>
                          <span className="mt-1 block text-sm text-muted">
                            {scopedComplaints.new} new ·{" "}
                            {scopedComplaints.progress} in progress ·{" "}
                            {scopedComplaints.awaiting} awaiting verification
                          </span>
                        </span>
                        <Icon
                          name="right"
                          size={15}
                          className="shrink-0 text-muted"
                        />
                      </button>
                    </div>
                  </section>
                </div>
                <section className={`${card} px-5 pt-3.5 pb-2`}>
                  <div className="flex flex-wrap items-center justify-between gap-x-2">
                    <div>
                      <h2 className="text-[17px] font-bold tracking-tight">
                        Recent staff activity
                      </h2>
                      <p className="mt-1 text-sm text-muted">
                        Latest operations in the selected properties
                      </p>
                    </div>
                    <button
                      className={textLink}
                      onClick={() => navigate("Staff & Approvals")}
                    >
                      View activity <Icon name="arrow" size={15} />
                    </button>
                  </div>
                  <div className="mt-2">
                    {staff.map((entry) => (
                      <EntryRow
                        key={entry.title}
                        entry={entry}
                        onClick={() =>
                          setPanel({ title: "Activity details", entry })
                        }
                      />
                    ))}
                  </div>
                </section>
                <footer className="flex flex-wrap items-center justify-between gap-x-3 text-sm text-muted">
                  <span>StayLedger · Dashboard prototype with sample data</span>
                  <button className={textLink} onClick={system}>
                    Design system <Icon name="right" size={15} />
                  </button>
                </footer>
              </>
            )}
        </main>
      </div>
      <Dialog panel={panel} close={() => setPanel(null)} show={setPanel} />
      <div
        role="status"
        className={
          toast
            ? "fixed right-4 bottom-4 z-20 flex max-w-[calc(100%-2rem)] items-center gap-2 rounded-xl bg-navy px-4 py-3 text-sm font-semibold text-white shadow-xl"
            : "sr-only"
        }
      >
        {toast && (
          <>
            <Icon name="check" />
            {toast}
          </>
        )}
      </div>
    </div>
  );
}

function Brand() {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-[#6250df] text-white shadow-[inset_0_0_0_1px_#ffffff24]">
        <Icon name="logo" size={22} />
      </span>
      <span className="truncate text-[19px] font-bold tracking-[-0.055em]">
        StayLedger<span className="text-[#8171f1]">.</span>
      </span>
    </div>
  );
}
