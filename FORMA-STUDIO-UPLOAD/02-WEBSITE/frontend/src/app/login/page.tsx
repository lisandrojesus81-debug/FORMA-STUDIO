import Link from "next/link";
import AuthForm from "@/components/workspace/AuthForm";

export default function LoginPage() {
  return <main className="forma-auth-page"><Link href="/" className="forma-wordmark">FORMA<span>.</span></Link><section className="forma-auth-card"><p className="forma-eyebrow">YOUR CREATIVE SPACE</p><h1>Welcome<br/>back.</h1><p className="forma-auth-intro">Sign in to continue to your FORMA Workspace.</p><AuthForm mode="login"/></section><p className="forma-auth-foot">FORMA STUDIO · DIGITAL CREATIVE PARTNER</p></main>;
}
