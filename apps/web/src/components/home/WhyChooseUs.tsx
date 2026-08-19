const REASONS = [
  {
    title: "40+ Point Inspection",
    description: "Every device is checked for battery health, display, cameras, Face ID, and more.",
  },
  {
    title: "Transparent Condition Grading",
    description: "We publish the exact inspection results — no surprises when your phone arrives.",
  },
  {
    title: "Real Warranty",
    description: "Every purchase includes a warranty period, backed by our store.",
  },
  {
    title: "iCloud & IMEI Verified",
    description: "We confirm every device is unlocked and free of activation lock before listing.",
  },
];

export function WhyChooseUs() {
  return (
    <section className="border-y border-border bg-surface">
      <div className="container-page py-14">
        <h2 className="text-xl font-semibold text-ink sm:text-2xl">Why Buy From Us</h2>
        <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {REASONS.map((reason) => (
            <div key={reason.title}>
              <p className="text-sm font-semibold text-ink">{reason.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{reason.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
