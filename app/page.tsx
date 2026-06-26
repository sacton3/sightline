import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Nav */}
      <header className="px-8 py-5 flex items-center justify-between border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M2 13L5 5L8 10L11 7L14 13H2Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="text-base font-bold text-ink-900">Sightline</span>
        </div>
        <Link
          href="/app"
          className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
        >
          Open workspace →
        </Link>
      </header>

      {/* Hero */}
      <main className="flex-1 flex items-center justify-center px-8 py-20">
        <div className="text-center max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-pill mb-6">
            Property Inspection Platform
          </div>
          <h1 className="text-5xl font-bold text-ink-900 leading-tight mb-6">
            Defensible condition reports,<br />
            <span className="text-indigo-600">built for property managers.</span>
          </h1>
          <p className="text-lg text-ink-500 mb-10 leading-relaxed">
            Sightline turns field walkthroughs into professional, court-ready condition
            reports — with an airtight audit trail from template to charge.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link
              href="/app"
              className="inline-flex items-center justify-center gap-2 h-[52px] px-8 text-[15px] font-bold text-white rounded-btn transition-colors hover:bg-indigo-700"
              style={{ backgroundColor: "#3b38c9", boxShadow: "0 12px 24px -10px #3b38c9" }}
            >
              Open workspace
            </Link>
            <Link
              href="/app/inspections/insp-01/report"
              className="inline-flex items-center justify-center gap-2 h-[52px] px-8 text-[15px] font-semibold text-ink-700 rounded-btn border border-border hover:bg-surface transition-colors"
            >
              View sample report
            </Link>
          </div>
        </div>
      </main>

      {/* Feature callouts */}
      <section className="border-t border-border px-8 py-12 bg-surface">
        <div className="max-w-4xl mx-auto grid grid-cols-3 gap-8">
          {[
            {
              title: "Template-driven",
              desc: "Author rooms, items, and priced repair options in the web app. Prices snapshot into each inspection — templates never retroactively change completed reports.",
            },
            {
              title: "Two-role workflow",
              desc: "Inspector captures conditions in the field. Administrator selects repairs and charges in the office. One person can fill both roles solo.",
            },
            {
              title: "Court-grade reports",
              desc: "Reports are derived 1:1 from inspection type. Charge-back reports show evidence, conditions, and itemized charges. Tenant copies hide financials.",
            },
          ].map((f) => (
            <div key={f.title}>
              <div className="text-sm font-bold text-ink-900 mb-2">{f.title}</div>
              <div className="text-sm text-ink-500 leading-relaxed">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
