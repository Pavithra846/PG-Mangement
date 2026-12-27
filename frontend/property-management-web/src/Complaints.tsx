import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  attachment,
  categories,
  complaintCounts,
  dateText,
  dateTime,
  demoOccupant,
  fileIssue,
  makeActivity,
  openComplaints,
  priorities,
  staffNames,
  statuses,
  urgent,
  type Attachment,
  type Complaint,
  type Message,
  type Role,
  type Status,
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

type Change = (id: string, update: (old: Complaint) => Complaint) => void;
const field =
  "min-h-11 w-full min-w-0 rounded-lg border border-line bg-white px-3 text-sm text-ink";
const noteField = `${field} min-h-[92px] resize-y py-2.5`;
const statusTone: Record<Status, Tone> = {
  New: "blue",
  "Under Review": "violet",
  "In Progress": "blue",
  "Resolved – Awaiting Verification": "amber",
  "Verified / Closed": "teal",
  Reopened: "red",
};
const tabs = [
  ["All", ""],
  ["New", "New"],
  ["Under Review", "Under Review"],
  ["In Progress", "In Progress"],
  ["Awaiting Verification", statuses[3]],
  ["Verified / Closed", statuses[4]],
] as const;
const propertyName = (properties: string[], prop: number) =>
  properties[prop] ?? "Unknown property";

function Mark({
  type,
  size = 18,
}: {
  type:
    | "tool"
    | "search"
    | "arrow"
    | "clip"
    | "send"
    | "plus"
    | "back"
    | "clock"
    | "check"
    | "alert"
    | "lock";
  size?: number;
}) {
  const paths = {
    tool: "M14.5 6.5 18 3a6 6 0 0 0-7.2 7.2L4 17a2.8 2.8 0 0 0 4 4l6.9-6.9A6 6 0 0 0 22 7l-3.5 3.5z",
    search: "m21 21-4.4-4.4M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",
    arrow: "M4 12h15m-6-6 6 6-6 6",
    back: "M20 12H5m6-6-6 6 6 6",
    clip: "m9 12 5-5a3 3 0 0 1 4 4l-7 7a5 5 0 0 1-7-7l7-7",
    send: "m22 2-7 20-4-9-9-4 20-7Zm0 0L11 13",
    plus: "M12 5v14M5 12h14",
    clock: "M12 7v5l3 2m7-2a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z",
    check: "m5 12 4 4L19 6",
    alert:
      "M12 8v4m0 4h.01M10 4 2 19a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1L14 4a2.3 2.3 0 0 0-4 0Z",
    lock: "M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5z",
  };
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      <path d={paths[type]} />
    </svg>
  );
}

function Label({ text, children }: { text: string; children: ReactNode }) {
  return (
    <label className="block min-w-0 space-y-1.5 text-sm">
      <span className="block font-semibold">{text}</span>
      {children}
    </label>
  );
}

function Filter({
  name,
  value,
  options,
  change,
}: {
  name: string;
  value: string;
  options: [string, string][];
  change: (value: string) => void;
}) {
  return (
    <Label text={name}>
      <select
        className={field}
        value={value}
        onChange={(e) => change(e.target.value)}
      >
        {options.map(([id, label]) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </select>
    </Label>
  );
}

function StateBadge({ status }: { status: Status }) {
  return <Badge tone={statusTone[status]}>{status}</Badge>;
}
function PriorityBadge({ complaint }: { complaint: Complaint }) {
  return (
    <Badge tone={urgent(complaint) ? "red" : "neutral"}>
      {urgent(complaint) && <Mark type="alert" size={12} />}
      {complaint.priority}
    </Badge>
  );
}

function TicketSummary({
  complaints,
  onOpen,
}: {
  complaints: Complaint[];
  onOpen: (id: string) => void;
}) {
  const count = complaintCounts(complaints);
  const metrics: [
    string,
    number,
    Tone,
    "tool" | "alert" | "clock" | "check",
  ][] = [
    ["Total open", count.open, "violet", "tool"],
    ["New complaints", count.new, "blue", "alert"],
    ["In progress", count.progress, "blue", "tool"],
    ["Awaiting verification", count.awaiting, "amber", "clock"],
    ["Verified / closed", count.closed, "teal", "check"],
  ];
  const categoryData = categories
    .map(
      (c) =>
        [c, complaints.filter((item) => item.category === c).length] as const,
    )
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1]);
  const highest = categoryData[0]?.[1] ?? 1;
  return (
    <>
      <section
        aria-label="Complaint statistics"
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-5"
      >
        {metrics.map(([label, value, tone, icon]) => (
          <div key={label} className={`${card} p-4`}>
            <div className="flex items-start justify-between gap-2">
              <span className="text-sm font-semibold text-muted">{label}</span>
              <span
                className={`grid size-8 shrink-0 place-items-center rounded-lg ${tones[tone]}`}
              >
                <Mark type={icon} size={16} />
              </span>
            </div>
            <div className="mt-1 text-[27px] leading-tight font-bold tabular-nums">
              {value}
            </div>
          </div>
        ))}
      </section>
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section className={`${card} p-4 sm:p-5`}>
          <h2 className="text-[17px] font-bold tracking-tight">
            Complaints by category
          </h2>
          {categoryData.length ? (
            <ul className="mt-3 grid gap-2 md:grid-cols-2 md:gap-x-5">
              {categoryData.map(([category, count]) => (
                <li key={category} className="text-sm">
                  <div className="flex justify-between gap-2">
                    <span className="font-medium">{category}</span>
                    <span className="font-semibold text-muted">{count}</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-[#eeebfc]">
                    <div
                      className="h-full rounded-full bg-[#6252df]"
                      style={{ width: `${(count / highest) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted">
              No complaints in this scope.
            </p>
          )}
        </section>
        <section className={`${card} p-4 sm:p-5`}>
          <h2 className="text-[17px] font-bold tracking-tight">
            Latest unresolved complaints
          </h2>
          {openComplaints(complaints)
            .slice(0, 3)
            .map((c) => (
              <button
                key={c.id}
                onClick={() => onOpen(c.id)}
                className="flex min-h-12 w-full items-center gap-2.5 border-b border-line py-1.5 text-left last:border-0 hover:bg-canvas"
              >
                <span
                  className={`grid size-8 shrink-0 place-items-center rounded-lg ${tones[urgent(c) ? "red" : "amber"]}`}
                >
                  <Mark type="alert" size={15} />
                </span>
                <span className="min-w-0 flex-1">
                  <strong className="block truncate text-sm">{c.title}</strong>
                  <span className="text-sm text-muted">
                    {c.id} · Room {c.room}
                  </span>
                </span>
                <PriorityBadge complaint={c} />
                <Mark type="arrow" size={15} />
              </button>
            ))}
          {!count.open && (
            <p className="mt-3 text-sm text-muted">
              No unresolved complaints in this scope.
            </p>
          )}
        </section>
      </div>
    </>
  );
}

const tableHeaders = [
  "Complaint ID",
  "Occupant name",
  "Phone number",
  "Property",
  "Room number",
  "Category",
  "Complaint title",
  "Submitted date",
  "Assigned staff",
  "Priority",
  "Status",
  "Action",
];
function TicketTable({
  complaints,
  properties,
  onOpen,
}: {
  complaints: Complaint[];
  properties: string[];
  onOpen: (id: string) => void;
}) {
  if (!complaints.length)
    return (
      <p className="px-4 py-8 text-center text-sm text-muted">
        No matching complaints. Try clearing the search or changing the filters.
      </p>
    );
  return (
    <>
      <div
        aria-label="Complaints table, scroll to see all columns"
        role="region"
        tabIndex={0}
        className="hidden max-w-full overflow-x-auto md:block"
      >
        <table className="w-full min-w-[1250px] border-collapse text-left text-sm">
          <thead className="border-y border-line bg-canvas text-muted">
            <tr>
              {tableHeaders.map((h) => (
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
            {complaints.map((c) => (
              <tr key={c.id} className="border-b border-line last:border-0">
                <th scope="row" className="px-3 py-2.5 pl-5 font-semibold">
                  <button className={textLink} onClick={() => onOpen(c.id)}>
                    {c.id}
                  </button>
                </th>
                {[
                  c.occupant,
                  c.phone,
                  propertyName(properties, c.prop),
                  c.room,
                  c.category,
                  c.title,
                  dateText(c.submitted),
                  c.assignment?.staff ?? "Unassigned",
                ].map((value, i) => (
                  <td
                    key={i}
                    className={`px-3 py-2.5 ${i === 5 ? "min-w-[155px] font-medium" : "whitespace-nowrap"}`}
                  >
                    {value}
                  </td>
                ))}
                <td className="px-3 py-2.5">
                  <PriorityBadge complaint={c} />
                </td>
                <td className="min-w-[128px] px-3 py-2.5">
                  <StateBadge status={c.status} />
                </td>
                <td className="sticky right-0 border-l border-line bg-white px-2 py-2.5">
                  <button
                    aria-label={`View complaint ${c.id}`}
                    className={textLink}
                    onClick={() => onOpen(c.id)}
                  >
                    View <Mark type="arrow" size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="divide-y divide-line border-t border-line md:hidden">
        {complaints.map((c) => (
          <li key={c.id} className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button className={textLink} onClick={() => onOpen(c.id)}>
                {c.id}
              </button>
              <span className="text-sm text-muted">
                {dateText(c.submitted)}
              </span>
            </div>
            <h3 className="text-sm font-bold">{c.title}</h3>
            <p className="mt-1 text-sm text-muted">
              {c.occupant} · {propertyName(properties, c.prop)} · Room {c.room}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <PriorityBadge complaint={c} />
              <StateBadge status={c.status} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

const blanks = {
  prop: "",
  room: "",
  category: "",
  priority: "",
  status: "",
  dates: "",
  staff: "",
  search: "",
};
function ComplaintList({
  complaints,
  properties,
  defaultProperty,
  onOpen,
}: {
  complaints: Complaint[];
  properties: string[];
  defaultProperty: string;
  onOpen: (id: string) => void;
}) {
  const [f, setF] = useState({
    ...blanks,
    prop: defaultProperty === "all" ? "" : defaultProperty,
  });
  const tabId = useId();
  const change = (k: keyof typeof blanks, value: string) =>
    setF((old) => ({
      ...old,
      [k]: value,
      ...(k === "prop" ? { room: "" } : {}),
    }));
  const propertyScope = complaints.filter(
    (c) => f.prop === "" || String(c.prop) === f.prop,
  );
  const rooms = [...new Set(propertyScope.map((c) => c.room))].sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true }),
  );
  const query = f.search.trim().toLowerCase();
  const digits = query.replace(/\D/g, "");
  const start = new Date();
  if (f.dates) {
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - Number(f.dates) + 1);
  }
  const matches = propertyScope.filter(
    (c) =>
      (!f.room || c.room === f.room) &&
      (!f.category || c.category === f.category) &&
      (!f.priority || c.priority === f.priority) &&
      (!f.dates || c.submitted >= +start) &&
      (!f.staff || (c.assignment?.staff ?? "Unassigned") === f.staff) &&
      (!query ||
        c.occupant.toLowerCase().includes(query) ||
        c.id.toLowerCase().includes(query) ||
        (/^[+\d\s()-]+$/.test(query) &&
          digits &&
          c.phone.replace(/\D/g, "").includes(digits))),
  );
  const result = f.status
    ? matches.filter((c) => c.status === f.status)
    : matches;
  const filters: [keyof typeof blanks, string, [string, string][]][] = [
    [
      "prop",
      "Property",
      [
        ["", "All properties"],
        ...properties.map((name, i): [string, string] => [String(i), name]),
      ],
    ],
    [
      "room",
      "Room",
      [["", "All rooms"], ...rooms.map((r): [string, string] => [r, r])],
    ],
    [
      "category",
      "Category",
      [
        ["", "All categories"],
        ...categories.map((v): [string, string] => [v, v]),
      ],
    ],
    [
      "priority",
      "Priority",
      [
        ["", "All priorities"],
        ...priorities.map((v): [string, string] => [v, v]),
      ],
    ],
    [
      "status",
      "Status",
      [["", "All statuses"], ...statuses.map((v): [string, string] => [v, v])],
    ],
    [
      "dates",
      "Date range",
      [
        ["", "All dates"],
        ["7", "Last 7 days"],
        ["30", "Last 30 days"],
        ["90", "Last 90 days"],
      ],
    ],
    [
      "staff",
      "Assigned staff",
      [
        ["", "All staff"],
        ...[...staffNames, "Unassigned"].map((v): [string, string] => [v, v]),
      ],
    ],
  ];
  const activeTab = tabs.findIndex(([, status]) => status === f.status);
  return (
    <>
      <TicketSummary complaints={matches} onOpen={onOpen} />
      <section className={card}>
        <header className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5">
          <div>
            <h2 className="text-[17px] font-bold">Complaint register</h2>
            <p className="text-sm text-muted">
              Search and review maintenance requests.
            </p>
          </div>
          <button className={textLink} onClick={() => setF(blanks)}>
            Clear filters
          </button>
        </header>
        <div className="grid grid-cols-2 gap-3 px-4 pb-4 sm:grid-cols-4 sm:px-5">
          <div className="col-span-2">
            <Label text="Search complaints">
              <span className="relative block">
                <span className="pointer-events-none absolute top-3 left-3 text-muted">
                  <Mark type="search" />
                </span>
                <input
                  type="search"
                  className={`${field} pl-10`}
                  placeholder="Name, phone or complaint ID"
                  value={f.search}
                  onChange={(e) => change("search", e.target.value)}
                />
              </span>
            </Label>
          </div>
          {filters.map(([key, name, options]) => (
            <Filter
              key={key}
              name={name}
              value={f[key]}
              options={options}
              change={(v) => change(key, v)}
            />
          ))}
        </div>
        <div
          role="tablist"
          aria-label="Complaint status"
          className="flex flex-wrap border-t border-line px-2 sm:px-4"
        >
          {tabs.map(([label, status], i) => (
            <button
              key={label}
              id={`${tabId}-tab-${i}`}
              role="tab"
              aria-controls={`${tabId}-panel`}
              aria-selected={activeTab === i}
              tabIndex={activeTab === i || (activeTab < 0 && i === 0) ? 0 : -1}
              onClick={() => change("status", status)}
              onKeyDown={(e) => {
                if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key))
                  return;
                e.preventDefault();
                const next =
                  e.key === "Home"
                    ? 0
                    : e.key === "End"
                      ? tabs.length - 1
                      : (i + (e.key === "ArrowLeft" ? -1 : 1) + tabs.length) %
                        tabs.length;
                change("status", tabs[next][1]);
                document.getElementById(`${tabId}-tab-${next}`)?.focus();
              }}
              className={`min-h-11 border-b-2 px-2.5 text-sm font-semibold hover:bg-canvas ${activeTab === i ? "border-brand text-brand" : "border-transparent text-muted"}`}
            >
              {label}{" "}
              <span className="text-xs">
                (
                {status
                  ? matches.filter((c) => c.status === status).length
                  : matches.length}
                )
              </span>
            </button>
          ))}
        </div>
        <div
          id={`${tabId}-panel`}
          role={activeTab < 0 ? undefined : "tabpanel"}
          aria-labelledby={
            activeTab < 0 ? undefined : `${tabId}-tab-${activeTab}`
          }
        >
          <TicketTable
            complaints={result}
            properties={properties}
            onOpen={onOpen}
          />
        </div>
        <p
          className="border-t border-line px-4 py-3 text-sm text-muted sm:px-5"
          aria-live="polite"
        >
          {result.length} {result.length === 1 ? "complaint" : "complaints"}
        </p>
      </section>
    </>
  );
}

function FileList({ files }: { files: Attachment[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {files.map((file, i) => (
        <AttachmentLink key={`${file.url}-${i}`} file={file} />
      ))}
    </div>
  );
}

function AttachmentLink({ file }: { file: Attachment }) {
  const [failed, setFailed] = useState(false);
  return (
    <a
      href={file.url}
      download={file.name}
      className="flex min-h-11 max-w-full items-center gap-2 rounded-lg border border-line bg-white p-2 text-sm font-semibold text-brand"
    >
      {file.image && !failed ? (
        <img
          src={file.url}
          alt=""
          className="size-12 shrink-0 rounded object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <Mark type="clip" size={16} />
      )}
      <span className="min-w-0 break-all">
        {file.name}
        {failed && " (preview unavailable)"}
      </span>
    </a>
  );
}

function ComplaintForm({
  properties,
  create,
  back,
}: {
  properties: string[];
  create: (c: Omit<Complaint, "id">) => void;
  back: () => void;
}) {
  const [errors, setErrors] = useState("");
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const title = String(data.get("title")).trim(),
      description = String(data.get("description")).trim();
    const files = data
      .getAll("photos")
      .filter((f): f is File => f instanceof File && !!f.name);
    const issue = files.map((f) => fileIssue(f, true)).find(Boolean);
    if (!title || !description || issue) {
      setErrors(issue ?? "Enter a title and description for your complaint.");
      return;
    }
    create({
      ...demoOccupant,
      title,
      description,
      category: data.get("category") as Complaint["category"],
      priority: data.get("priority") as Complaint["priority"],
      status: "New",
      submitted: Date.now(),
      photos: files.map(attachment),
      messages: [],
      activity: [
        makeActivity(
          demoOccupant.occupant,
          "Complaint submitted.",
          "New complaint submitted",
        ),
      ],
    });
  }
  return (
    <form
      onSubmit={submit}
      className={`${card} mx-auto max-w-2xl space-y-4 p-4 sm:p-6`}
    >
      <div>
        <h2 className="text-xl font-bold">Raise a complaint</h2>
        <p className="mt-1 text-sm text-muted">
          Tell the property team what needs attention.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Label text="Property">
          <input
            className={field}
            readOnly
            value={propertyName(properties, demoOccupant.prop)}
          />
        </Label>
        <Label text="Room number">
          <input className={field} readOnly value={demoOccupant.room} />
        </Label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Label text="Category">
          <select className={field} name="category" required defaultValue="">
            <option value="" disabled>
              Choose a category
            </option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Label>
        <Label text="Urgency">
          <select className={field} name="priority">
            {priorities.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </Label>
      </div>
      <Label text="Complaint title">
        <input
          name="title"
          className={field}
          required
          maxLength={100}
          placeholder="e.g. Water leaking under the sink"
        />
      </Label>
      <Label text="Description">
        <textarea
          name="description"
          className={noteField}
          required
          maxLength={2000}
          placeholder="Describe the issue and when it started."
        />
      </Label>
      <Label text="Photos (optional, up to 8 MB each)">
        <input
          name="photos"
          type="file"
          accept="image/*"
          multiple
          className={`${field} py-2 file:mr-2 file:rounded file:border-0 file:bg-[#efecff] file:p-1 file:text-brand`}
        />
      </Label>
      {errors && (
        <p role="alert" className="text-sm font-semibold text-[#a32133]">
          {errors}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className={primary}>
          Submit complaint
        </button>
        <button type="button" onClick={back} className={control}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function Confirm({
  title,
  confirm,
  close,
}: {
  title: string | null;
  confirm: () => void;
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    if (title && !dialog.current?.open) dialog.current?.showModal();
    if (!title && dialog.current?.open) dialog.current.close();
  }, [title]);
  return (
    <dialog
      ref={dialog}
      onCancel={close}
      aria-labelledby={id}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-[14px] border border-line bg-white p-5 text-ink shadow-xl backdrop:bg-navy/55"
    >
      <h2 id={id} className="text-xl font-bold">
        {title}
      </h2>
      <p className="mt-2 text-sm text-muted">
        This change will appear in the complaint’s activity history.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button autoFocus className={control} onClick={close}>
          Cancel
        </button>
        <button className={primary} onClick={confirm}>
          Confirm
        </button>
      </div>
    </dialog>
  );
}

function TicketDetail({
  complaint: c,
  properties,
  role,
  staff,
  update,
  back,
}: {
  complaint: Complaint;
  properties: string[];
  role: Role;
  staff: string;
  update: Change;
  back: () => void;
}) {
  const [error, setError] = useState("");
  const [messageError, setMessageError] = useState("");
  const [pending, setPending] = useState<Status | null>(null);
  const [feedback, setFeedback] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const ownSide = role === "occupant" ? "occupant" : "team";
  const author =
    role === "admin" ? "Arjun Mehta" : role === "staff" ? staff : c.occupant;
  const markRead = c.messages.some((m) => m.side !== ownSide && !m.read);
  useEffect(() => {
    heading.current?.focus();
  }, [c.id]);
  useEffect(() => {
    if (markRead)
      update(c.id, (old) => ({
        ...old,
        messages: old.messages.map((m) =>
          m.side === ownSide || m.read ? m : { ...m, read: true },
        ),
      }));
  }, [markRead, c.id, ownSide, update]);
  useEffect(() => {
    if (thread.current) thread.current.scrollTop = thread.current.scrollHeight;
  }, [c.id, c.messages.length]);
  const apply = (
    mutate: (old: Complaint) => Complaint,
    text: string,
    notice?: string,
    isPrivate = false,
  ) => {
    const item = makeActivity(author, text, notice, isPrivate);
    update(c.id, (old) => ({
      ...mutate(old),
      activity: [...old.activity, item],
    }));
    setFeedback(text);
    setError("");
  };
  const setStatus = (status: Status) =>
    apply(
      (old) => ({ ...old, status }),
      `Status updated to ${status}.`,
      status === statuses[3]
        ? "Complaint awaiting verification"
        : status === "Reopened"
          ? "Complaint reopened"
          : "Status updated",
    );
  const verify = () => {
    if (pending) setStatus(pending);
    setPending(null);
  };
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget,
      data = new FormData(form),
      text = String(data.get("message")).trim();
    const file = data.get("attachment");
    const hasFile = file instanceof File && !!file.name;
    const issue = hasFile ? fileIssue(file) : "";
    if (issue || (!text && !hasFile)) {
      setMessageError(issue || "Enter a message or choose an attachment.");
      return;
    }
    const message: Message = {
      id: crypto.randomUUID(),
      author,
      side: ownSide,
      time: Date.now(),
      text,
      file: hasFile ? attachment(file) : undefined,
      read: false,
    };
    apply(
      (old) => ({ ...old, messages: [...old.messages, message] }),
      "Message sent.",
      role === "occupant" ? "New occupant message" : undefined,
    );
    setMessageError("");
    form.reset();
  };
  const saveAssignment = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const assigned = String(data.get("staff")),
      expected = String(data.get("expected"));
    apply(
      (old) => ({
        ...old,
        assignment: assigned
          ? { staff: assigned, date: Date.now(), expected }
          : undefined,
      }),
      assigned
        ? `Assigned to ${assigned}${expected ? ` · expected by ${dateText(Date.parse(`${expected}T00:00:00`))}` : ""}.`
        : "Staff assignment removed.",
      assigned ? "Complaint assigned to staff" : undefined,
    );
  };
  const saveResolution = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const action = String(data.get("action")).trim(),
      description = String(data.get("resolution")).trim();
    const file = data.get("evidence"),
      hasFile = file instanceof File && !!file.name;
    const issue = hasFile ? fileIssue(file) : "";
    if (issue || !action || !description) {
      setError(
        issue || "Enter both the action taken and a resolution description.",
      );
      return;
    }
    const resolution = {
      action,
      description,
      file: hasFile ? attachment(file) : undefined,
      date: Date.now(),
      author,
    };
    apply(
      (old) => ({ ...old, resolution }),
      `Resolution recorded: ${action} — ${description}`,
      "Resolution submitted",
    );
    form.reset();
  };
  const statusesForRole =
    role === "admin"
      ? c.status === statuses[4]
        ? []
        : c.status === statuses[3]
          ? []
          : [
              statuses[1],
              statuses[2],
              ...(c.resolution &&
              c.resolution.date >=
                (c.activity
                  .filter((a) => a.notice === "Complaint reopened")
                  .at(-1)?.time ?? 0)
                ? [statuses[3]]
                : []),
            ]
      : role === "staff" && c.status !== statuses[4] && c.status !== statuses[3]
        ? [
            statuses[2],
            ...(c.resolution &&
            c.resolution.date >=
              (c.activity
                .filter((a) => a.notice === "Complaint reopened")
                .at(-1)?.time ?? 0)
              ? [statuses[3]]
              : []),
          ]
        : [];
  const details: [string, string][] = [
    ["Complaint ID", c.id],
    ["Category", c.category],
    ["Occupant", c.occupant],
    ["Phone", c.phone],
    ["Property", propertyName(properties, c.prop)],
    ["Room", c.room],
    ["Submitted", dateTime(c.submitted)],
    ["Assigned staff", c.assignment?.staff ?? "Unassigned"],
  ];
  return (
    <>
      <button className={textLink} onClick={back}>
        <Mark type="back" size={16} />
        {role === "occupant" ? "My complaints" : "Complaint register"}
      </button>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-muted">
            {c.id} · {propertyName(properties, c.prop)} · Room {c.room}
          </p>
          <h1
            ref={heading}
            tabIndex={-1}
            className="mt-1 text-[28px] leading-tight font-bold tracking-[-0.045em]"
          >
            {c.title}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <PriorityBadge complaint={c} />
          <StateBadge status={c.status} />
        </div>
      </div>
      <div
        role="status"
        className={
          feedback
            ? "rounded-lg bg-[#e4f6ee] px-3 py-2 text-sm text-teal"
            : "sr-only"
        }
      >
        {feedback}
      </div>
      <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="min-w-0 space-y-3">
          <section className={`${card} space-y-4 p-4 sm:p-5`}>
            <h2 className="text-[17px] font-bold">Complaint information</h2>
            <p className="text-sm leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere] text-muted">
              {c.description}
            </p>
            <dl className="grid grid-cols-2 gap-3 border-t border-line pt-3 text-sm">
              {details.map(([k, v]) => (
                <div key={k} className="min-w-0">
                  <dt className="text-muted">{k}</dt>
                  <dd className="mt-1 font-semibold [overflow-wrap:anywhere]">
                    {v}
                  </dd>
                </div>
              ))}
            </dl>
            <div>
              <h3 className="mb-2 text-sm font-semibold">
                Uploaded photographs
              </h3>
              {c.photos.length ? (
                <FileList files={c.photos} />
              ) : (
                <p className="text-sm text-muted">No photos attached.</p>
              )}
            </div>
          </section>
          {(role !== "occupant" ||
            c.assignment ||
            c.resolution ||
            c.progress) && (
            <section className={`${card} space-y-4 p-4 sm:p-5`}>
              <h2 className="text-[17px] font-bold">
                Assignment and resolution
              </h2>
              {c.assignment && (
                <dl className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-muted">Assigned on</dt>
                    <dd className="font-semibold">
                      {dateText(c.assignment.date)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted">Expected resolution</dt>
                    <dd className="font-semibold">
                      {c.assignment.expected
                        ? dateText(
                            Date.parse(`${c.assignment.expected}T00:00:00`),
                          )
                        : "Not set"}
                    </dd>
                  </div>
                </dl>
              )}
              {role === "admin" && (
                <form
                  onSubmit={saveAssignment}
                  key={`${c.id}-${c.assignment?.date ?? ""}`}
                  className="space-y-2"
                >
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Label text="Assign staff">
                      <select
                        name="staff"
                        className={field}
                        defaultValue={c.assignment?.staff ?? ""}
                      >
                        <option value="">Unassigned</option>
                        {staffNames.map((n) => (
                          <option key={n}>{n}</option>
                        ))}
                      </select>
                    </Label>
                    <Label text="Expected resolution date">
                      <input
                        type="date"
                        name="expected"
                        className={field}
                        defaultValue={c.assignment?.expected ?? ""}
                      />
                    </Label>
                  </div>
                  <button className={control}>Save assignment</button>
                </form>
              )}
              {c.progress && (
                <div className="rounded-lg bg-canvas p-3 text-sm">
                  <strong>Latest progress update</strong>
                  <p className="mt-1 whitespace-pre-wrap [overflow-wrap:anywhere]">
                    {c.progress.text}
                  </p>
                  <p className="mt-1 text-muted">
                    {c.progress.author} · {dateTime(c.progress.time)}
                  </p>
                </div>
              )}
              {c.resolution && (
                <div className="space-y-2 rounded-lg bg-canvas p-3 text-sm">
                  <strong>Recorded resolution</strong>
                  <p className="[overflow-wrap:anywhere]">
                    <strong>Action taken:</strong> {c.resolution.action}
                  </p>
                  <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                    {c.resolution.description}
                  </p>
                  <p className="text-muted">
                    {c.resolution.author} · {dateTime(c.resolution.date)}
                  </p>
                  {c.resolution.file && (
                    <FileList files={[c.resolution.file]} />
                  )}
                </div>
              )}
              {role !== "occupant" &&
                c.status !== statuses[4] &&
                c.status !== statuses[3] && (
                  <>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const form = e.currentTarget;
                        const text = String(
                          new FormData(form).get("progress"),
                        ).trim();
                        if (!text) {
                          setError("Enter a progress update.");
                          return;
                        }
                        apply(
                          (old) => ({
                            ...old,
                            progress: { text, author, time: Date.now() },
                          }),
                          `Progress update: ${text}`,
                        );
                        form.reset();
                      }}
                      className="space-y-2 border-t border-line pt-3"
                    >
                      <Label text="Progress update">
                        <input
                          required
                          maxLength={400}
                          className={field}
                          name="progress"
                          placeholder="e.g. Electrician scheduled for tomorrow"
                        />
                      </Label>
                      <button className={control}>Save progress</button>
                    </form>
                    <form
                      onSubmit={saveResolution}
                      className="space-y-2 border-t border-line pt-3"
                    >
                      <Label text="Action taken">
                        <input
                          required
                          maxLength={160}
                          className={field}
                          name="action"
                        />
                      </Label>
                      <Label text="Resolution description">
                        <textarea
                          required
                          maxLength={1000}
                          className={noteField}
                          name="resolution"
                        />
                      </Label>
                      <Label text="Resolution evidence (optional)">
                        <input
                          className={`${field} py-2`}
                          type="file"
                          accept="image/*,.pdf,.doc,.docx,.txt"
                          name="evidence"
                        />
                      </Label>
                      <button className={control}>Record resolution</button>
                    </form>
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
            </section>
          )}
          <section className={`${card} space-y-3 p-4 sm:p-5`}>
            <h2 className="text-[17px] font-bold">
              {role === "occupant" ? "Resolution status" : "Workflow actions"}
            </h2>
            {role === "admin" && (
              <Label text="Change priority">
                <select
                  className={field}
                  value={c.priority}
                  onChange={(e) => {
                    const priority = e.target.value as Complaint["priority"];
                    apply(
                      (old) => ({ ...old, priority }),
                      `Priority updated to ${priority}.`,
                    );
                  }}
                >
                  {priorities.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </Label>
            )}
            {statusesForRole.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {statusesForRole
                  .filter((s) => s !== c.status)
                  .map((s) => (
                    <button
                      key={s}
                      className={s === statuses[3] ? primary : control}
                      onClick={() => setStatus(s)}
                    >
                      {s === statuses[3]
                        ? "Mark resolved – awaiting verification"
                        : `Mark as ${s.toLowerCase()}`}
                    </button>
                  ))}
              </div>
            )}
            {role !== "occupant" &&
              !c.resolution &&
              c.status !== statuses[4] && (
                <p className="text-sm text-muted">
                  Record a resolution before requesting verification.
                </p>
              )}
            {c.status === statuses[3] && (
              <>
                <p className="text-sm text-muted">
                  Work is marked complete. This complaint remains open until the
                  resolution is verified.
                </p>
                {role !== "staff" && (
                  <button
                    className={primary}
                    onClick={() => setPending(statuses[4])}
                  >
                    {role === "occupant"
                      ? "Confirm resolution"
                      : "Mark verified / closed"}
                  </button>
                )}
              </>
            )}
            {c.status === statuses[4] && (
              <p className="text-sm text-muted">
                Resolution verified. This complaint is closed.
              </p>
            )}
            {role === "occupant" &&
              c.status !== statuses[3] &&
              c.status !== statuses[4] && (
                <p className="text-sm text-muted">
                  The property team has not yet requested verification.
                </p>
              )}
            {role !== "staff" &&
              (c.status === statuses[3] || c.status === statuses[4]) && (
                <button
                  className={`${control} mr-2 ml-0`}
                  onClick={() => setPending("Reopened")}
                >
                  {role === "occupant"
                    ? "Report issue still unresolved"
                    : "Reopen complaint"}
                </button>
              )}
          </section>
        </div>
        <div className="min-w-0 space-y-3">
          <section
            className={`${card} overflow-hidden`}
            aria-labelledby="conversation"
          >
            <header className="border-b border-line p-4 sm:px-5">
              <h2 id="conversation" className="text-[17px] font-bold">
                Complaint conversation
              </h2>
              <p className="mt-1 text-sm text-muted">
                Messages for {c.id} only
              </p>
            </header>
            <div
              ref={thread}
              aria-label="Conversation history"
              role="log"
              tabIndex={0}
              className="min-h-[156px] max-h-[450px] space-y-3 overflow-auto bg-canvas p-4 sm:p-5"
            >
              {!c.messages.length && (
                <p className="text-sm text-muted">
                  No messages yet. Use this conversation to share updates about
                  the complaint.
                </p>
              )}
              {c.messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.side === "team" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[92%] min-w-0 rounded-xl border p-3 text-sm sm:max-w-[85%] ${m.side === "team" ? "border-[#e2ddfb] bg-[#efecff]" : "border-line bg-white"}`}
                  >
                    <p className="font-semibold">
                      {m.author}
                      {m.side === "team" ? " · Property team" : ""}
                    </p>
                    {m.text && (
                      <p className="mt-1 whitespace-pre-wrap [overflow-wrap:anywhere]">
                        {m.text}
                      </p>
                    )}
                    {m.file && (
                      <div className="mt-2">
                        <AttachmentLink file={m.file} />
                      </div>
                    )}
                    <p className="mt-2 text-sm text-muted">
                      {dateTime(m.time)}
                      {m.side === ownSide && (m.read ? " · Read" : " · Sent")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <form
              onSubmit={send}
              className="space-y-2 border-t border-line p-4 sm:px-5"
            >
              <Label text="Message">
                <textarea
                  className={noteField}
                  name="message"
                  maxLength={2000}
                  placeholder="Write an update about this complaint…"
                />
              </Label>
              <Label text="Attach an image or document (optional)">
                <input
                  name="attachment"
                  type="file"
                  accept="image/*,.pdf,.doc,.docx,.txt"
                  className={`${field} py-2`}
                />
              </Label>
              {messageError && (
                <p
                  role="alert"
                  className="text-sm font-semibold text-[#a32133]"
                >
                  {messageError}
                </p>
              )}
              <button className={primary}>
                <Mark type="send" size={16} />
                Send message
              </button>
            </form>
          </section>
          {role !== "occupant" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const text = String(new FormData(form).get("note")).trim();
                if (!text) return;
                apply((old) => old, text, undefined, true);
                form.reset();
              }}
              className={`${card} space-y-2 p-4 sm:p-5`}
            >
              <h2 className="flex items-center gap-2 text-[17px] font-bold">
                <Mark type="lock" size={17} />
                Internal notes
              </h2>
              <p className="text-sm text-muted">
                Visible to the property team, not the occupant.
              </p>
              <Label text="Add an internal note">
                <textarea
                  name="note"
                  required
                  maxLength={2000}
                  className={noteField}
                />
              </Label>
              <button className={control}>Save note</button>
            </form>
          )}
          <section className={`${card} p-4 sm:p-5`}>
            <h2 className="text-[17px] font-bold">Activity history</h2>
            <ol className="mt-3 space-y-3 border-l border-line pl-4">
              {[...c.activity]
                .filter((a) => !a.private || role !== "occupant")
                .sort((a, b) => b.time - a.time)
                .map((a) => (
                  <li
                    key={a.id}
                    className="relative text-sm before:absolute before:top-1.5 before:-left-[21px] before:size-2.5 before:rounded-full before:border-2 before:border-white before:bg-brand"
                  >
                    <p className="font-semibold whitespace-pre-wrap [overflow-wrap:anywhere]">
                      {a.private ? "Internal note: " : ""}
                      {a.text}
                    </p>
                    <p className="mt-1 text-muted">
                      {a.author} · {dateTime(a.time)}
                    </p>
                  </li>
                ))}
            </ol>
          </section>
        </div>
      </div>
      <Confirm
        title={
          pending === "Reopened"
            ? "Reopen this complaint?"
            : pending
              ? "Verify and close this complaint?"
              : null
        }
        confirm={verify}
        close={() => setPending(null)}
      />
    </>
  );
}

export function ComplaintsWorkspace({
  complaints,
  properties,
  defaultProperty,
  initialId,
  update,
  role,
  onRole,
  create,
}: {
  complaints: Complaint[];
  properties: string[];
  defaultProperty: string;
  initialId?: string;
  update: Change;
  role: Role;
  onRole: (role: Role) => void;
  create: (c: Omit<Complaint, "id">) => string;
}) {
  const [active, setActive] = useState(initialId);
  const [staff, setStaff] = useState<string>(staffNames[0]);
  const [form, setForm] = useState(false);
  const [reference, setReference] = useState("");
  const top = useRef<HTMLHeadingElement>(null);
  const visible = [...complaints]
    .filter((c) =>
      role === "occupant"
        ? c.occupantId === demoOccupant.occupantId
        : role === "staff"
          ? c.assignment?.staff === staff
          : true,
    )
    .sort((a, b) => b.submitted - a.submitted);
  const current = visible.find((c) => c.id === active);
  useEffect(() => {
    top.current?.focus({ preventScroll: true });
  }, [current?.id, form, role]);
  const open = (id: string) => {
    setForm(false);
    setActive(id);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const switchRole = (next: Role) => {
    setActive(undefined);
    setForm(false);
    setReference("");
    onRole(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  return (
    <>
      {!current && (
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-sm font-semibold text-brand">
              <Mark type="tool" size={16} />
              {role === "occupant"
                ? "Occupant portal"
                : role === "staff"
                  ? "Staff preview"
                  : "Property operations"}
            </p>
            <h1
              ref={top}
              tabIndex={-1}
              className="mt-1 text-[28px] font-bold tracking-[-0.045em] sm:text-[32px]"
            >
              {role === "occupant"
                ? "My complaints"
                : "Complaints & Maintenance"}
            </h1>
            <p className="text-sm text-muted">
              {role === "occupant"
                ? `${demoOccupant.occupant} · ${propertyName(properties, demoOccupant.prop)} · Room ${demoOccupant.room}`
                : "Track occupant issues from submission through verified resolution."}
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            {role === "admin" && (
              <>
                <button className={control} onClick={() => switchRole("staff")}>
                  Staff preview
                </button>
                <button
                  className={primary}
                  onClick={() => switchRole("occupant")}
                >
                  Occupant portal preview <Mark type="arrow" size={16} />
                </button>
              </>
            )}
            {role === "staff" && (
              <>
                <Filter
                  name="Preview staff member"
                  value={staff}
                  options={staffNames.map((n) => [n, n])}
                  change={(v) => {
                    setStaff(v);
                    setActive(undefined);
                  }}
                />
                <button className={control} onClick={() => switchRole("admin")}>
                  Return to admin
                </button>
              </>
            )}
            {role === "occupant" && !form && (
              <button
                className={primary}
                onClick={() => {
                  setForm(true);
                  setReference("");
                }}
              >
                <Mark type="plus" size={16} />
                Raise complaint
              </button>
            )}
          </div>
        </header>
      )}
      {reference && (
        <p
          role="status"
          className="rounded-lg bg-[#e4f6ee] px-4 py-3 text-sm text-teal"
        >
          <strong>Complaint submitted:</strong> {reference} · Status at
          submission: New
        </p>
      )}
      {current && (
        <TicketDetail
          key={`${role}-${current.id}`}
          complaint={current}
          properties={properties}
          role={role}
          staff={staff}
          update={update}
          back={() => {
            setActive(undefined);
            setReference("");
            window.scrollTo({ top: 0, behavior: "instant" });
          }}
        />
      )}
      {role !== "occupant" && (
        <div hidden={!!current} className="space-y-[18px]">
          <ComplaintList
            key={role}
            complaints={visible}
            properties={properties}
            defaultProperty={defaultProperty}
            onOpen={open}
          />
        </div>
      )}
      {!current &&
        role === "occupant" &&
        (form ? (
          <ComplaintForm
            properties={properties}
            back={() => setForm(false)}
            create={(c) => {
              const id = create(c);
              setReference(id);
              open(id);
            }}
          />
        ) : (
          <section
            className={`${card} px-4 py-2 sm:px-5`}
            aria-label="My submitted complaints"
          >
            {visible.length ? (
              visible.map((c) => (
                <button
                  key={c.id}
                  className="flex min-h-16 w-full flex-wrap items-center gap-3 border-b border-line py-3 text-left last:border-0 hover:bg-canvas"
                  onClick={() => open(c.id)}
                >
                  <span className="min-w-[145px] flex-1">
                    <strong className="block text-sm">{c.title}</strong>
                    <span className="block text-sm text-muted">
                      {c.id} · {dateText(c.submitted)}
                    </span>
                  </span>
                  <StateBadge status={c.status} />
                  <Mark type="arrow" size={17} />
                </button>
              ))
            ) : (
              <p className="py-4 text-sm text-muted">
                You haven’t submitted a complaint yet.
              </p>
            )}
          </section>
        ))}
      <p className="text-sm text-muted">
        {role === "occupant"
          ? "Occupant demo · Shows Priya’s sample complaints only."
          : "Complaint workspace demo with sample data."}{" "}
        Changes stay in this browser tab until refresh.
      </p>
    </>
  );
}
