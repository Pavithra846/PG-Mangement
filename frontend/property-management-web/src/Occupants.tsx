import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Badge, card, control, primary, textLink, type Tone } from "./ui";

type OccupantStatus = "Active" | "Pending Checkout" | "Checked Out";

type Occupant = {
  id: string;
  name: string;
  phone: string;
  email: string;
  property: string;
  room: string;
  bed: string;
  joiningDate: string;
  rent: number;
  emergencyContact: string;
  address: string;
  status: OccupantStatus;
  checkoutDate?: string;
  settlement?: string;
};

type OccupantsProps = {
  defaultProperty?: string;
  properties?: string[];
};

const defaultProperties = [
  "Maple Residency",
  "The Urban Nest",
  "Palm Grove PG",
];

const seedOccupants: Occupant[] = [
  {
    id: "OCC-1001",
    name: "Priya Patel",
    phone: "+91 98765 48210",
    email: "priya.patel@example.com",
    property: "Maple Residency",
    room: "204",
    bed: "B",
    joiningDate: "2025-08-12",
    rent: 6500,
    emergencyContact: "+91 98765 11110",
    address: "Pune, Maharashtra",
    status: "Active",
  },
  {
    id: "OCC-1002",
    name: "Aarav Sharma",
    phone: "+91 98204 61538",
    email: "aarav.sharma@example.com",
    property: "The Urban Nest",
    room: "307",
    bed: "A",
    joiningDate: "2025-10-01",
    rent: 7200,
    emergencyContact: "+91 98204 11111",
    address: "Jaipur, Rajasthan",
    status: "Active",
  },
  {
    id: "OCC-1003",
    name: "Neha Rao",
    phone: "+91 99604 75128",
    email: "",
    property: "Palm Grove PG",
    room: "102",
    bed: "C",
    joiningDate: "2025-11-18",
    rent: 6800,
    emergencyContact: "",
    address: "Mysuru, Karnataka",
    status: "Pending Checkout",
    checkoutDate: "2026-02-28",
    settlement: "Pending",
  },
  {
    id: "OCC-1004",
    name: "Rohan Reddy",
    phone: "+91 98191 62407",
    email: "rohan.reddy@example.com",
    property: "Maple Residency",
    room: "112",
    bed: "A",
    joiningDate: "2025-05-20",
    rent: 6500,
    emergencyContact: "+91 98191 22222",
    address: "Hyderabad, Telangana",
    status: "Checked Out",
    checkoutDate: "2026-01-31",
    settlement: "Settled",
  },
];

const statusTone: Record<OccupantStatus, Tone> = {
  Active: "teal",
  "Pending Checkout": "amber",
  "Checked Out": "neutral",
};

const money = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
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

export function OccupantsWorkspace({
  defaultProperty = "all",
  properties = defaultProperties,
}: OccupantsProps) {
  const [occupants, setOccupants] = useState(seedOccupants);
  const [query, setQuery] = useState("");
  const [propertyFilter, setPropertyFilter] = useState(
    defaultProperty === "all"
      ? ""
      : properties[Number(defaultProperty)]
        ? properties[Number(defaultProperty)]
        : defaultProperty,
  );
  const [statusFilter, setStatusFilter] = useState("");
  const [mode, setMode] = useState<
    "add" | "edit" | "assign" | "checkout" | "details" | null
  >(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [actionsId, setActionsId] = useState<string | null>(null);
  const [actionsPosition, setActionsPosition] = useState({ top: 0, left: 0 });
  const [error, setError] = useState("");
  const titleId = useId();
  const selected = occupants.find((o) => o.id === selectedId);

  useEffect(() => {
    if (!actionsId) return;
    const close = () => setActionsId(null);
    window.addEventListener("click", close);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("click", close);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [actionsId]);

  const toggleActions = (id: string, button: HTMLButtonElement) => {
    if (actionsId === id) {
      setActionsId(null);
      return;
    }
    const rect = button.getBoundingClientRect();
    const menuWidth = 176;
    const menuHeight = 176;
    const left = Math.max(
      8,
      Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8),
    );
    const top =
      rect.bottom + menuHeight + 8 <= window.innerHeight
        ? rect.bottom + 4
        : Math.max(8, rect.top - menuHeight - 4);
    setActionsPosition({ top, left });
    setActionsId(id);
  };

  const open = (next: NonNullable<typeof mode>, id?: string) => {
    setError("");
    setSelectedId(id ?? null);
    setActionsId(null);
    setMode(next);
  };

  const close = () => {
    setMode(null);
    setSelectedId(null);
    setError("");
  };

  const matches = occupants.filter((o) => {
    const q = query.trim().toLowerCase();
    const searchMatch =
      !q ||
      o.name.toLowerCase().includes(q) ||
      o.phone.toLowerCase().includes(q) ||
      o.id.toLowerCase().includes(q);
    return (
      searchMatch &&
      (!propertyFilter || o.property === propertyFilter) &&
      (!statusFilter || o.status === statusFilter)
    );
  });

  const saveOccupant = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const room = String(data.get("room") ?? "").trim();
    const bed = String(data.get("bed") ?? "").trim();
    const joiningDate = String(data.get("joiningDate") ?? "");
    const rent = Number(data.get("rent"));
    if (
      !name ||
      !phone ||
      !room ||
      !bed ||
      !joiningDate ||
      !Number.isFinite(rent) ||
      rent <= 0
    ) {
      setError("Complete all required fields and enter a valid monthly rent.");
      return;
    }
    if (!/^\+?[0-9()\s-]{8,18}$/.test(phone)) {
      setError("Enter a valid phone number.");
      return;
    }
    const values = {
      name,
      phone,
      email: String(data.get("email") ?? "").trim(),
      property: String(data.get("property") ?? properties[0]),
      room,
      bed,
      joiningDate,
      rent,
      emergencyContact: String(data.get("emergencyContact") ?? "").trim(),
      address: String(data.get("address") ?? "").trim(),
    };
    if (mode === "edit" && selectedId) {
      setOccupants((items) =>
        items.map((o) => (o.id === selectedId ? { ...o, ...values } : o)),
      );
    } else {
      const nextNumber =
        occupants.reduce(
          (max, o) => Math.max(max, Number(o.id.replace(/\D/g, "")) || 0),
          1000,
        ) + 1;
      setOccupants((items) => [
        ...items,
        { id: `OCC-${nextNumber}`, ...values, status: "Active" },
      ]);
    }
    close();
  };

  const saveAssignment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedId) return;
    const data = new FormData(event.currentTarget);
    const property = String(data.get("property") ?? "");
    const room = String(data.get("room") ?? "").trim();
    const bed = String(data.get("bed") ?? "").trim();
    if (!room || !bed) {
      setError("Enter a room and bed.");
      return;
    }
    setOccupants((items) =>
      items.map((o) =>
        o.id === selectedId ? { ...o, property, room, bed } : o,
      ),
    );
    close();
  };

  const setCheckout = (
    status: Extract<OccupantStatus, "Pending Checkout" | "Checked Out">,
  ) => {
    if (!selectedId) return;
    setOccupants((items) =>
      items.map((o) =>
        o.id === selectedId
          ? {
              ...o,
              status,
              checkoutDate:
                o.checkoutDate ?? new Date().toISOString().slice(0, 10),
              settlement:
                status === "Checked Out" ? "Pending settlement" : "Pending",
            }
          : o,
      ),
    );
    close();
  };

  const active = occupants.filter((o) => o.status === "Active").length;
  const availableBeds = 37;
  const pendingCheckouts = occupants.filter(
    (o) => o.status === "Pending Checkout",
  ).length;
  const metrics: [string, number, Tone][] = [
    ["Total Occupants", occupants.length, "violet"],
    ["Active Occupants", active, "teal"],
    ["Available Beds", availableBeds, "blue"],
    ["Pending Checkouts", pendingCheckouts, "amber"],
  ];

  return (
    <div className="space-y-[18px]">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[28px] leading-tight font-bold tracking-[-0.045em] sm:text-[32px]">
            Occupants
          </h1>
          <p className="mt-1 text-sm text-muted">
            Manage occupant information, room assignments and occupancy status.
          </p>
        </div>
        <button className={primary} onClick={() => open("add")}>
          + Add Occupant
        </button>
      </header>

      <section
        aria-label="Occupant statistics"
        className="grid grid-cols-2 gap-2.5 xl:grid-cols-4"
      >
        {metrics.map(([label, value, tone]) => (
          <div key={label} className={`${card} p-4`}>
            <div className="flex items-start justify-between gap-2">
              <span className="text-sm font-semibold text-muted">{label}</span>
              <span
                className={`size-2.5 rounded-full ${tone === "violet" ? "bg-[#6252df]" : tone === "teal" ? "bg-[#198a72]" : tone === "blue" ? "bg-[#5b82cc]" : "bg-[#d89b38]"}`}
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
            <h2 className="text-[17px] font-bold">Occupant directory</h2>
            <p className="text-sm text-muted">
              Search and manage property occupants.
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
              setStatusFilter("");
            }}
          >
            Clear filters
          </button>
        </header>
        <div className="grid grid-cols-1 gap-3 px-4 pb-4 sm:grid-cols-3 sm:px-5">
          <Field label="Search occupants">
            <input
              type="search"
              className={field}
              placeholder="Name, phone or occupant ID"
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
          <Field label="Occupancy status">
            <select
              className={field}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All statuses</option>
              {(["Active", "Pending Checkout", "Checked Out"] as const).map(
                (s) => (
                  <option key={s}>{s}</option>
                ),
              )}
            </select>
          </Field>
        </div>

        <div
          aria-label="Occupants table, scroll to see all columns"
          role="region"
          tabIndex={0}
          className="max-w-full overflow-x-auto"
        >
          <table className="w-full min-w-[1180px] border-collapse text-left text-sm">
            <thead className="border-y border-line bg-canvas text-muted">
              <tr>
                {[
                  "Occupant ID",
                  "Occupant Name",
                  "Phone Number",
                  "Property",
                  "Room / Bed",
                  "Joining Date",
                  "Monthly Rent",
                  "Status",
                  "Actions",
                ].map((h) => (
                  <th
                    scope="col"
                    key={h}
                    className="px-3 py-3 font-semibold whitespace-nowrap first:pl-5 last:sticky last:right-0 last:border-l last:border-line last:bg-canvas"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matches.map((o) => (
                <tr key={o.id} className="border-b border-line last:border-0">
                  <th scope="row" className="px-3 py-2.5 pl-5 font-semibold">
                    <button
                      className={textLink}
                      onClick={() => open("details", o.id)}
                    >
                      {o.id}
                    </button>
                  </th>
                  <td className="px-3 py-2.5 font-medium whitespace-nowrap">
                    {o.name}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">{o.phone}</td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    {o.property}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    {o.room} / {o.bed}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    {dateText(o.joiningDate)}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    {money(o.rent)}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge tone={statusTone[o.status]}>{o.status}</Badge>
                  </td>
                  <td className="sticky right-0 border-l border-line bg-white px-2 py-2.5">
                    <div
                      className="relative"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        className={control}
                        aria-expanded={actionsId === o.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleActions(o.id, e.currentTarget);
                        }}
                      >
                        Actions ▾
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!matches.length && (
            <p className="px-4 py-8 text-center text-sm text-muted">
              No matching occupants. Try clearing the search or changing the
              filters.
            </p>
          )}
        </div>
        <p
          className="border-t border-line px-4 py-3 text-sm text-muted sm:px-5"
          aria-live="polite"
        >
          {matches.length} {matches.length === 1 ? "occupant" : "occupants"}
        </p>
      </section>

      {actionsId &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="menu"
            className="fixed z-[100] w-44 rounded-lg border border-line bg-white p-1 shadow-xl"
            style={{ top: actionsPosition.top, left: actionsPosition.left }}
            onClick={(e) => e.stopPropagation()}
          >
            {(() => {
              const occupant = occupants.find((o) => o.id === actionsId);
              if (!occupant) return null;
              return (
                <>
                  <button
                    role="menuitem"
                    className="w-full rounded-md px-3 py-2 text-left text-sm hover:bg-canvas"
                    onClick={() => open("details", occupant.id)}
                  >
                    View Details
                  </button>
                  <button
                    role="menuitem"
                    className="w-full rounded-md px-3 py-2 text-left text-sm hover:bg-canvas"
                    onClick={() => open("edit", occupant.id)}
                  >
                    Edit
                  </button>
                  <button
                    role="menuitem"
                    className="w-full rounded-md px-3 py-2 text-left text-sm hover:bg-canvas"
                    onClick={() => open("assign", occupant.id)}
                  >
                    Room Assignment
                  </button>
                  {occupant.status !== "Checked Out" && (
                    <button
                      role="menuitem"
                      className="w-full rounded-md px-3 py-2 text-left text-sm hover:bg-canvas"
                      onClick={() => open("checkout", occupant.id)}
                    >
                      Checkout
                    </button>
                  )}
                </>
              );
            })()}
          </div>,
          document.body,
        )}

      {mode && (
        <OccupantModal
          title={
            mode === "add"
              ? "Add Occupant"
              : mode === "edit"
                ? "Edit Occupant"
                : mode === "assign"
                  ? "Room Assignment"
                  : mode === "checkout"
                    ? "Checkout Occupant"
                    : "Occupant Details"
          }
          titleId={titleId}
          close={close}
        >
          {(mode === "add" || mode === "edit") && (
            <OccupantForm
              properties={properties}
              occupant={mode === "edit" ? selected : undefined}
              error={error}
              submit={saveOccupant}
              cancel={close}
            />
          )}
          {mode === "assign" && selected && (
            <form onSubmit={saveAssignment} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <Field label="Property">
                  <select
                    name="property"
                    className={field}
                    defaultValue={selected.property}
                  >
                    {properties.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Room">
                  <input
                    name="room"
                    className={field}
                    defaultValue={selected.room}
                    required
                  />
                </Field>
                <Field label="Bed">
                  <input
                    name="bed"
                    className={field}
                    defaultValue={selected.bed}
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
              <div className="flex gap-2">
                <button className={primary}>Save assignment</button>
                <button type="button" className={control} onClick={close}>
                  Cancel
                </button>
              </div>
            </form>
          )}
          {mode === "checkout" && selected && (
            <div className="space-y-4">
              <p className="text-sm text-muted">
                Choose the next checkout stage for{" "}
                <strong className="text-ink">{selected.name}</strong>.
              </p>
              <div className="rounded-lg bg-canvas p-3 text-sm">
                <strong>Current status:</strong> {selected.status}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  className={control}
                  onClick={() => setCheckout("Pending Checkout")}
                >
                  Mark Pending Checkout
                </button>
                <button
                  className={primary}
                  onClick={() => setCheckout("Checked Out")}
                >
                  Confirm Checked Out
                </button>
                <button className={control} onClick={close}>
                  Cancel
                </button>
              </div>
            </div>
          )}
          {mode === "details" && selected && (
            <OccupantDetails occupant={selected} />
          )}
        </OccupantModal>
      )}
    </div>
  );
}

function OccupantModal({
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
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-navy/55 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        ref={ref}
        tabIndex={-1}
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

function OccupantForm({
  properties,
  occupant,
  error,
  submit,
  cancel,
}: {
  properties: string[];
  occupant?: Occupant;
  error: string;
  submit: (e: FormEvent<HTMLFormElement>) => void;
  cancel: () => void;
}) {
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Full Name *">
          <input
            name="name"
            className={field}
            defaultValue={occupant?.name}
            required
          />
        </Field>
        <Field label="Phone Number *">
          <input
            name="phone"
            className={field}
            defaultValue={occupant?.phone}
            required
          />
        </Field>
        <Field label="Email (optional)">
          <input
            name="email"
            type="email"
            className={field}
            defaultValue={occupant?.email}
          />
        </Field>
        <Field label="Property *">
          <select
            name="property"
            className={field}
            defaultValue={occupant?.property ?? properties[0]}
          >
            {properties.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </Field>
        <Field label="Room *">
          <input
            name="room"
            className={field}
            defaultValue={occupant?.room}
            required
          />
        </Field>
        <Field label="Bed *">
          <input
            name="bed"
            className={field}
            defaultValue={occupant?.bed}
            required
          />
        </Field>
        <Field label="Joining Date *">
          <input
            name="joiningDate"
            type="date"
            className={field}
            defaultValue={occupant?.joiningDate}
            required
          />
        </Field>
        <Field label="Monthly Rent *">
          <input
            name="rent"
            type="number"
            min="1"
            className={field}
            defaultValue={occupant?.rent}
            required
          />
        </Field>
        <Field label="Emergency Contact (optional)">
          <input
            name="emergencyContact"
            className={field}
            defaultValue={occupant?.emergencyContact}
          />
        </Field>
        <Field label="Address (optional)">
          <textarea
            name="address"
            className={`${field} min-h-[92px] py-2.5`}
            defaultValue={occupant?.address}
          />
        </Field>
      </div>
      {error && (
        <p role="alert" className="text-sm font-semibold text-[#a32133]">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button className={primary}>
          {occupant ? "Save changes" : "Add Occupant"}
        </button>
        <button type="button" className={control} onClick={cancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function OccupantDetails({ occupant }: { occupant: Occupant }) {
  const Detail = ({ label, value }: { label: string; value: string }) => (
    <div>
      <dt className="text-muted">{label}</dt>
      <dd className="mt-1 font-semibold [overflow-wrap:anywhere]">
        {value || "—"}
      </dd>
    </div>
  );
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold">{occupant.name}</h3>
          <p className="text-sm text-muted">{occupant.id}</p>
        </div>
        <Badge tone={statusTone[occupant.status]}>{occupant.status}</Badge>
      </div>
      <section className="grid gap-3 sm:grid-cols-2">
        <div className={`${card} p-4`}>
          <h4 className="mb-3 font-bold">Personal information</h4>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <Detail label="Phone" value={occupant.phone} />
            <Detail label="Email" value={occupant.email} />
            <Detail
              label="Emergency contact"
              value={occupant.emergencyContact}
            />
            <Detail label="Address" value={occupant.address} />
          </dl>
        </div>
        <div className={`${card} p-4`}>
          <h4 className="mb-3 font-bold">Occupancy details</h4>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <Detail label="Property" value={occupant.property} />
            <Detail
              label="Room / Bed"
              value={`${occupant.room} / ${occupant.bed}`}
            />
            <Detail
              label="Joining date"
              value={dateText(occupant.joiningDate)}
            />
            <Detail label="Monthly rent" value={money(occupant.rent)} />
          </dl>
        </div>
      </section>
      <section className={`${card} p-4`}>
        <h4 className="mb-3 font-bold">Occupancy and financial history</h4>
        <div className="grid gap-3 text-sm md:grid-cols-2">
          <div>
            <strong>Occupancy history</strong>
            <p className="mt-1 text-muted">
              Room {occupant.room}, Bed {occupant.bed} assigned since{" "}
              {dateText(occupant.joiningDate)}.
            </p>
          </div>
          <div>
            <strong>Rent invoices</strong>
            <p className="mt-1 text-muted">
              Latest invoice: {money(occupant.rent)} · Sample data.
            </p>
          </div>
          <div>
            <strong>Payment history</strong>
            <p className="mt-1 text-muted">
              Latest payment: {money(occupant.rent)} · Verified · Sample data.
            </p>
          </div>
          <div>
            <strong>Electricity charges</strong>
            <p className="mt-1 text-muted">
              Latest monthly charge: ₹1,240 · Sample data.
            </p>
          </div>
          <div>
            <strong>Checkout / settlement</strong>
            <p className="mt-1 text-muted">
              {occupant.checkoutDate
                ? `Checkout date: ${dateText(occupant.checkoutDate)} · ${occupant.settlement ?? "Pending"}`
                : "No checkout requested."}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
