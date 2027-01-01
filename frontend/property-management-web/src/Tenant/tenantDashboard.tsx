import { useEffect, useState, type ReactNode } from "react";
import TenantRoomDetailsPage, {
  openPolicies,
} from "./pages/TenantRoomDetailsPage";
import TenantMaintenanceRequestPage from "./pages/TenantMaintenanceRequestPage";
import TenantRentPaymentsPage from "./pages/TenantRentPaymentsPage";
import TenantElectricityPage from "./pages/TenantElectricityPage";
import TenantElectricityHistoryPage from "./pages/TenantElectricityHistoryPage";

type IconName =
  | "home"
  | "bed"
  | "wallet"
  | "bolt"
  | "message"
  | "megaphone"
  | "user"
  | "bell"
  | "exit"
  | "chevron"
  | "menu"
  | "close"
  | "arrow"
  | "camera"
  | "tool"
  | "building"
  | "check";

type NavigationItem = {
  label: string;
  icon: IconName;
};

const desktopNavigation: NavigationItem[] = [
  { label: "Dashboard", icon: "home" },
  { label: "My Room", icon: "bed" },
  { label: "My Rent & Payments", icon: "wallet" },
  { label: "Electricity", icon: "bolt" },
  { label: "Complaints & Requests", icon: "message" },
  { label: "Announcements", icon: "megaphone" },
  { label: "My Profile", icon: "user" },
];

const mobileNavigation: NavigationItem[] = [
  { label: "Home", icon: "home" },
  { label: "My Room", icon: "bed" },
  { label: "Payments", icon: "wallet" },
  { label: "Electricity", icon: "bolt" },
  { label: "Profile", icon: "user" },
];

const iconPaths: Record<IconName, ReactNode> = {
  home: (
    <>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V21h14V9.5" />
      <path d="M9 21v-7h6v7" />
    </>
  ),
  bed: (
    <>
      <path d="M3 18v-7" />
      <path d="M21 18v-5a2 2 0 0 0-2-2H3" />
      <path d="M3 15h18" />
      <path d="M6 11V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3" />
    </>
  ),
  wallet: (
    <>
      <path d="M4 6h14a2 2 0 0 1 2 2v11H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z" />
      <path d="M4 6V5a2 2 0 0 1 2-2h12" />
      <path d="M20 11h-5a2 2 0 0 0 0 4h5" />
    </>
  ),
  bolt: <path d="m13 2-8 12h7l-1 8 8-12h-7l1-8Z" />,
  message: (
    <>
      <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9.5 9.5 0 0 1-4-.9L3 21l1.9-5.5a9.5 9.5 0 0 1-.9-4A8.5 8.5 0 0 1 12.5 3 8.5 8.5 0 0 1 21 11.5Z" />
      <path d="M8 12h.01M12.5 12h.01M17 12h.01" />
    </>
  ),
  megaphone: (
    <>
      <path d="M3 11v3l13 4V7L3 11Z" />
      <path d="m16 9 4-2v10l-4-2" />
      <path d="M6 14l2 6h3l-2-5" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21h4" />
    </>
  ),
  exit: (
    <>
      <path d="M10 17l5-5-5-5" />
      <path d="M15 12H3" />
      <path d="M13 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" />
    </>
  ),
  chevron: <path d="m9 18 6-6-6-6" />,
  menu: (
    <>
      <path d="M4 6h16" />
      <path d="M4 12h16" />
      <path d="M4 18h16" />
    </>
  ),
  close: (
    <>
      <path d="m6 6 12 12" />
      <path d="M18 6 6 18" />
    </>
  ),
  arrow: (
    <>
      <path d="M4 12h15" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
  camera: (
    <>
      <path d="M4 7h4l2-3h4l2 3h4a2 2 0 0 1 2 2v10H2V9a2 2 0 0 1 2-2Z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  tool: (
    <>
      <path d="M14.5 6.5 18 3a6 6 0 0 0-7.2 7.2L4 17a2.8 2.8 0 0 0 4 4l6.8-6.8A6 6 0 0 0 22 7l-3.5 3.5" />
    </>
  ),
  building: (
    <>
      <path d="M4 21V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16" />
      <path d="M8 7h.01M12 7h.01M16 7h.01M8 11h.01M12 11h.01M16 11h.01M9 21v-6h6v6" />
    </>
  ),
  check: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 2.5 2.5L16 9" />
    </>
  ),
};

function Icon({
  name,
  size = 18,
  className = "",
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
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
      {iconPaths[name]}
    </svg>
  );
}

function Brand() {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-[#6250df] text-white shadow-[inset_0_0_0_1px_#ffffff24]">
        <Icon name="home" size={20} />
      </span>
      <span className="truncate text-[19px] font-bold tracking-[-0.055em] text-white">
        PG Management
      </span>
    </div>
  );
}

function TenantNavigation({
  activeItem,
  onNavigate,
}: {
  activeItem: string;
  onNavigate: (label: string) => void;
}) {
  return (
    <nav aria-label="Tenant navigation" className="space-y-1">
      {desktopNavigation.map((item) => {
        const active = item.label === activeItem;

        return (
          <button
            type="button"
            key={item.label}
            aria-current={active ? "page" : undefined}
            onClick={() => onNavigate(item.label)}
            className={`flex min-h-11 w-full items-center gap-2.5 rounded-lg px-3 text-left text-sm font-medium ${
              active
                ? "bg-[#4636bd] text-white"
                : "text-[#d1d9ed] hover:bg-[#22324e] hover:text-white"
            }`}
          >
            <Icon name={item.icon} size={17} className="shrink-0" />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

function SummaryCard({
  label,
  value,
  icon,
  iconClass,
}: {
  label: string;
  value: string;
  icon: IconName;
  iconClass: string;
}) {
  return (
    <article className="flex min-h-[104px] items-center gap-3 rounded-2xl border border-line bg-white px-4 py-4 shadow-[0_2px_5px_#192c4e05]">
      <span
        className={`grid size-11 shrink-0 place-items-center rounded-full ${iconClass}`}
      >
        <Icon name={icon} size={21} />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted">{label}</p>
        <p className="mt-1 truncate text-lg font-extrabold">{value}</p>
      </div>
    </article>
  );
}

function RoomIllustration() {
  return (
    <div
      aria-label="Room B-203"
      role="img"
      className="relative h-[150px] overflow-hidden rounded-xl bg-[#dce8f1]"
    >
      <div className="absolute inset-x-0 top-0 h-[72px] bg-[#eef5f9]" />
      <div className="absolute left-6 top-5 h-14 w-20 border-4 border-white bg-[#b9d9e9]">
        <div className="absolute inset-y-0 left-1/2 w-px bg-white" />
      </div>
      <div className="absolute bottom-0 left-0 h-16 w-full bg-[#c7c1b7]" />
      <div className="absolute bottom-8 left-5 h-8 w-[92px] rounded-t-md bg-[#4d89b8]" />
      <div className="absolute bottom-8 right-5 h-8 w-[92px] rounded-t-md bg-[#4d89b8]" />
      <div className="absolute bottom-5 left-4 h-4 w-[98px] rounded-b-md bg-[#315f82]" />
      <div className="absolute right-4 bottom-5 h-4 w-[98px] rounded-b-md bg-[#315f82]" />
      <div className="absolute bottom-0 left-1/2 h-12 w-px bg-[#a39a8d]" />
    </div>
  );
}

function RoomDetailsCard({
  onViewDetails,
  onViewPolicies,
}: {
  onViewDetails: () => void;
  onViewPolicies: () => void;
}) {
  return (
    <article className="min-w-0 rounded-2xl border border-line bg-white p-4 shadow-[0_2px_5px_#192c4e05] sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-lg bg-[#efecff] text-brand">
            <Icon name="home" size={19} />
          </span>
          <h2 className="text-base font-bold">Your Room</h2>
        </div>

        <button
          type="button"
          onClick={onViewDetails}
          className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:text-[#3828ad]"
        >
          View Details
          <Icon name="arrow" size={16} />
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-[160px_minmax(0,1fr)]">
        <RoomIllustration />

        <dl className="grid content-center grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
          <dt className="text-muted">Room No</dt>
          <dd className="font-semibold">B-203</dd>
          <dt className="text-muted">Block</dt>
          <dd className="font-semibold">B Block</dd>
          <dt className="text-muted">Sharing Type</dt>
          <dd className="font-semibold">5 Sharing</dd>
          <dt className="text-muted">Room Type</dt>
          <dd className="font-semibold">Non-AC</dd>
          <dt className="text-muted">Rent Amount</dt>
          <dd className="font-semibold">₹6,500 / month</dd>
          <dt className="text-muted">Phone No</dt>
          <dd className="font-semibold">+91 98765 43210</dd>
        </dl>
      </div>

      <button
        type="button"
        onClick={onViewPolicies}
        className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-line bg-white text-sm font-semibold text-brand hover:bg-[#f2f3ff]"
      >
        <Icon name="building" size={17} />
        View Policies
      </button>
    </article>
  );
}

function TenantOverview({
  onViewDetails,
  onViewPolicies,
  onMaintenanceRequest,
  onRentPayments,
  onElectricity,
  onElectricityHistory,
}: {
  onViewDetails: () => void;
  onViewPolicies: () => void;
  onMaintenanceRequest: () => void;
  onRentPayments: () => void;
  onElectricity: () => void;
  onElectricityHistory: () => void;
}) {
  return (
    <div className="space-y-5">
      <section
        aria-label="Tenant status summary"
        className="grid grid-cols-2 gap-3 lg:grid-cols-4"
      >
        <SummaryCard
          label="Room"
          value="B-203"
          icon="bed"
          iconClass="bg-[#efecff] text-brand"
        />
        <SummaryCard
          label="Rent Status"
          value="Pending"
          icon="wallet"
          iconClass="bg-[#fff1dc] text-[#cf7a20]"
        />
        <SummaryCard
          label="Electricity Status"
          value="Pending"
          icon="bolt"
          iconClass="bg-[#eaf1ff] text-[#315ba3]"
        />
        <SummaryCard
          label="Complaints"
          value="0"
          icon="message"
          iconClass="bg-[#e4f6ee] text-[#116652]"
        />
      </section>

      <section className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(340px,0.65fr)]">
        <RoomDetailsCard
          onViewDetails={onViewDetails}
          onViewPolicies={onViewPolicies}
        />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
          <button
            type="button"
            onClick={onMaintenanceRequest}
            className="flex min-h-[82px] items-center gap-3 rounded-2xl border border-line bg-white p-4 text-left shadow-[0_2px_5px_#192c4e05] hover:bg-[#fafaff]"
          >
            <span className="grid size-11 place-items-center rounded-full bg-[#efecff] text-brand">
              <Icon name="tool" size={21} />
            </span>
            <span className="flex-1">
              <span className="block text-sm font-bold">
                Maintenance Request
              </span>
            </span>
            <Icon name="chevron" size={17} className="text-muted" />
          </button>

          <button
            type="button"
            onClick={onRentPayments}
            className="flex min-h-[82px] items-center gap-3 rounded-2xl border border-line bg-white p-4 text-left shadow-[0_2px_5px_#192c4e05] hover:bg-[#fafaff]"
          >
            <span className="grid size-11 place-items-center rounded-full bg-[#efecff] text-brand">
              <Icon name="wallet" size={21} />
            </span>
            <span className="flex-1">
              <span className="block text-sm font-bold">
                My Rent & Payments
              </span>
            </span>
            <Icon name="chevron" size={17} className="text-muted" />
          </button>

          <button
            type="button"
            onClick={onElectricity}
            className="flex min-h-[82px] items-center gap-3 rounded-2xl border border-line bg-white p-4 text-left shadow-[0_2px_5px_#192c4e05] hover:bg-[#fafaff]"
          >
            <span className="grid size-11 place-items-center rounded-full bg-[#fff1dc] text-[#cf7a20]">
              <Icon name="bolt" size={21} />
            </span>
            <span className="flex-1">
              <span className="block text-sm font-bold">Electricity</span>
            </span>
            <Icon name="chevron" size={17} className="text-muted" />
          </button>

          <button
            type="button"
            className="flex min-h-[82px] items-center gap-3 rounded-2xl border border-line bg-white p-4 text-left shadow-[0_2px_5px_#192c4e05] hover:bg-[#fafaff]"
          >
            <span className="grid size-11 place-items-center rounded-full bg-[#efecff] text-brand">
              <Icon name="megaphone" size={21} />
            </span>
            <span className="flex-1">
              <span className="block text-sm font-bold">Announcements</span>
            </span>
            <Icon name="chevron" size={17} className="text-muted" />
          </button>
        </div>
      </section>

      <section className="grid gap-5 xl:grid-cols-3">
        <article className="rounded-2xl border border-line bg-white p-5 shadow-[0_2px_5px_#192c4e05]">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Icon name="megaphone" size={19} className="text-brand" />
              Recent Updates
            </h2>
            <button type="button" className="text-sm font-semibold text-brand">
              View All
            </button>
          </div>

          <div className="space-y-5">
            <div className="flex gap-3">
              <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand" />
              <div>
                <p className="text-sm font-semibold">
                  Maintenance work scheduled
                </p>
                <p className="mt-1 text-xs text-muted">
                  Will be done on Jan 5, 2027
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand" />
              <div>
                <p className="text-sm font-semibold">
                  Electricity meter request sent
                </p>
                <p className="mt-1 text-xs text-muted">
                  Awaiting your photo submission
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand" />
              <div>
                <p className="text-sm font-semibold">Rent due reminder</p>
                <p className="mt-1 text-xs text-muted">
                  Please clear your pending rent.
                </p>
              </div>
            </div>
          </div>
        </article>

        <article className="rounded-2xl border border-line bg-white p-5 shadow-[0_2px_5px_#192c4e05]">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Icon name="wallet" size={19} className="text-brand" />
              Payments Overview
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted">Rent (Jan 2027)</p>
              <p className="mt-1 text-xl font-extrabold">₹6,500</p>
            </div>
            <div>
              <p className="text-xs text-muted">Electricity Bill</p>
              <p className="mt-1 text-sm font-bold">Not Calculated</p>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <span className="rounded-full bg-[#fff1dc] px-3 py-1 text-xs font-semibold text-[#895215]">
              Pending
            </span>
            <span className="rounded-full bg-[#edf1f7] px-3 py-1 text-xs font-semibold text-muted">
              Unavailable
            </span>
          </div>

          <button
            type="button"
            className="mt-5 min-h-10 w-full rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-[#3828ad]"
          >
            Pay Now
          </button>
        </article>

        <article className="rounded-2xl border border-line bg-white p-5 shadow-[0_2px_5px_#192c4e05]">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Icon name="bolt" size={19} className="text-[#315ba3]" />
              Electricity Status
            </h2>
            <button
              type="button"
              onClick={onElectricityHistory}
              className="text-sm font-semibold text-brand"
            >
              View History
            </button>
          </div>

          <div className="rounded-xl bg-[#eaf1ff] p-4">
            <p className="text-sm font-semibold">
              Waiting for electricity meter request
            </p>
            <p className="mt-1 text-xs text-muted">From admin</p>
          </div>

          <div className="mt-5 flex min-h-[92px] items-center justify-center rounded-xl bg-[#edf1f7] text-muted">
            <div className="text-center">
              <Icon name="camera" size={31} className="mx-auto" />
              <p className="mt-2 text-xs">No upload option at the moment</p>
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}

export default function TenantDashboard() {
  const [activeItem, setActiveItem] = useState("Dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const hash = window.location.hash.toLowerCase();
  const roomRoute = hash === "#/tenant/room";
  const maintenanceRoute = hash === "#/tenant/maintenance";
  const paymentsRoute = hash === "#/tenant/payments";
  const electricityRoute = hash === "#/tenant/electricity";
  const electricityHistoryRoute = hash === "#/tenant/electricity-history";

  useEffect(() => {
    const syncRoute = () => {
      const hash = window.location.hash.toLowerCase();

      if (hash === "#/tenant/room") {
        setActiveItem("My Room");
        return;
      }

      if (hash === "#/tenant/maintenance") {
        setActiveItem("Complaints & Requests");
        return;
      }
      if (hash === "#/tenant/payments") {
        setActiveItem("My Rent & Payments");
        return;
      }
      if (hash === "#/tenant/electricity") {
        setActiveItem("Electricity");
        return;
      }
      if (hash === "#/tenant/electricity-history") {
        setActiveItem("Electricity");
        return;
      }
      setActiveItem("Dashboard");
    };

    syncRoute();
    window.addEventListener("hashchange", syncRoute);

    return () => window.removeEventListener("hashchange", syncRoute);
  }, []);

  const navigate = (label: string) => {
    setMobileMenuOpen(false);

    if (label === "My Room") {
      window.location.hash = "#/tenant/room";
      setActiveItem("My Room");
      return;
    }
    if (label === "Complaints & Requests") {
      window.location.hash = "#/tenant/maintenance";
      setActiveItem("Complaints & Requests");
      return;
    }
    if (label === "My Rent & Payments") {
      window.location.hash = "#/tenant/payments";
      setActiveItem("My Rent & Payments");
      return;
    }
    if (label === "Electricity") {
      window.location.hash = "#/tenant/electricity";
      setActiveItem("Electricity");
      return;
    }
    if (label === "Electricity History") {
      window.location.hash = "#/tenant/electricity-history";
      setActiveItem("Electricity");
      return;
    }
    if (label === "Dashboard" || label === "Home") {
      window.location.hash = "#/tenant";
      setActiveItem("Dashboard");
      return;
    }

    setActiveItem(label);
  };

  return (
    <div className="min-h-dvh bg-canvas text-ink lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
      <a
        href="#tenant-main"
        className="sr-only z-50 rounded bg-white p-3 focus:not-sr-only focus:fixed focus:left-2 focus:top-2"
      >
        Skip to tenant dashboard
      </a>

      <aside
        className={`${mobileMenuOpen ? "block" : "hidden"} absolute inset-x-0 top-[70px] z-40 max-h-[calc(100dvh-70px)] overflow-y-auto border-b border-[#27334b] bg-navy text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:max-h-none lg:flex-col lg:border-0`}
        aria-label="Tenant sidebar"
      >
        <div className="hidden h-[70px] shrink-0 items-center gap-3 border-b border-[#28344b] px-5 lg:flex">
          <Brand />
        </div>

        <div className="flex flex-col px-3 pt-4 pb-2">
          <TenantNavigation activeItem={activeItem} onNavigate={navigate} />
        </div>

        <div className="mt-auto pt-6">
          <button
            type="button"
            onClick={() => setActiveItem("Logout")}
            className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-[#d1d9ed] hover:bg-[#22324e] hover:text-white"
          >
            <Icon name="exit" size={18} />
            Logout
          </button>
        </div>
      </aside>

      <div className="min-w-0 pb-[76px] lg:pb-0">
        <header className="sticky top-0 z-30 flex min-h-[70px] items-center justify-between gap-3 border-b border-line bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 lg:hidden">
            <button
              type="button"
              aria-label={
                mobileMenuOpen ? "Close navigation" : "Open navigation"
              }
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="grid size-11 place-items-center rounded-xl border border-line bg-white text-brand"
            >
              <Icon name={mobileMenuOpen ? "close" : "menu"} size={20} />
            </button>

            <span className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-lg bg-brand text-white">
                <Icon name="home" size={18} />
              </span>
              <span className="text-sm font-semibold">PG Management</span>
            </span>
          </div>

          <div className="hidden items-center gap-2 text-sm lg:flex">
            <span className="text-muted">Tenant workspace</span>
            <Icon name="chevron" size={14} className="text-muted" />
            <span className="font-semibold">{activeItem}</span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              aria-label="Notifications"
              className="relative grid size-11 place-items-center rounded-xl border border-line bg-white text-muted hover:bg-canvas"
            >
              <Icon name="bell" size={19} />
              <span className="absolute right-2.5 top-2.5 size-2 rounded-full border-2 border-white bg-brand" />
            </button>

            <button
              type="button"
              aria-label="Open tenant profile"
              className="flex min-h-11 items-center gap-2 rounded-xl px-1.5 text-left hover:bg-canvas"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#eae5ff] text-sm font-bold text-brand">
                P
              </span>
              <span className="hidden sm:block">
                <span className="block text-sm font-bold">Pavi</span>
                <span className="block text-xs text-muted">Tenant</span>
              </span>
            </button>
          </div>
        </header>

        <main id="tenant-main" className="p-4 sm:p-6 lg:p-8">
          <section
            aria-labelledby="tenant-welcome-title"
            className="mb-5 rounded-2xl border border-line bg-white px-5 py-5 shadow-[0_2px_5px_#192c4e05] sm:px-6 sm:py-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1
                  id="tenant-welcome-title"
                  className="text-2xl font-extrabold tracking-[-0.025em] sm:text-[28px]"
                >
                  Welcome, Pavi!
                  <span aria-hidden="true" className="ml-2 text-xl">
                    👋
                  </span>
                </h1>
                <p className="mt-1 text-sm text-muted">
                  Have a great stay at our PG!
                </p>
              </div>

              <div
                aria-hidden="true"
                className="hidden h-16 w-24 shrink-0 place-items-center rounded-xl bg-[#f1efff] text-brand sm:grid"
              >
                <Icon name="home" size={34} />
              </div>
            </div>
          </section>
          {roomRoute ? (
            <TenantRoomDetailsPage onBack={() => navigate("Dashboard")} />
          ) : maintenanceRoute ? (
            <TenantMaintenanceRequestPage
              onBack={() => navigate("Dashboard")}
            />
          ) : paymentsRoute ? (
            <TenantRentPaymentsPage onBack={() => navigate("Dashboard")} />
          ) : electricityHistoryRoute ? (
            <TenantElectricityHistoryPage
              onBack={() => navigate("Electricity")}
            />
          ) : electricityRoute ? (
            <TenantElectricityPage
              onBack={() => navigate("Dashboard")}
              onViewHistory={() => navigate("Electricity History")}
            />
          ) : (
            <TenantOverview
              onViewDetails={() => navigate("My Room")}
              onViewPolicies={openPolicies}
              onMaintenanceRequest={() => navigate("Complaints & Requests")}
              onRentPayments={() => navigate("My Rent & Payments")}
              onElectricity={() => navigate("Electricity")}
              onElectricityHistory={() => navigate("Electricity History")}
            />
          )}
        </main>
      </div>

      <nav
        aria-label="Mobile tenant navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-white px-1 pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {mobileNavigation.map((item) => {
          const active =
            activeItem === item.label ||
            (activeItem === "Dashboard" && item.label === "Home");

          return (
            <button
              type="button"
              key={item.label}
              aria-current={active ? "page" : undefined}
              onClick={() => navigate(item.label)}
              className={`flex min-h-[68px] flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium ${
                active ? "text-brand" : "text-muted"
              }`}
            >
              <span
                className={`grid size-8 place-items-center rounded-xl ${
                  active ? "bg-[#efecff]" : ""
                }`}
              >
                <Icon name={item.icon} size={18} />
              </span>
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
