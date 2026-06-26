import { getPropertiesByOrg, getCurrentOrg } from "@/lib/data";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default async function PropertiesPage() {
  const org = await getCurrentOrg();
  const properties = await getPropertiesByOrg(org.id);

  return (
    <div className="max-w-4xl mx-auto px-8 py-10">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Properties</h1>
          <p className="text-sm text-ink-500 mt-1">Manage your rental units and buildings.</p>
        </div>
        <Button variant="primary" disabled>
          + Add Property
          {/* TODO(backend): property creation flow */}
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        {properties.map((prop) => (
          <Card key={prop.id}>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-card bg-indigo-50 flex items-center justify-center shrink-0">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#3b38c9" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="6" width="14" height="11" rx="1" />
                  <path d="M6 17v-5h6v5M9 6V3" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-ink-900">{prop.label}</div>
                <div className="text-xs text-ink-500 mt-0.5">{prop.address}</div>
                <div className="mt-1">
                  <span className="text-xs text-ink-500 bg-surface border border-border px-1.5 py-0.5 rounded-pill capitalize">
                    {prop.unitType}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
