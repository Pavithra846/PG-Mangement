import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Badge, card, control, primary, textLink, type Tone } from "./ui";

type RequestStatus =
  | "Requested"
  | "Submitted"
  | "Awaiting Verification"
  | "Verified"
  | "Resubmission Required"
  | "Overdue"
  | "Cancelled";
type AllocationStatus = "Allocated" | "Pending" | "Estimated";
type Submission = {
  occupant: string;
  date: string;
  reading: number;
  photoName: string;
  photoPreview?: string;
  aiSuggested?: number;
  status: "Submitted" | "Rejected" | "Verified";
};
type Correction = {
  date: string;
  author: string;
  original: number;
  corrected: number;
  reason: string;
};
type Allocation = {
  occupant: string;
  room: string;
  period: string;
  basis: string;
  amount: number;
  status: AllocationStatus;
};
type ReadingRequest = {
  id: string;
  property: string;
  room: string;
  meter: string;
  billingMonth: string;
  previousReading: number;
  deadline: string;
  instructions: string;
  status: Exclude<RequestStatus, "Overdue">;
  eligibleOccupants: string[];
  divisionCount?: number;
  submittedBy?: string;
  submittedAt?: string;
  submittedReading?: number;
  originalSubmittedReading?: number;
  verifiedReading?: number;
  aiSuggestedReading?: number;
  photoName?: string;
  photoPreview?: string;
  tariff: number;
  submissions: Submission[];
  corrections: Correction[];
  rejectionReason?: string;
  allocations: Allocation[];
};

type Notification = { id: string; time: string; text: string };
type ElectricityProps = { defaultProperty?: string; properties?: string[] };

const defaultProperties = [
  "Maple Residency",
  "The Urban Nest",
  "Palm Grove PG",
];
const roomMeters: Record<string, { room: string; meter: string }[]> = {
  "Maple Residency": [
    { room: "204", meter: "METER-101" },
    { room: "112", meter: "METER-102" },
  ],
  "The Urban Nest": [
    { room: "307", meter: "METER-207" },
    { room: "215", meter: "METER-208" },
  ],
  "Palm Grove PG": [
    { room: "102", meter: "METER-302" },
    { room: "108", meter: "METER-303" },
  ],
};
const occupantsByRoom: Record<string, string[]> = {
  "204": ["Priya Patel", "Kavya Nair"],
  "112": ["Rohan Reddy"],
  "307": ["Aarav Sharma", "Neha Iyer"],
  "215": ["Meera Shah"],
  "102": ["Neha Rao", "Karan Joshi"],
  "108": ["Meera Iyer"],
};
const isoToday = new Date().toISOString().slice(0, 10);

const seedRequests: ReadingRequest[] = [
  {
    id: "RR-1001",
    property: "Maple Residency",
    room: "204",
    meter: "METER-101",
    billingMonth: "2026-12",
    previousReading: 12450,
    deadline: "2026-12-18",
    instructions: "Take a clear full-dial photo.",
    status: "Verified",
    eligibleOccupants: occupantsByRoom["204"],
    submittedBy: "Priya Patel",
    submittedAt: "2026-12-16",
    submittedReading: 12680,
    originalSubmittedReading: 12680,
    verifiedReading: 12680,
    aiSuggestedReading: 12682,
    photoName: "meter-101-dec.jpg",
    tariff: 8,
    submissions: [
      {
        occupant: "Priya Patel",
        date: "2026-12-16",
        reading: 12680,
        photoName: "meter-101-dec.jpg",
        aiSuggested: 12682,
        status: "Verified",
      },
    ],
    corrections: [],
    allocations: [
      {
        occupant: "Priya Patel",
        room: "204",
        period: "1 Dec – 16 Dec",
        basis: "Actual period occupancy share",
        amount: 460,
        status: "Allocated",
      },
    ],
  },
  {
    id: "RR-1002",
    property: "The Urban Nest",
    room: "307",
    meter: "METER-207",
    billingMonth: "2026-12",
    previousReading: 2210,
    deadline: "2026-12-20",
    instructions: "",
    status: "Awaiting Verification",
    eligibleOccupants: occupantsByRoom["307"],
    submittedBy: "Aarav Sharma",
    submittedAt: "2026-12-19",
    submittedReading: 2325,
    originalSubmittedReading: 2325,
    aiSuggestedReading: 2328,
    photoName: "meter-207-dec.jpg",
    tariff: 11.5,
    submissions: [
      {
        occupant: "Aarav Sharma",
        date: "2026-12-19",
        reading: 2325,
        photoName: "meter-207-dec.jpg",
        aiSuggested: 2328,
        status: "Submitted",
      },
    ],
    corrections: [],
    allocations: [
      {
        occupant: "Aarav Sharma",
        room: "307",
        period: "December reading period",
        basis: "Awaiting verified reading",
        amount: 0,
        status: "Pending",
      },
    ],
  },
  {
    id: "RR-1003",
    property: "Palm Grove PG",
    room: "102",
    meter: "METER-302",
    billingMonth: "2026-12",
    previousReading: 1550,
    deadline: "2026-12-15",
    instructions: "Photo must include meter ID.",
    status: "Resubmission Required",
    eligibleOccupants: occupantsByRoom["102"],
    submittedBy: "Neha Rao",
    submittedAt: "2026-12-14",
    submittedReading: 1618,
    originalSubmittedReading: 1618,
    photoName: "meter-302-dec.jpg",
    tariff: 12,
    submissions: [
      {
        occupant: "Neha Rao",
        date: "2026-12-14",
        reading: 1618,
        photoName: "meter-302-dec.jpg",
        status: "Rejected",
      },
    ],
    corrections: [],
    rejectionReason: "Meter ID and dial were not clearly visible.",
    allocations: [
      {
        occupant: "Neha Rao",
        room: "102",
        period: "December reading period",
        basis: "Missing approved reading",
        amount: 0,
        status: "Estimated",
      },
    ],
  },
];

const statusTone: Record<RequestStatus, Tone> = {
  Requested: "blue",
  Submitted: "violet",
  "Awaiting Verification": "amber",
  Verified: "teal",
  "Resubmission Required": "red",
  Overdue: "red",
  Cancelled: "neutral",
};
const allocationTone: Record<AllocationStatus, Tone> = {
  Allocated: "teal",
  Pending: "amber",
  Estimated: "blue",
};
const money = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
const dateText = (value?: string) =>
  value
    ? new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";
const monthText = (value: string) => {
  const [year, month] = value.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
};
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
const effectiveStatus = (r: ReadingRequest): RequestStatus => {
  if (["Verified", "Cancelled", "Resubmission Required"].includes(r.status))
    return r.status;
  if (r.deadline < isoToday) return "Overdue";
  return r.status;
};

export function ElectricityWorkspace({
  defaultProperty = "all",
  properties = defaultProperties,
}: ElectricityProps) {
  const [requests, setRequests] = useState(seedRequests);
  const [notifications, setNotifications] = useState<Notification[]>([
    { id: "n1", time: "Today", text: "Meter reading submitted for METER-207." },
    { id: "n2", time: "Yesterday", text: "METER-302 requires resubmission." },
  ]);
  const [query, setQuery] = useState("");
  const [propertyFilter, setPropertyFilter] = useState(
    defaultProperty === "all"
      ? ""
      : (properties[Number(defaultProperty)] ?? defaultProperty),
  );
  const [monthFilter, setMonthFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [roomFilter, setRoomFilter] = useState("");
  const [modal, setModal] = useState<
    "request" | "submission" | "details" | "reject" | "correct" | null
  >(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [submitPhoto, setSubmitPhoto] = useState<{
    name: string;
    preview: string;
  }>();
  const [aiDemo, setAiDemo] = useState<number>();
  const submissionLocks = useRef(new Set<string>());
  const titleId = useId();
  const selected = requests.find((r) => r.id === selectedId);
  const editing = requests.find((r) => r.id === editingId);

  const close = () => {
    setModal(null);
    setSelectedId(null);
    setEditingId(null);
    setError("");
    setSubmitPhoto(undefined);
    setAiDemo(undefined);
  };
  const openRequest = (id?: string) => {
    setEditingId(id ?? null);
    setSelectedId(id ?? null);
    setError("");
    setModal("request");
  };
  const openModal = (next: NonNullable<typeof modal>, id: string) => {
    setSelectedId(id);
    setError("");
    setModal(next);
  };
  const previousReadingFor = (property: string, meter: string) =>
    requests
      .filter(
        (r) =>
          r.property === property &&
          r.meter === meter &&
          r.status === "Verified" &&
          r.verifiedReading !== undefined,
      )
      .sort((a, b) => b.billingMonth.localeCompare(a.billingMonth))[0]
      ?.verifiedReading ?? 12450;

  const saveRequests = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const property = String(data.get("property"));
    const scope = String(data.get("scope"));
    const billingMonth = String(data.get("billingMonth"));
    const deadline = String(data.get("deadline"));
    const instructions = String(data.get("instructions") ?? "");
    if (!billingMonth || !deadline) {
      setError("Billing month and deadline are required.");
      return;
    }
    const pairs = roomMeters[property] ?? [];
    let targets =
      scope === "Entire Property"
        ? pairs
        : scope === "One Room"
          ? pairs.filter((p) => p.room === String(data.get("room")))
          : pairs.filter((p) =>
              (data.getAll("rooms") as string[]).includes(p.room),
            );
    targets = targets.filter((p) => occupantsByRoom[p.room]?.length);
    if (!targets.length) {
      setError("Select at least one room with an eligible occupant.");
      return;
    }
    if (editing && scope !== "One Room") {
      setError("Edit only a one-room request scope in this prototype.");
      return;
    }
    const existing = targets.filter((p) =>
      requests.some(
        (r) =>
          r.id !== editing?.id &&
          r.property === property &&
          r.meter === p.meter &&
          r.billingMonth === billingMonth &&
          r.status !== "Cancelled",
      ),
    );
    if (existing.length) {
      setError(
        `Active request already exists for ${existing.map((p) => p.room).join(", ")}.`,
      );
      return;
    }
    if (editing) {
      const target = targets[0];
      setRequests((items) =>
        items.map((r) =>
          r.id === editing.id
            ? {
                ...r,
                property,
                room: target.room,
                meter: target.meter,
                billingMonth,
                deadline,
                instructions,
              }
            : r,
        ),
      );
      setNotifications((items) => [
        {
          id: crypto.randomUUID(),
          time: "Now",
          text: `Reading request ${editing.id} updated.`,
        },
        ...items,
      ]);
      close();
      return;
    }
    let number = requests.reduce(
      (max, r) => Math.max(max, Number(r.id.match(/(\d+)$/)?.[1] ?? 0)),
      1000,
    );
    const created = targets.map((p) => {
      const id = `RR-${++number}`;
      return {
        id,
        property,
        room: p.room,
        meter: p.meter,
        billingMonth,
        previousReading: previousReadingFor(property, p.meter),
        deadline,
        instructions,
        status: "Requested" as ReadingRequest["status"],
        eligibleOccupants: occupantsByRoom[p.room] ?? [],
        tariff: property === "The Urban Nest" ? 11.5 : 8,
        submissions: [],
        corrections: [],
        allocations: [],
      };
    });
    setRequests((items) => [...created, ...items]);
    setNotifications((items) => [
      {
        id: crypto.randomUUID(),
        time: "Now",
        text: `${created.length} shared room reading request(s) created.`,
      },
      ...items,
    ]);
    close();
  };

  const cancelRequest = (id: string) =>
    setRequests((items) =>
      items.map((r) => (r.id === id ? { ...r, status: "Cancelled" } : r)),
    );

  const handlePhoto = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () =>
      setSubmitPhoto({ name: file.name, preview: String(reader.result) });
    reader.readAsDataURL(file);
  };

  const submitReading = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected) return;
    const occupant = String(new FormData(event.currentTarget).get("occupant"));
    const manual = Number(
      new FormData(event.currentTarget).get("manualReading"),
    );
    if (!occupant || !submitPhoto || !Number.isFinite(manual)) {
      setError(
        "Choose an eligible occupant, upload a photo and enter the reading.",
      );
      return;
    }
    if (!selected.eligibleOccupants.includes(occupant)) {
      setError("The selected occupant is not eligible for this room request.");
      return;
    }
    if (
      submissionLocks.current.has(selected.id) ||
      ["Submitted", "Awaiting Verification", "Verified"].includes(
        selected.status,
      )
    ) {
      setError("This room request already has an active submission.");
      return;
    }
    submissionLocks.current.add(selected.id);
    const submission: Submission = {
      occupant,
      date: isoToday,
      reading: manual,
      photoName: submitPhoto.name,
      photoPreview: submitPhoto.preview,
      aiSuggested: aiDemo,
      status: "Submitted",
    };
    setRequests((items) =>
      items.map((r) =>
        r.id === selected.id
          ? {
              ...r,
              status: "Awaiting Verification",
              submittedBy: occupant,
              submittedAt: isoToday,
              submittedReading: manual,
              originalSubmittedReading: manual,
              aiSuggestedReading: aiDemo,
              photoName: submitPhoto.name,
              photoPreview: submitPhoto.preview,
              submissions: [...r.submissions, submission],
            }
          : r,
      ),
    );
    setNotifications((items) => [
      {
        id: crypto.randomUUID(),
        time: "Now",
        text: `${occupant} submitted METER-${selected.meter.slice(-3)} for Room ${selected.room}.`,
      },
      ...items,
    ]);
    close();
  };

  const suspicious = (r: ReadingRequest) =>
    r.submittedReading !== undefined &&
    (r.submittedReading < r.previousReading ||
      r.submittedReading - r.previousReading >
        Math.max(500, r.previousReading * 0.1));

  const verifyRequest = (
    id: string,
    currentReading: number,
    photoPreview: string,
    eligibleCount: number,
  ) => {
    const r = requests.find((item) => item.id === id);
    if (!r) return;

    const updatedRequest = {
      ...r,
      submittedReading: currentReading,
    };

    if (suspicious(updatedRequest)) {
      setError(
        "Suspicious reading requires correction or review before verification.",
      );
      return;
    }

    const units = currentReading - r.previousReading;
    const charge = units * r.tariff;

    setRequests((items) =>
      items.map((item) =>
        item.id === id
          ? {
              ...item,
              status: "Verified",
              submittedReading: currentReading,
              verifiedReading: currentReading,
              photoPreview,
              divisionCount: eligibleCount,
              allocations: item.eligibleOccupants.map((occupant) => ({
                occupant,
                room: item.room,
                period: monthText(item.billingMonth),
                basis: "Equal share among eligible occupants",
                amount: eligibleCount > 0 ? charge / eligibleCount : 0,
                status: "Allocated" as AllocationStatus,
              })),
              submissions: item.submissions.map((submission) =>
                submission.status === "Submitted"
                  ? { ...submission, status: "Verified" as const }
                  : submission,
              ),
            }
          : item,
      ),
    );

    submissionLocks.current.delete(id);

    close();
  };

  const rejectRequest = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected) return;
    const reason = String(
      new FormData(event.currentTarget).get("reason") ?? "",
    ).trim();
    if (!reason) {
      setError("Rejection reason is required.");
      return;
    }
    setRequests((items) =>
      items.map((r) =>
        r.id === selected.id
          ? {
              ...r,
              status: "Resubmission Required",
              rejectionReason: reason,
              submissions: r.submissions.map((s) =>
                s.status === "Submitted" ? { ...s, status: "Rejected" } : s,
              ),
            }
          : r,
      ),
    );
    submissionLocks.current.delete(selected.id);
    setNotifications((items) => [
      {
        id: crypto.randomUUID(),
        time: "Now",
        text: `Room ${selected.room} reading ${selected.id} rejected; resubmission unlocked.`,
      },
      ...items,
    ]);
    close();
  };

  const reopenRequest = (id: string) => {
    const reopenedDeadline = new Date();
    reopenedDeadline.setDate(reopenedDeadline.getDate() + 7);

    setRequests((items) =>
      items.map((r) =>
        r.id === id
          ? {
              ...r,
              status: "Requested",
              deadline: reopenedDeadline.toISOString().slice(0, 10),
            }
          : r,
      ),
    );

    submissionLocks.current.delete(id);
  };

  const correctRequest = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected) return;
    const data = new FormData(event.currentTarget);
    const corrected = Number(data.get("corrected"));
    const reason = String(data.get("reason") ?? "").trim();
    if (!Number.isFinite(corrected) || !reason) {
      setError("Corrected reading and reason are required.");
      return;
    }
    if (
      corrected < selected.previousReading ||
      corrected - selected.previousReading >
        Math.max(500, selected.previousReading * 0.1)
    ) {
      setError("Corrected reading remains suspicious.");
      return;
    }
    setRequests((items) =>
      items.map((r) =>
        r.id === selected.id
          ? {
              ...r,
              submittedReading: corrected,
              verifiedReading: corrected,
              corrections: [
                ...r.corrections,
                {
                  date: isoToday,
                  author: "Arjun Mehta",
                  original:
                    r.originalSubmittedReading ?? r.submittedReading ?? 0,
                  corrected,
                  reason,
                },
              ],
            }
          : r,
      ),
    );
    close();
  };

  const filtered = requests.filter((r) => {
    const q = query.trim().toLowerCase();
    return (
      (!q ||
        r.id.toLowerCase().includes(q) ||
        r.meter.toLowerCase().includes(q) ||
        r.room.toLowerCase().includes(q) ||
        r.submittedBy?.toLowerCase().includes(q)) &&
      (!propertyFilter || r.property === propertyFilter) &&
      (!monthFilter || r.billingMonth === monthFilter) &&
      (!statusFilter || effectiveStatus(r) === statusFilter) &&
      (!roomFilter || r.room === roomFilter)
    );
  });
  const verified = requests.filter((r) => r.status === "Verified");
  const units = verified.reduce(
    (sum, r) =>
      sum +
      (r.verifiedReading !== undefined
        ? r.verifiedReading - r.previousReading
        : 0),
    0,
  );
  const charges = verified.reduce(
    (sum, r) =>
      sum +
      (r.verifiedReading !== undefined
        ? (r.verifiedReading - r.previousReading) * r.tariff
        : 0),
    0,
  );
  const awaiting = requests.filter(
    (r) => r.status === "Awaiting Verification",
  ).length;
  const overdue = requests.filter(
    (r) => effectiveStatus(r) === "Overdue",
  ).length;

  return (
    <div className="space-y-[18px]">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[28px] leading-tight font-bold tracking-[-0.045em] sm:text-[32px]">
            Electricity
          </h1>
          <p className="mt-1 text-sm text-muted">
            Shared room meter requests, submissions and verification.
          </p>
        </div>
        <button className={primary} onClick={() => openRequest()}>
          Create Reading Request
        </button>
      </header>

      <section
        aria-label="Electricity summaries"
        className="grid grid-cols-2 gap-2.5 xl:grid-cols-4"
      >
        {[
          ["Total Reading Requests", requests.length, "violet"],
          [
            "Submitted Readings",
            requests.filter(
              (r) =>
                r.status === "Submitted" ||
                r.status === "Awaiting Verification",
            ).length,
            "blue",
          ],
          ["Awaiting Verification", awaiting, "amber"],
          ["Overdue Requests", overdue, "red"],
        ].map(([label, value, tone]) => (
          <div key={String(label)} className={`${card} p-4`}>
            <div className="flex items-start justify-between gap-2">
              <span className="text-sm font-semibold text-muted">{label}</span>
              <span
                className={`size-2.5 rounded-full ${tone === "red" ? "bg-[#c94b56]" : tone === "amber" ? "bg-[#d89b38]" : tone === "blue" ? "bg-[#5b82cc]" : "bg-[#6252df]"}`}
              />
            </div>
            <div className="mt-1 text-[27px] leading-tight font-bold tabular-nums">
              {value}
            </div>
          </div>
        ))}
      </section>
      <section className="grid gap-3 sm:grid-cols-3">
        {[
          ["Total Units Consumed", units.toLocaleString("en-IN")],
          ["Total Electricity Charges", money(charges)],
          [
            "Pending Allocations",
            requests
              .filter((r) =>
                r.allocations.some((a) => a.status !== "Allocated"),
              )
              .length.toString(),
          ],
        ].map(([label, value]) => (
          <div key={label} className={`${card} p-4`}>
            <span className="text-sm font-semibold text-muted">{label}</span>
            <div className="mt-1 text-xl font-bold">{value}</div>
          </div>
        ))}
      </section>

      <section className={card}>
        <header className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5">
          <div>
            <h2 className="text-[17px] font-bold">
              Shared room reading requests
            </h2>
            <p className="text-sm text-muted">
              One active submission is allowed per room request.
            </p>
          </div>
          <button
            className={textLink}
            onClick={() => {
              setQuery("");
              setPropertyFilter(
                defaultProperty === "all"
                  ? ""
                  : (properties[Number(defaultProperty)] ?? defaultProperty),
              );
              setMonthFilter("");
              setStatusFilter("");
              setRoomFilter("");
            }}
          >
            Clear Filters
          </button>
        </header>
        <div className="grid grid-cols-1 gap-3 px-4 pb-4 sm:grid-cols-2 lg:grid-cols-5 sm:px-5">
          <Field label="Search">
            <input
              type="search"
              className={field}
              placeholder="Request, meter, room or occupant"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </Field>
          <Field label="Property">
            <select
              className={field}
              value={propertyFilter}
              onChange={(e) => setPropertyFilter(e.target.value)}
            >
              <option value="">All properties</option>
              {properties.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </Field>
          <Field label="Billing month">
            <input
              type="month"
              className={field}
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
            />
          </Field>
          <Field label="Status">
            <select
              className={field}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All statuses</option>
              {(
                [
                  "Requested",
                  "Submitted",
                  "Awaiting Verification",
                  "Verified",
                  "Resubmission Required",
                  "Overdue",
                  "Cancelled",
                ] as RequestStatus[]
              ).map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </Field>
          <Field label="Room">
            <input
              className={field}
              value={roomFilter}
              onChange={(e) => setRoomFilter(e.target.value)}
              placeholder="Room number"
            />
          </Field>
        </div>
        <div
          role="region"
          aria-label="Room reading requests"
          tabIndex={0}
          className="max-w-full overflow-x-auto"
        >
          <div className="grid grid-cols-2 gap-3 px-4 pb-5 sm:px-5 lg:grid-cols-5">
            {filtered.map((r) => {
              const status = effectiveStatus(r);

              return (
                <button
                  type="button"
                  key={r.id}
                  onClick={() => openModal("details", r.id)}
                  className="rounded-xl border border-line bg-white p-3 text-left shadow-sm transition hover:border-[#6252df] hover:shadow-md"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex size-16 items-center justify-center overflow-hidden rounded-lg bg-canvas">
                      {r.photoPreview ? (
                        <img
                          src={r.photoPreview}
                          alt={`Meter for room ${r.room}`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="text-2xl">⚡</span>
                      )}
                    </div>

                    <Badge tone={statusTone[status]}>{status}</Badge>
                  </div>

                  <div className="mt-3 space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <span>🏠</span>
                      <span>
                        <span className="text-muted">Room No</span>
                        <strong className="block">{r.room}</strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span>⚡</span>
                      <span>
                        <span className="text-muted">Units</span>
                        <strong className="block">
                          {r.verifiedReading !== undefined
                            ? r.verifiedReading - r.previousReading
                            : r.submittedReading !== undefined
                              ? r.submittedReading - r.previousReading
                              : "—"}
                        </strong>
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-sm">
                    <div>
                      <span className="block text-muted">Submitted by</span>
                      <strong>{r.submittedBy ?? "—"}</strong>
                    </div>

                    <span>{monthText(r.billingMonth)}</span>
                  </div>
                </button>
              );
            })}
          </div>
          {!filtered.length && (
            <p className="px-4 py-8 text-center text-sm text-muted">
              No requests match the selected filters.
            </p>
          )}
        </div>
        <p className="border-t border-line px-4 py-3 text-sm text-muted sm:px-5">
          {filtered.length} requests
        </p>
      </section>

      <section className={`${card} p-4 sm:p-5`}>
        <h2 className="text-[17px] font-bold">
          Occupant electricity allocations
        </h2>
        <p className="mt-1 text-sm text-muted">
          Actual period allocations use occupancy history and remain pending or
          estimated when readings are incomplete.
        </p>
        <div className="mt-3 max-w-full overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead className="border-y border-line bg-canvas text-muted">
              <tr>
                {[
                  "Occupant",
                  "Room",
                  "Occupancy period",
                  "Allocation basis",
                  "Electricity amount",
                  "Status",
                ].map((h) => (
                  <th key={h} className="px-3 py-3">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {requests.flatMap((r) =>
                r.allocations.map((a, i) => (
                  <tr key={`${r.id}-${i}`} className="border-b border-line">
                    <td className="px-3 py-2.5 font-medium">{a.occupant}</td>
                    <td>{a.room}</td>
                    <td>{a.period}</td>
                    <td>{a.basis}</td>
                    <td>{money(a.amount)}</td>
                    <td>
                      <Badge tone={allocationTone[a.status]}>{a.status}</Badge>
                    </td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>
      </section>

      {modal && (
        <ElectricityModal
          title={
            modal === "request"
              ? editing
                ? "Edit Reading Request"
                : "Create Reading Request"
              : modal === "submission"
                ? "Submit Shared Room Reading"
                : modal === "reject"
                  ? "Reject and Require Resubmission"
                  : modal === "correct"
                    ? "Correct Submitted Reading"
                    : "Reading Request Details"
          }
          titleId={titleId}
          close={close}
        >
          {modal === "request" && (
            <RequestForm
              properties={properties}
              request={editing}
              save={saveRequests}
              error={error}
            />
          )}
          {modal === "submission" && selected && (
            <form onSubmit={submitReading} className="space-y-4">
              {["Submitted", "Awaiting Verification", "Verified"].includes(
                selected.status,
              ) ? (
                <div className="rounded-lg bg-[#fff1dc] p-3 text-sm">
                  Meter reading already submitted by{" "}
                  <strong>{selected.submittedBy}</strong>. You don't need to
                  upload again.
                  {selected.submittedAt &&
                    ` Submission date: ${dateText(selected.submittedAt)}.`}
                </div>
              ) : (
                <>
                  <div className="rounded-lg bg-canvas p-3 text-sm">
                    <strong>
                      {selected.property} · Room {selected.room} ·{" "}
                      {selected.meter}
                    </strong>
                    <div className="mt-1 text-muted">
                      Eligible occupants:{" "}
                      {selected.eligibleOccupants.join(", ")}
                    </div>
                    <div>
                      Previous verified reading: {selected.previousReading}
                    </div>
                  </div>
                  <Field label="Submitting occupant">
                    <select name="occupant" className={field}>
                      {selected.eligibleOccupants.map((o) => (
                        <option key={o}>{o}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Meter photo">
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className={`${field} py-2`}
                      onChange={(e) => handlePhoto(e.target.files?.[0])}
                    />
                  </Field>
                  {submitPhoto?.preview && (
                    <img
                      src={submitPhoto.preview}
                      alt="Meter preview"
                      className="max-h-72 w-full rounded-lg border border-line object-contain"
                    />
                  )}
                  <Field label="Manual meter reading">
                    <input
                      name="manualReading"
                      type="number"
                      min="0"
                      className={field}
                    />
                  </Field>
                </>
              )}
              {error && (
                <p
                  role="alert"
                  className="text-sm font-semibold text-[#a32133]"
                >
                  {error}
                </p>
              )}
              {!["Submitted", "Awaiting Verification", "Verified"].includes(
                selected.status,
              ) && (
                <div className="flex gap-2">
                  <button className={primary}>Submit for room</button>
                  <button type="button" className={control} onClick={close}>
                    Cancel
                  </button>
                </div>
              )}
            </form>
          )}
          {modal === "reject" && (
            <form onSubmit={rejectRequest} className="space-y-3">
              <Field label="Rejection reason">
                <textarea
                  name="reason"
                  className={`${field} min-h-24 py-2.5`}
                  required
                />
              </Field>
              {error && (
                <p
                  role="alert"
                  className="text-sm font-semibold text-[#a32133]"
                >
                  {error}
                </p>
              )}
              <div className="flex gap-2">
                <button className={primary}>
                  Reject and unlock resubmission
                </button>
                <button type="button" className={control} onClick={close}>
                  Cancel
                </button>
              </div>
            </form>
          )}
          {modal === "correct" && selected && (
            <form onSubmit={correctRequest} className="space-y-3">
              <p className="text-sm text-muted">
                Original submitted:{" "}
                <strong>{selected.originalSubmittedReading ?? "—"}</strong>
              </p>
              <Field label="Corrected reading">
                <input
                  name="corrected"
                  type="number"
                  min="0"
                  className={field}
                  required
                />
              </Field>
              <Field label="Correction reason">
                <textarea
                  name="reason"
                  className={`${field} min-h-24 py-2.5`}
                  required
                />
              </Field>
              {error && (
                <p
                  role="alert"
                  className="text-sm font-semibold text-[#a32133]"
                >
                  {error}
                </p>
              )}
              <div className="flex gap-2">
                <button className={primary}>Save correction</button>
                <button type="button" className={control} onClick={close}>
                  Cancel
                </button>
              </div>
            </form>
          )}
          {modal === "details" && selected && (
            <RequestDetails
              request={selected}
              verify={(currentReading, photoPreview, eligibleCount) =>
                verifyRequest(
                  selected.id,
                  currentReading,
                  photoPreview,
                  eligibleCount,
                )
              }
              reopen={() => reopenRequest(selected.id)}
              reject={() => openModal("reject", selected.id)}
              correct={() => openModal("correct", selected.id)}
              error={error}
            />
          )}
        </ElectricityModal>
      )}
    </div>
  );
}

function RequestForm({
  properties,
  request,
  save,
  error,
}: {
  properties: string[];
  request?: ReadingRequest;
  save: (e: FormEvent<HTMLFormElement>) => void;
  error: string;
}) {
  const [property, setProperty] = useState(request?.property ?? properties[0]);
  const [scope, setScope] = useState("One Room");
  const [room, setRoom] = useState(roomMeters[property]?.[0]?.room ?? "");
  const pairs = roomMeters[property] ?? [];
  return (
    <form onSubmit={save} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Property">
          <select
            name="property"
            className={field}
            value={property}
            onChange={(e) => {
              setProperty(e.target.value);
              setRoom(roomMeters[e.target.value]?.[0]?.room ?? "");
            }}
          >
            {properties.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </Field>
        <Field label="Request scope">
          <select
            name="scope"
            className={field}
            value={scope}
            onChange={(e) => setScope(e.target.value)}
          >
            <option>One Room</option>
            <option>Multiple Rooms</option>
            <option>Entire Property</option>
          </select>
        </Field>
        {scope === "One Room" && (
          <Field label="Room">
            <select
              name="room"
              className={field}
              value={room}
              onChange={(e) => setRoom(e.target.value)}
            >
              {pairs.map((p) => (
                <option key={p.room} value={p.room}>
                  {p.room}
                </option>
              ))}
            </select>
          </Field>
        )}
        {scope === "Multiple Rooms" && (
          <fieldset className="sm:col-span-2">
            <legend className="mb-2 text-sm font-semibold">Rooms</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {pairs.map((p) => (
                <label
                  key={p.room}
                  className="flex min-h-11 items-center gap-2 rounded-lg border border-line px-3"
                >
                  <input type="checkbox" name="rooms" value={p.room} />
                  {p.room}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <Field label="Meter">
          {scope === "One Room" ? (
            <select
              name="meter"
              className={field}
              value={pairs.find((p) => p.room === room)?.meter ?? ""}
            >
              <option>{pairs.find((p) => p.room === room)?.meter ?? ""}</option>
            </select>
          ) : (
            <input
              className={`${field} bg-canvas`}
              value="Room-specific mapped meters"
              readOnly
            />
          )}
        </Field>
        <Field label="Billing month / reading period">
          <input
            name="billingMonth"
            type="month"
            className={field}
            defaultValue={request?.billingMonth}
            required
          />
        </Field>
        <Field label="Previous verified reading">
          <input
            className={`${field} bg-canvas`}
            value="Automatic from last verified reading"
            readOnly
          />
        </Field>
        <Field label="Submission deadline">
          <input
            name="deadline"
            type="date"
            className={field}
            defaultValue={request?.deadline}
            required
          />
        </Field>
      </div>
      <Field label="Instructions (optional)">
        <textarea
          name="instructions"
          className={`${field} min-h-24 py-2.5`}
          defaultValue={request?.instructions}
        />
      </Field>
      {error && (
        <p role="alert" className="text-sm font-semibold text-[#a32133]">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button className={primary}>
          {request ? "Save request" : "Create room request(s)"}
        </button>
      </div>
    </form>
  );
}

function RequestDetails({
  request,
  verify,
  reopen,
  reject,
  correct,
  error,
}: {
  request: ReadingRequest;
  verify: (
    currentReading: number,
    photoPreview: string,
    eligibleCount: number,
  ) => void;
  reopen: () => void;
  reject: () => void;
  correct: () => void;
  error: string;
}) {
  const [currentReading, setCurrentReading] = useState(
    request.submittedReading ?? request.verifiedReading ?? 0,
  );
  const [eligibleCount, setEligibleCount] = useState(
    request.divisionCount ?? request.eligibleOccupants.length,
  );
  const [meterPhoto, setMeterPhoto] = useState(request.photoPreview ?? "");
  const units = Math.max(0, currentReading - request.previousReading);
  const isVerified = request.status === "Verified";

  const canReplaceMeterPhoto = !isVerified;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold">
            {request.id} · Room {request.room}
          </h3>
          <p className="text-sm text-muted">
            {request.property} · {request.meter} ·{" "}
            {monthText(request.billingMonth)}
          </p>
        </div>
        <Badge tone={statusTone[effectiveStatus(request)]}>
          {effectiveStatus(request)}
        </Badge>
      </div>
      <div className="space-y-3">
        {meterPhoto ? (
          <img
            src={meterPhoto}
            alt="Uploaded meter"
            className="max-h-72 w-full rounded-lg border border-line object-contain"
          />
        ) : request.photoName ? (
          <div className="rounded-lg bg-canvas p-3 text-sm">
            Uploaded image: <strong>{request.photoName}</strong>
          </div>
        ) : (
          <div className="rounded-lg bg-canvas p-6 text-center text-sm text-muted">
            No meter photo uploaded.
          </div>
        )}

        {canReplaceMeterPhoto && (
          <label className="block space-y-1.5 text-sm">
            <span className="block font-semibold">
              {meterPhoto ? "Replace meter photo" : "Upload meter photo"}
            </span>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className={`${field} py-2`}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) {
                  setMeterPhoto(URL.createObjectURL(file));
                }
              }}
            />
          </label>
        )}

        {isVerified && (
          <p className="text-xs text-muted">
            Meter photo is read-only for this status.
          </p>
        )}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Room Number">
          <input
            className={`${field} bg-canvas`}
            value={request.room}
            readOnly
          />
        </Field>

        <Field label="Previous Record Units">
          <input
            type="number"
            className={`${field} bg-canvas`}
            value={request.previousReading}
            readOnly
          />
        </Field>

        <Field label="Current Record Units">
          <input
            type="number"
            min="0"
            className={field}
            value={currentReading}
            onChange={(event) => setCurrentReading(Number(event.target.value))}
          />
        </Field>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Total Units">
          <input
            type="number"
            className={`${field} bg-canvas`}
            value={units}
            readOnly
          />
        </Field>

        <Field label="Divide Among Eligible Occupants">
          <select
            className={field}
            value={eligibleCount}
            onChange={(event) => setEligibleCount(Number(event.target.value))}
          >
            {Array.from(
              { length: Math.max(request.eligibleOccupants.length, 1) },
              (_, index) => index + 1,
            ).map((count) => (
              <option key={count} value={count}>
                {count}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Units Per Eligible Occupant">
          <input
            className={`${field} bg-canvas`}
            value={eligibleCount > 0 ? (units / eligibleCount).toFixed(2) : "0"}
            readOnly
          />
        </Field>
      </div>
      <dl className="grid grid-cols-2 gap-3 rounded-lg bg-canvas p-4 text-sm sm:grid-cols-4">
        {[
          ["Eligible occupants", String(request.eligibleOccupants.length)],
          ["Submitted by", request.submittedBy ?? "—"],
          ["Submission date", dateText(request.submittedAt)],
          ["Previous", String(request.previousReading)],
          [
            "Original submitted",
            String(request.originalSubmittedReading ?? "—"),
          ],
          ["Submitted / manual", String(request.submittedReading ?? "—")],
          ["AI demo", String(request.aiSuggestedReading ?? "—")],
          ["Verified final", String(request.verifiedReading ?? "—")],
          ["Units", units === undefined ? "—" : String(units)],
          ["Charge", units === undefined ? "—" : money(units * request.tariff)],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-muted">{label}</dt>
            <dd className="mt-1 font-semibold [overflow-wrap:anywhere]">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      {request.rejectionReason && (
        <p className="rounded-lg bg-[#ffe8e9] p-3 text-sm text-[#a32133]">
          Rejected: {request.rejectionReason}
        </p>
      )}
      <section className={`${card} p-4`}>
        <h4 className="font-bold">Submission history</h4>
        {request.submissions.length ? (
          <ol className="mt-3 space-y-2 text-sm">
            {request.submissions.map((s, i) => (
              <li key={i}>
                <strong>{s.occupant}</strong> · {dateText(s.date)} · Reading{" "}
                {s.reading} · {s.photoName} · {s.status}
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-2 text-sm text-muted">No submissions yet.</p>
        )}
      </section>
      <section className={`${card} p-4`}>
        <h4 className="font-bold">Correction history</h4>
        {request.corrections.length ? (
          <ol className="mt-3 space-y-2 text-sm">
            {request.corrections.map((c, i) => (
              <li key={i}>
                <strong>
                  {c.original} → {c.corrected}
                </strong>
                <div>{c.reason}</div>
                <div className="text-muted">
                  {c.author} · {dateText(c.date)}
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-2 text-sm text-muted">No corrections recorded.</p>
        )}
      </section>
      {units !== undefined &&
        (units < 0 || units > Math.max(500, request.previousReading * 0.1)) && (
          <p className="rounded-lg bg-[#ffe8e9] p-3 text-sm font-semibold text-[#a32133]">
            Suspicious reading requires review.
          </p>
        )}
      {error && (
        <p role="alert" className="text-sm font-semibold text-[#a32133]">
          {error}
        </p>
      )}
      {request.status === "Awaiting Verification" && (
        <div className="flex flex-wrap gap-2">
          <button
            className={primary}
            onClick={() => verify(currentReading, meterPhoto, eligibleCount)}
          >
            Verify reading
          </button>
          <button className={control} onClick={correct}>
            Correct reading
          </button>
          <button className={control} onClick={reject}>
            Reject / resubmission
          </button>
        </div>
      )}
      {request.status === "Verified" && (
        <div className="flex flex-wrap gap-2">
          <button type="button" className={control} onClick={reopen}>
            Reopen
          </button>
        </div>
      )}
    </div>
  );
}

function ElectricityModal({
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
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[90dvh] w-full max-w-4xl overflow-auto rounded-[14px] border border-line bg-white p-5 shadow-2xl sm:p-6"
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
