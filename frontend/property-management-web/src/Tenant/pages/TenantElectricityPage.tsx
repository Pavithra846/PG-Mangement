import { useRef, useState, type FormEvent, type ReactNode } from "react";

type IconName = "back" | "bolt" | "camera" | "check" | "clock" | "alert";

type MeterStatus =
  | "No Request"
  | "Requested"
  | "Awaiting Verification"
  | "Rejected"
  | "Verified";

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
    camera: (
      <>
        <path d="M4 7h4l2-3h4l2 3h4a2 2 0 0 1 2 2v10H2V9a2 2 0 0 1 2-2Z" />
        <circle cx="12" cy="13" r="3.5" />
      </>
    ),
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

const statusStyles: Record<MeterStatus, string> = {
  "No Request": "bg-[#edf1f7] text-muted",
  Requested: "bg-[#eaf1ff] text-[#315ba3]",
  "Awaiting Verification": "bg-[#fff1dc] text-[#895215]",
  Rejected: "bg-[#ffe8e9] text-[#a32133]",
  Verified: "bg-[#e4f6ee] text-[#116652]",
};

export default function TenantElectricityPage({
  onBack,
  onViewHistory,
}: {
  onBack: () => void;
  onViewHistory: () => void;
}) {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [meterStatus, setMeterStatus] = useState<MeterStatus>("Requested");
  const [meterPhoto, setMeterPhoto] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [error, setError] = useState("");

  const canUseCamera =
    meterStatus === "Requested" || meterStatus === "Rejected";
  const isLocked = meterStatus === "Awaiting Verification";
  const isVerified = meterStatus === "Verified";

  const selectMeterPhoto = (file: File | undefined) => {
    if (!file) return;

    setMeterPhoto(file);
    setPreviewUrl(URL.createObjectURL(file));
    setError("");
  };

  const submitMeterReading = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!meterPhoto) {
      setError("Capture a clear photo of the electricity meter.");
      return;
    }

    setError("");
    setMeterStatus("Awaiting Verification");
  };

  const statusIcon =
    meterStatus === "Verified"
      ? "check"
      : meterStatus === "Rejected"
        ? "alert"
        : meterStatus === "Awaiting Verification"
          ? "clock"
          : "bolt";

  return (
    <section aria-labelledby="electricity-title" className="space-y-5">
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
            <span className="grid size-11 place-items-center rounded-xl bg-[#eaf1ff] text-[#315ba3]">
              <Icon name="bolt" size={21} />
            </span>

            <div>
              <h1
                id="electricity-title"
                className="text-xl font-extrabold tracking-[-0.02em] sm:text-2xl"
              >
                Electricity
              </h1>
              <p className="mt-0.5 text-sm text-muted">
                Submit and track your electricity meter reading
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <div
            className={`flex items-start gap-3 rounded-xl p-4 ${statusStyles[meterStatus]}`}
          >
            <Icon name={statusIcon} size={21} className="shrink-0" />
            <div>
              <p className="text-sm font-bold">{meterStatus}</p>
              <p className="mt-1 text-xs">
                {meterStatus === "No Request"
                  ? "Wait for the admin to send a meter reading request."
                  : meterStatus === "Requested"
                    ? "The admin has requested a meter reading photo."
                    : meterStatus === "Awaiting Verification"
                      ? "Your meter photo is awaiting admin verification."
                      : meterStatus === "Rejected"
                        ? "The submitted reading was rejected. Capture and submit a new photo."
                        : "Your meter reading has been verified."}
              </p>
            </div>
          </div>

          {isVerified && (
            <div className="mt-5 rounded-xl border border-[#bde7d5] bg-[#e4f6ee] p-5">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-white text-[#116652]">
                  <Icon name="check" size={21} />
                </span>
                <div>
                  <p className="text-sm font-bold text-[#116652]">
                    Reading verified
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Editing is disabled because the reading is approved.
                  </p>
                </div>
              </div>
            </div>
          )}

          {isLocked && (
            <div className="mt-5 rounded-xl bg-[#fff1dc] p-5">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-white text-[#895215]">
                  <Icon name="clock" size={21} />
                </span>
                <div>
                  <p className="text-sm font-bold text-[#895215]">
                    Editing disabled
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    You cannot edit or resubmit while verification is pending.
                  </p>
                </div>
              </div>
            </div>
          )}

          {canUseCamera && (
            <form onSubmit={submitMeterReading} className="mt-6">
              {error && (
                <div
                  role="alert"
                  className="mb-5 rounded-xl border border-[#f1c2c7] bg-[#ffe8e9] p-4 text-sm font-medium text-[#a32133]"
                >
                  {error}
                </div>
              )}

              {previewUrl && (
                <div className="mb-5 overflow-hidden rounded-xl border border-line bg-[#edf1f7]">
                  <img
                    src={previewUrl}
                    alt="Captured electricity meter"
                    className="max-h-[420px] w-full object-contain"
                  />
                </div>
              )}

              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(event) => selectMeterPhoto(event.target.files?.[0])}
                className="sr-only"
              />

              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="flex min-h-[112px] w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#bdc8db] bg-[#fafbfe] px-4 text-sm font-semibold text-brand hover:border-brand hover:bg-[#f8f7ff]"
              >
                <Icon name="camera" size={30} />
                {meterPhoto ? "Retake Meter Photo" : "Open Camera"}
              </button>

              <p className="mt-2 text-center text-xs text-muted">
                Camera access is required. Gallery upload is unavailable.
              </p>

              <button
                type="submit"
                className="mt-5 min-h-11 w-full rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-[#3828ad]"
              >
                {meterStatus === "Rejected"
                  ? "Resubmit Meter Photo"
                  : "Submit Meter Photo"}
              </button>
            </form>
          )}
        </div>
      </article>
    </section>
  );
}
