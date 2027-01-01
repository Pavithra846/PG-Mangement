import type { ReactNode } from "react";

export const POLICY_PDF_URL = "/policies/house-policies.pdf";

export function openPolicies() {
  const policyWindow = window.open(
    POLICY_PDF_URL,
    "_blank",
    "noopener,noreferrer",
  );

  if (policyWindow) {
    policyWindow.opener = null;
  }
}

type IconName = "back" | "home" | "building" | "document";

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
    home: (
      <>
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V21h14V9.5" />
        <path d="M9 21v-7h6v7" />
      </>
    ),
    building: (
      <>
        <path d="M4 21V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16" />
        <path d="M8 7h.01M12 7h.01M16 7h.01M8 11h.01M12 11h.01M16 11h.01M9 21v-6h6v6" />
      </>
    ),
    document: (
      <>
        <path d="M7 3h7l4 4v14H7z" />
        <path d="M14 3v5h5M10 12h5M10 16h5" />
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

function RoomIllustration() {
  return (
    <div
      aria-label="Room B-203"
      role="img"
      className="relative h-[220px] overflow-hidden rounded-xl bg-[#dce8f1]"
    >
      <div className="absolute inset-x-0 top-0 h-[96px] bg-[#eef5f9]" />

      <div className="absolute left-8 top-7 h-[82px] w-[104px] border-4 border-white bg-[#b9d9e9]">
        <div className="absolute inset-y-0 left-1/2 w-px bg-white" />
        <div className="absolute inset-x-0 top-1/2 h-px bg-white" />
      </div>

      <div className="absolute inset-x-0 bottom-0 h-[88px] bg-[#c7c1b7]" />

      <div className="absolute bottom-10 left-7 h-12 w-[118px] rounded-t-md bg-[#4d89b8]" />
      <div className="absolute bottom-10 right-7 h-12 w-[118px] rounded-t-md bg-[#4d89b8]" />

      <div className="absolute bottom-6 left-6 h-5 w-[130px] rounded-b-md bg-[#315f82]" />
      <div className="absolute right-6 bottom-6 h-5 w-[130px] rounded-b-md bg-[#315f82]" />

      <div className="absolute bottom-0 left-1/2 h-[70px] w-px bg-[#a39a8d]" />
    </div>
  );
}

export default function TenantRoomDetailsPage({
  onBack,
}: {
  onBack: () => void;
}) {
  const roomDetails = [
    ["Room Number", "B-203"],
    ["Block", "B Block"],
    ["Phone Number", "+91 98765 43210"],
    ["Room Type", "Non-AC"],
    ["Sharing Type", "5 Sharing"],
    ["Rent Amount", "₹6,500 / month"],
  ];

  return (
    <section aria-labelledby="room-details-title" className="space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-brand hover:bg-[#efecff] hover:px-2"
      >
        <Icon name="back" size={17} />
        Back to Dashboard
      </button>

      <article className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_2px_5px_#192c4e05]">
        <div className="border-b border-line px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-[#efecff] text-brand">
              <Icon name="home" size={21} />
            </span>

            <div>
              <h1
                id="room-details-title"
                className="text-xl font-extrabold tracking-[-0.02em] sm:text-2xl"
              >
                Room Details
              </h1>
              <p className="mt-0.5 text-sm text-muted">
                Your assigned room information
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(260px,0.8fr)_minmax(0,1.2fr)]">
          <RoomIllustration />

          <dl className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">
            {roomDetails.map(([label, value]) => (
              <div key={label} className="min-w-0 bg-white px-4 py-4 sm:px-5">
                <dt className="text-xs font-medium text-muted">{label}</dt>
                <dd className="mt-1 break-words text-sm font-bold text-ink">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="border-t border-line bg-[#fafbfe] px-5 py-5 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#efecff] text-brand">
                <Icon name="document" size={19} />
              </span>

              <div>
                <h2 className="text-sm font-bold">PG Policies</h2>
                <p className="mt-1 text-xs text-muted">
                  View the current house rules and accommodation policies.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={openPolicies}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-[#3828ad]"
            >
              <Icon name="building" size={17} />
              View Policies
            </button>
          </div>
        </div>
      </article>
    </section>
  );
}
