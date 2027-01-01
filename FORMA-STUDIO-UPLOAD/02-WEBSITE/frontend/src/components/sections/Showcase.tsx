"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { services } from "@/lib/data";

export default function Showcase() {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const distance = useRef(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const page = useScroll().scrollYProgress;
  const x = useTransform(scrollYProgress, (v) => -v * distance.current);

  useEffect(() => {
    const measure = () => { distance.current = Math.max(0, (track.current?.scrollWidth ?? 0) - window.innerWidth); };
    const light = (e: PointerEvent) => {
      const target = e.target;
      if (!(target instanceof Element)) return;
      const card = target.closest(".card,.show-card") as HTMLElement | null;
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("pointermove", light);
    return () => { window.removeEventListener("resize", measure); window.removeEventListener("pointermove", light); };
  }, []);

  return (
    <section ref={ref} id="services" className="show">
      <motion.div aria-hidden="true" className="progress" style={{ scaleX: page }} />
      <div className="show-pin">
        <h2>One studio, four crafts</h2>
        <motion.div ref={track} className="show-track" style={{ x }}>
          {services.map(([title, description, detail]) => (
            <article key={title} className="show-card">
              <i aria-hidden="true" />
              <h3>{title}</h3>
              <p>{description}</p>
              <p>{detail}</p>
              <Link className="link" href="/contact">Discuss this service</Link>
            </article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
