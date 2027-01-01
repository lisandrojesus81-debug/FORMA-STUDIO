import Link from "next/link";
import AuthForm from "@/components/workspace/AuthForm";

export default function RegisterPage() {
  return <main className="forma-auth-page"><Link href="/" className="forma-wordmark">FORMA<span>.</span></Link><section className="forma-auth-card"><p className="forma-eyebrow">START WITH FORMA</p><h1>Your space.<br/>Your ideas.</h1><p className="forma-auth-intro">Create a free account and keep your creative work in one place.</p><AuthForm mode="register"/></section><p className="forma-auth-foot">FORMA STUDIO · DIGITAL CREATIVE PARTNER</p></main>;
}
