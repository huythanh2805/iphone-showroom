const GRADES = [
  { grade: "Like New", detail: "No visible wear, battery health 90%+" },
  { grade: "Excellent", detail: "Minimal signs of use, battery health 85%+" },
  { grade: "Good", detail: "Light wear consistent with normal use" },
  { grade: "Fair", detail: "Noticeable wear, fully functional, budget-friendly" },
];

export function ConditionSection() {
  return (
    <section className="container-page py-14">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
        <div>
          <h2 className="text-xl font-semibold text-ink sm:text-2xl">Every Grade, Clearly Defined</h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
            We grade every iPhone against a consistent checklist and publish the results on the product
            page — exterior condition, battery health, camera, Face ID, and more.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {GRADES.map((item) => (
            <div key={item.grade} className="rounded-card border border-border bg-surface p-4">
              <p className="text-sm font-semibold text-ink">{item.grade}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
