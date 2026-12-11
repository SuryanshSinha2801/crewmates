import type { Metadata } from "next";
import { requireViewer } from "@/lib/api/queries";
import { PageHeader, PageShell } from "@/components/ui";
import { ProjectForm } from "./project-form";

export const metadata: Metadata = { title: "Post a project · Crewmates" };

export default async function NewProjectPage() {
  await requireViewer();

  return (
    <PageShell width="sm">
      <div className="mx-auto max-w-2xl">
        <PageHeader eyebrow="Create" title="Post a project">
          Share what you want to build. It shows up first for students whose skills match what you need.
        </PageHeader>
        <ProjectForm />
      </div>
    </PageShell>
  );
}
