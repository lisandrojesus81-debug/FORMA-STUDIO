"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { services, steps } from "@/lib/data";

// The name is the material: each letter widens as the pointer (or finger) gets close.
function Wordmark() {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const letters = [...(ref.current?.children ?? [])] as HTMLElement[];
    const shape = (x: number) => letters.forEach(l => {
      const r = l.getBoundingClientRect();
      const near = Math.max(0, 1 - Math.abs(x - (r.left + r.width / 2)) / (innerWidth * 0.35));
      l.style.fontVariationSettings = `"wdth" ${55 + near * 95}, "wght" ${500 + near * 400}`;
    });
    const move = (e: PointerEvent) => shape(e.clientX);
    const scroll = () => shape(((scrollY % 600) / 600) * innerWidth);
    shape(innerWidth / 2);
    addEventListener("pointermove", move);
    addEventListener("scroll", scroll, { passive: true });
    return () => { removeEventListener("pointermove", move); removeEventListener("scroll", scroll); };
  }, []);
  return <p ref={ref} className="f-word" dir="ltr" aria-hidden="true">{[..."FORMA"].map(c => <span key={c}>{c}</span>)}</p>;
}

export default function Home() {
  return (
    <>
      <section className="f-hero">
        <div className="f-intro">
          <h1>We give brands their shape.</h1>
          <div>
            <p>Websites, identity, video and strategy, made by one independent studio.</p>
            <Link className="f-button" href="/contact">Start a project</Link>
          </div>
        </div>
        <Wordmark />
      </section>
      <section id="services" className="f-services">
        <h2>What we make</h2>
        {services.map(([title, text, detail], i) => (
          <details key={title} name="service" open={i === 0}>
            <summary>{title}</summary>
            <div><p>{text}</p><p>{detail}</p><Link className="f-button" href="/contact">Talk to us about this</Link></div>
          </details>
        ))}
      </section>
      <section className="f-process">
        <h2>From first call to launch</h2>
        <ol>{steps.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol>
      </section>
      <section className="f-end">
        <h2>Bring us the rough idea.</h2>
        <Link className="f-button" href="/register">Open your workspace</Link>
      </section>
    </>
  );
}
