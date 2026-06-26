import Link from "next/link";
import { getTemplatesByOrg, getCurrentOrg } from "@/lib/data";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { formatDateShort } from "@/lib/format";

export default async function TemplatesPage() {
  const org = await getCurrentOrg();
  const templates = await getTemplatesByOrg(org.id);

  return (
    <div className="max-w-4xl mx-auto px-8 py-10">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Templates</h1>
          <p className="text-sm text-ink-500 mt-1">
            Templates define the inspection structure and repair catalog.
          </p>
        </div>
        <Button variant="primary" disabled>
          + New Template
          {/* TODO(backend): create template flow */}
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        {templates.map((tmpl) => {
          const roomCount = tmpl.rooms.length;
          const itemCount = tmpl.rooms.reduce((s, r) => s + r.items.length, 0);
          return (
            <Card key={tmpl.id} padding="none">
              <div className="flex items-center px-5 py-4 gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-semibold text-ink-900">{tmpl.name}</span>
                    <span className="text-xs text-ink-500 bg-surface border border-border px-1.5 py-0.5 rounded-pill capitalize">
                      {tmpl.inspectionType}
                    </span>
                    <span className="text-xs text-ink-500 bg-surface border border-border px-1.5 py-0.5 rounded-pill capitalize">
                      {tmpl.unitType}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-ink-500">
                    <span className="font-mono">{roomCount} rooms</span>
                    <span>·</span>
                    <span className="font-mono">{itemCount} items</span>
                    <span>·</span>
                    <span>Updated {formatDateShort(tmpl.updatedAt)}</span>
                  </div>
                </div>
                <Link
                  href={`/app/templates/${tmpl.id}`}
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-700 shrink-0"
                >
                  Edit template →
                </Link>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
