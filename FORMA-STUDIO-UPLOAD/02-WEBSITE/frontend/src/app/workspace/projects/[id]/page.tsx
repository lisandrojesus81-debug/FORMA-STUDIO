import { Suspense } from "react";
import VisualBuilder from "@/components/workspace/VisualBuilder";

export default function ProjectEditorPage() {
  return (
    <Suspense
      fallback={
        <main className="forma-visual-builder">
          <p>Opening your project…</p>
        </main>
      }
    >
      <VisualBuilder />
    </Suspense>
  );
}
