import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getFormaUser } from "@/lib/auth";
import WorkspaceShell from "@/components/workspace/WorkspaceShell";

async function Workspace() {
  const user = await getFormaUser();
  if (!user) redirect("/login");
  return <WorkspaceShell name={user.user_metadata?.full_name || user.email?.split("@")[0] || "there"} email={user.email || ""}/>;
}

export default function WorkspacePage() {
  return <Suspense fallback={<main className="forma-workspace dark"><p>Loading…</p></main>}><Workspace/></Suspense>;
}
