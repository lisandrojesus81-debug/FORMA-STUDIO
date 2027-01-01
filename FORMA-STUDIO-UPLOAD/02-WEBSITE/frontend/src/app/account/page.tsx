import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getFormaUser } from "@/lib/auth";
import AccountProfile from "@/components/workspace/AccountProfile";

export default async function AccountPage() {
  await connection();
  const user = await getFormaUser();
  if (!user) redirect("/login?next=/account");
  return <AccountProfile initialName={user.user_metadata?.full_name || user.email?.split("@")[0] || "FORMA member"} email={user.email || ""} />;
}
