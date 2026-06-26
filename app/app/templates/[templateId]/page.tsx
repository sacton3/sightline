import { notFound } from "next/navigation";
import { getTemplate } from "@/lib/data";
import { TemplateEditor } from "./TemplateEditor";

export default async function TemplateEditorPage({
  params,
}: {
  params: Promise<{ templateId: string }>;
}) {
  const { templateId } = await params;
  const template = await getTemplate(templateId);
  if (!template) notFound();

  return <TemplateEditor initialTemplate={template} />;
}
