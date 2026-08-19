// Static curated testimonials — there is no review/rating system in the data
// model (out of scope for v1; no order/account system to attach reviews to).
const TESTIMONIALS = [
  {
    quote: "The condition report matched the phone exactly. Battery health was even better than listed.",
    author: "Minh T.",
  },
  {
    quote: "Bought a Like New 15 Pro — you genuinely can't tell it's used. Great warranty too.",
    author: "Lan P.",
  },
  {
    quote: "Staff walked me through the inspection report in person before I paid. Very transparent.",
    author: "Huy N.",
  },
];

export function Reviews() {
  return (
    <section className="border-y border-border bg-surface">
      <div className="container-page py-14">
        <h2 className="text-xl font-semibold text-ink sm:text-2xl">What Customers Say</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-3">
          {TESTIMONIALS.map((testimonial) => (
            <blockquote key={testimonial.author} className="rounded-card border border-border bg-background p-5">
              <p className="text-sm leading-relaxed text-foreground">&ldquo;{testimonial.quote}&rdquo;</p>
              <footer className="mt-3 text-xs font-medium text-muted">— {testimonial.author}</footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
