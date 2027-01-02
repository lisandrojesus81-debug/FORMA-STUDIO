import { redirect } from "next/navigation";
import { getFormaUser } from "@/lib/auth";
import Navbar from "@/components/navigation/Navbar";
import AccountProfile from "@/components/workspace/AccountProfile";

export const instant = false;

export default async function AccountPage() {
  const user = await getFormaUser();
  if (!user) redirect("/login?next=/account");
  return <><Navbar /><AccountProfile initialName={user.user_metadata?.full_name || user.email?.split("@")[0] || "FORMA member"} email={user.email || ""} /></>;
}
