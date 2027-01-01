import Link from "next/link";
import { services, steps, plans } from "@/lib/data";
export const Section = ({id,title,children}:{id?:string;title:string;children:React.ReactNode}) =>
 <section id={id} className="wrap"><h2>{title}</h2>{children}</section>;
export const Services = () => <Section id="services" title="One studio, four crafts">
 {services.map(([t,d,v])=><details key={t} name="s" className="row"><summary>{t}</summary><p>{d}</p><p className="muted">{v}</p><Link className="link" href="/contact">Discuss this service</Link></details>)}</Section>;
export const Process = () => <Section title="How we work"><ol className="grid">{steps.map(([t,d],i)=><li key={t} className="card"><span className="muted">{i+1}</span><h3>{t}</h3><p>{d}</p></li>)}</ol></Section>;
export const About = () => <Section id="about" title="Design and technology at the same table"><p className="lead">FORMA is an independent creative studio. The people shaping how your brand looks also care how it loads, moves and works. You deal directly with the work, not with layers of process.</p></Section>;
export const Pricing = () => <Section title="Start small, grow when ready"><div className="grid">{plans.map(([t,d])=><div className="card" key={t}><h3>{t}</h3><p>{d}</p><p className="muted">Example package, quoted per project</p><Link className="link" href="/contact">Ask for a quote</Link></div>)}</div></Section>;
export const Cta = () => <Section title="Have something worth shaping?"><Link href="/contact" className="btn">Start a project</Link></Section>;
export const Footer = () => <footer className="wrap foot"><b>FORMA.</b>{["services","work","pricing","about","contact"].map(p=><Link key={p} href={"/"+p}>{p[0].toUpperCase()+p.slice(1)}</Link>)}</footer>;
