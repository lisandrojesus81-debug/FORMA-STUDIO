"use client";

export default function WaterFillLoader({ label = "Loading your experience" }: { label?: string }) {
  return <main className="forma-water-loader" role="status" aria-live="polite">
    <div className="forma-water-mark" aria-hidden="true"><span>F</span><i /></div>
    <p>{label}</p>
    <div className="forma-water-track" aria-hidden="true"><span /></div>
    <style jsx>{`
      .forma-water-loader{min-height:100svh;display:grid;place-content:center;justify-items:center;gap:18px;background:#111211;color:#D8D2C7;font-family:Arial,sans-serif}
      .forma-water-mark{position:relative;width:58px;height:58px;border:1px solid #B88A6555;border-radius:18px;display:grid;place-items:center;overflow:hidden;color:#D8D2C7;font-size:29px;font-weight:600;letter-spacing:-.1em}
      .forma-water-mark span{position:relative;z-index:2}.forma-water-mark i{position:absolute;inset:auto 0 0;height:0;background:linear-gradient(180deg,#C7B99F,#B88A65);opacity:.85;animation:water-rise 1.8s ease-in-out infinite alternate}
      .forma-water-track{width:150px;height:2px;background:#ffffff18;overflow:hidden}.forma-water-track span{display:block;width:45%;height:100%;background:#B88A65;animation:water-flow 1.35s ease-in-out infinite}
      p{font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:#A9A397}
      @keyframes water-rise{from{height:12%}to{height:92%}}@keyframes water-flow{from{transform:translateX(-110%)}to{transform:translateX(240%)}}
      @media(prefers-reduced-motion:reduce){.forma-water-mark i,.forma-water-track span{animation:none}.forma-water-mark i{height:45%}}
    `}</style>
  </main>;
}
