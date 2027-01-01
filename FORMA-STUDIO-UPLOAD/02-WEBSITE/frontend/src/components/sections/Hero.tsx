
"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";

const scenes = [
  {
    word: "WEBSITES",
    title: "Digital experiences.",
    text: "We build digital experiences that move brands forward.",
    bg: "#111211",
    glow: [0.72, 0.43, 0.27],
    accent: "#B88A65",
  },
  {
    word: "IDENTITY",
    title: "Distinctive identities.",
    text: "We give brands a visual language worth remembering.",
    bg: "#191D18",
    glow: [0.39, 0.45, 0.34],
    accent: "#85877D",
  },
  {
    word: "STORIES",
    title: "Visual stories.",
    text: "We turn ideas into visual stories people remember.",
    bg: "#24201B",
    glow: [0.78, 0.68, 0.52],
    accent: "#C7B99F",
  },
];

const fragment = `
precision highp float;

uniform vec2 res;
uniform vec2 mouse;
uniform float time;
uniform float shape;
uniform vec3 glow;

mat2 rot(float a) {
  return mat2(cos(a), -sin(a), sin(a), cos(a));
}

float map(vec3 p) {
  p.yz *= rot(0.7 + mouse.y * 0.35);
  p.xz *= rot(mouse.x * 0.5 + time * 0.12);

  float angle = atan(p.z, p.x);

  vec2 q = vec2(length(p.xz) - 0.95, p.y);
  q = rot(angle * 1.4 + time * 0.25) * q;

  float ribbon =
    length(max(abs(q) - vec2(0.31, 0.10), 0.0)) - 0.075;

  float blob =
    length(p) - 1.0 +
    0.12 * sin(p.x * 3.0 + time * 0.35) *
    sin(p.y * 3.0 + time * 0.35) *
    sin(p.z * 3.0 + time * 0.35);

  vec2 b = vec2(abs(q.x) - 0.28, q.y);
  float knot = length(b) - 0.16;

  if (shape < 1.0) return mix(ribbon, blob, shape);
  return mix(blob, knot, shape - 1.0);
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - res) / min(res.x, res.y);

  vec3 ro = vec3(0.0, 0.0, 4.1);
  vec3 rd = normalize(vec3(uv, -2.5));

  float t = 2.0;
  float d = 1.0;

  for (int i = 0; i < 58; i++) {
    d = map(ro + rd * t);
    if (d < 0.002 || t > 7.0) break;
    t += d * 0.55;
  }

  if (d > 0.01) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec3 p = ro + rd * t;
  vec2 e = vec2(0.003, 0.0);

  vec3 n = normalize(vec3(
    map(p + e.xyy) - map(p - e.xyy),
    map(p + e.yxy) - map(p - e.yxy),
    map(p + e.yyx) - map(p - e.yyx)
  ));

  vec3 reflected = reflect(rd, n);

  float light = pow(
    max(dot(reflected, normalize(vec3(-0.5, 0.8, 0.6))), 0.0),
    18.0
  );

  float rim = pow(1.0 - max(dot(n, -rd), 0.0), 2.5);

  float bands = smoothstep(
    0.15,
    0.9,
    sin(reflected.y * 5.0 + reflected.x * 2.0)
  );

  vec3 material = vec3(0.12, 0.115, 0.10);

  vec3 color = material
    + glow * (0.32 + 0.38 * n.y)
    + vec3(0.78, 0.73, 0.64) * bands * 0.38
    + vec3(light * 1.15)
    + glow * rim * 1.25;

  gl_FragColor = vec4(color, 1.0);
}
`;

function Sculpture({ scene }: { scene: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const target = useRef(scene);
  const reduceMotion = useReducedMotion();

  target.current = scene;

  useEffect(() => {
    const canvas = canvasRef.current;

    const gl = canvas?.getContext("webgl", {
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
    });

    if (!canvas || !gl) return;

    const vertexSource = `
      attribute vec2 position;

      void main() {
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `;

    function createShader(
      context: WebGLRenderingContext,
      type: GLenum,
      source: string
    ): WebGLShader | null {
      const shader = context.createShader(type);

      if (!shader) return null;

      context.shaderSource(shader, source);
      context.compileShader(shader);

      if (!context.getShaderParameter(shader, context.COMPILE_STATUS)) {
        console.error(context.getShaderInfoLog(shader));
        context.deleteShader(shader);
        return null;
      }

      return shader;
    }

    const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexSource);
    const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragment);

    if (!vertexShader || !fragmentShader) return;

    const program = gl.createProgram();

    if (!program) return;

    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();

    if (!buffer) return;

    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );

    const position = gl.getAttribLocation(program, "position");

    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const getUniform = (name: string) =>
      gl.getUniformLocation(program, name);

    const uResolution = getUniform("res");
    const uMouse = getUniform("mouse");
    const uTime = getUniform("time");
    const uShape = getUniform("shape");
    const uGlow = getUniform("glow");

    const pointer = [0, 0];
    const currentPointer = [0, 0];
    const currentColor = [...scenes[0].glow];

    let shape = 0;
    let frame = 0;
    let lastTime = 0;
    let isVisible = true;
    let pageVisible = !document.hidden;
    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
    }, { threshold: 0.01 });
    observer.observe(canvas);
    const handleVisibility = () => { pageVisible = !document.hidden; };
    document.addEventListener("visibilitychange", handleVisibility);

    const handlePointer = (event: PointerEvent) => {
      pointer[0] = event.clientX / window.innerWidth - 0.5;
      pointer[1] = event.clientY / window.innerHeight - 0.5;
    };

    window.addEventListener("pointermove", handlePointer);

    const draw = (timestamp: number) => {
      if (!isVisible || !pageVisible) {
        frame = requestAnimationFrame(draw);
        return;
      }
      if (timestamp - lastTime < 40) {
        frame = requestAnimationFrame(draw);
        return;
      }

      lastTime = timestamp;

      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1);
      const width = Math.round(canvas.clientWidth * pixelRatio);
      const height = Math.round(canvas.clientHeight * pixelRatio);

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }

      const selectedScene = scenes[target.current];

      shape += (target.current - shape) * 0.045;

      for (let i = 0; i < 2; i++) {
        currentPointer[i] +=
          (pointer[i] - currentPointer[i]) * 0.045;
      }

      for (let i = 0; i < 3; i++) {
        currentColor[i] +=
          (selectedScene.glow[i] - currentColor[i]) * 0.035;
      }

      gl.uniform2f(uResolution, width, height);
      gl.uniform2f(
        uMouse,
        currentPointer[0],
        currentPointer[1]
      );
      gl.uniform1f(
        uTime,
        reduceMotion ? 0 : timestamp / 1000
      );
      gl.uniform1f(uShape, shape);
      gl.uniform3f(
        uGlow,
        currentColor[0],
        currentColor[1],
        currentColor[2]
      );

      gl.drawArrays(gl.TRIANGLES, 0, 3);

      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", handlePointer);
      document.removeEventListener("visibilitychange", handleVisibility);
      observer.disconnect();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
    };
  }, [reduceMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="h-full w-full"
    />
  );
}

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const [scene, setScene] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const nextScene = Math.min(2, Math.floor(value * 3));
    setScene(nextScene);
  });

  const current = scenes[scene];

  function goToScene(index: number) {
    const element = sectionRef.current;
    if (!element) return;

    const top =
      element.offsetTop +
      ((index + 0.1) / 3) *
        (element.offsetHeight - window.innerHeight);

    window.scrollTo({
      top,
      behavior: "smooth",
    });
  }

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={sectionRef}
        id="home"
        className="relative h-[300vh] text-[#D8D2C7]"
      >
        <motion.div
          animate={{ backgroundColor: current.bg }}
          transition={{ duration: 1.1, ease: "easeInOut" }}
          className="sticky top-0 h-screen overflow-hidden"
        >
          {/* Ambient lighting */}
          <motion.div
            animate={{
              background: `radial-gradient(ellipse at 55% 45%, ${current.accent}22, transparent 55%)`,
            }}
            transition={{ duration: 1.1, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-0"
          />

          {/* Secondary ambient light */}
          <div aria-hidden="true" className="hero-grid" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_100%,rgba(184,138,101,0.07),transparent_55%)]" />

          {/* Sculpture */}
          <div className="absolute inset-0">
            <Sculpture scene={scene} />
          </div>

          {/* Oversized typography */}
          <div className="pointer-events-none absolute inset-x-0 top-[17%] z-10 flex justify-center overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.h2
                key={current.word}
                aria-hidden="true"
                initial={{ opacity: 0, y: 80, filter: "blur(15px)" }}
                animate={{ opacity: 0.9, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -70, filter: "blur(12px)" }}
                transition={{ duration: 0.7 }}
                className="whitespace-nowrap text-[21vw] font-black leading-none tracking-[-0.09em] text-[#D8D2C7]/[0.09]"
              >
                {current.word}
              </motion.h2>
            </AnimatePresence>
          </div>

          {/* Graphic details */}
          <div className="pointer-events-none absolute right-[9%] top-[24%] z-20 hidden md:block">
            <p className="text-[9px] uppercase tracking-[0.4em] text-[#85877D]/80">
              FORMA / 00{scene + 1}
            </p>
          </div>

          <div className="pointer-events-none absolute left-[7%] top-[19%] z-20 hidden md:block">
            <p className="text-[10px] uppercase tracking-[0.4em] text-[#A9A397]">
              Independent digital creative studio
            </p>
          </div>

          {/* Main content */}
          <div className="absolute inset-x-6 bottom-8 z-30 flex flex-col gap-8 md:inset-x-16 md:flex-row md:items-end md:justify-between">
            <AnimatePresence mode="wait">
              <motion.div
                key={scene}
                initial={{ opacity: 0, x: -25 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 25 }}
                transition={{ duration: 0.4 }}
                className="hero-copy max-w-lg"
              >
                <p className="text-3xl font-semibold tracking-tight text-[#D8D2C7] md:text-5xl">
                  {current.title}
                </p>

                <p className="mt-4 max-w-md text-sm leading-7 text-[#A9A397] md:text-base">
                  {current.text}
                </p>

                {/* Adaptive CTA */}
                <motion.a
                  href="#services"
                  animate={{
                    backgroundColor: `${current.accent}E6`,
                    borderColor: `${current.accent}80`,
                  }}
                  transition={{ duration: 0.8, ease: "easeInOut" }}
                  className="hero-cta group mt-7 inline-flex items-center gap-5 rounded-full border px-7 py-4 text-xs font-bold uppercase tracking-[0.15em] text-[#111211] backdrop-blur-xl transition-all duration-300 hover:scale-105"
                >
                  Explore what we do
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  >
                    ↗
                  </span>
                </motion.a>
              </motion.div>
            </AnimatePresence>

            {/* Scene navigation */}
            <nav
              aria-label="Hero scenes"
              className="flex items-center gap-4"
            >
              {scenes.map((item, index) => (
                <button
                  key={item.word}
                  type="button"
                  onClick={() => goToScene(index)}
                  aria-label={`Go to ${item.title}`}
                  aria-current={index === scene ? "step" : undefined}
                  className="flex h-8 items-center"
                >
                  <motion.span
                    animate={{
                      width: index === scene ? 42 : 13,
                      opacity: index === scene ? 1 : 0.4,
                      backgroundColor:
                        index === scene ? item.accent : "#85877D",
                    }}
                    transition={{ duration: 0.3 }}
                    className="block h-1 rounded-full"
                  />
                </button>
              ))}
            </nav>
          </div>

          {/* Hero footer */}
          <div className="pointer-events-none absolute bottom-0 left-6 right-6 border-t border-[#D8D2C7]/[0.10] py-3 md:left-16 md:right-16">
            <p className="text-[9px] uppercase tracking-[0.35em] text-[#85877D]">
              Independent by design
            </p>
          </div>
        </motion.div>
      </section>
    </MotionConfig>
  );
}
