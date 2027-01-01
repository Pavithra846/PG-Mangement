import { useState, type FormEvent, type ReactNode } from "react";

type IconName = "back" | "tool" | "camera" | "check";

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
    tool: (
      <path d="M14.5 6.5 18 3a6 6 0 0 0-7.2 7.2L4 17a2.8 2.8 0 0 0 4 4l6.8-6.8A6 6 0 0 0 22 7l-3.5 3.5" />
    ),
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

const fieldClass =
  "min-h-11 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink";

export default function TenantMaintenanceRequestPage({
  onBack,
}: {
  onBack: () => void;
}) {
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const submitRequest = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!category || description.trim().length < 10) {
      setError(
        "Select a category and enter a description with at least 10 characters.",
      );
      setSubmitted(false);
      return;
    }

    setError("");
    setSubmitted(true);
    setCategory("");
    setDescription("");
    setAttachment(null);
  };

  return (
    <section aria-labelledby="maintenance-title" className="space-y-5">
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
            <span className="grid size-11 place-items-center rounded-xl bg-[#fff1dc] text-[#cf7a20]">
              <Icon name="tool" size={21} />
            </span>

            <div>
              <h1
                id="maintenance-title"
                className="text-xl font-extrabold tracking-[-0.02em] sm:text-2xl"
              >
                Maintenance Request
              </h1>
              <p className="mt-0.5 text-sm text-muted">
                Raise a complaint about an issue in your room or PG.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={submitRequest} className="p-5 sm:p-6">
          {submitted && (
            <div
              role="status"
              className="mb-5 flex items-start gap-3 rounded-xl border border-[#bde7d5] bg-[#e4f6ee] p-4 text-[#116652]"
            >
              <Icon name="check" size={21} className="shrink-0" />
              <div>
                <p className="text-sm font-bold">Request submitted</p>
                <p className="mt-1 text-xs">
                  Your maintenance request has been recorded successfully.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-[#f1c2c7] bg-[#ffe8e9] p-4 text-sm font-medium text-[#a32133]"
            >
              {error}
            </div>
          )}

          <div className="grid gap-5">
            <div>
              <label
                htmlFor="category"
                className="mb-1.5 block text-sm font-semibold"
              >
                Category
              </label>
              <select
                id="category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className={fieldClass}
              >
                <option value="">Select category</option>
                <option value="Electrical">Electrical</option>
                <option value="Plumbing">Plumbing</option>
                <option value="Furniture">Furniture</option>
                <option value="Cleaning">Cleaning</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="description"
                className="mb-1.5 block text-sm font-semibold"
              >
                Description
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe the issue..."
                rows={5}
                className={`${fieldClass} min-h-[126px] resize-y py-3`}
              />
              <p className="mt-1.5 text-xs text-muted">
                Minimum 10 characters.
              </p>
            </div>

            <div>
              <label
                htmlFor="attachment"
                className="mb-1.5 block text-sm font-semibold"
              >
                Photo <span className="font-normal text-muted">(optional)</span>
              </label>

              <label
                htmlFor="attachment"
                className="flex min-h-[96px] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#bdc8db] bg-[#fafbfe] px-4 text-center text-sm text-muted hover:border-brand hover:bg-[#f8f7ff]"
              >
                <Icon name="camera" size={26} className="text-brand" />
                <span>
                  {attachment ? attachment.name : "Choose a photo of the issue"}
                </span>
              </label>

              <input
                id="attachment"
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(event) =>
                  setAttachment(event.target.files?.[0] ?? null)
                }
                className="sr-only"
              />
            </div>
          </div>

          <button
            type="submit"
            className="mt-6 min-h-11 w-full rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-[#3828ad]"
          >
            Submit Request
          </button>
        </form>
      </article>
    </section>
  );
}
