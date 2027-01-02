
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
    bg: "#F1F0EB", fg: "#111110", glow: [1.0, 0.3, 0.06], accent: "#FF4A12",
  },
  {
    word: "IDENTITY",
    title: "Distinctive identities.",
    text: "We give brands a visual language worth remembering.",
    bg: "#FF4A12", fg: "#111110", glow: [0.95, 0.9, 0.8], accent: "#111110",
  },
  {
    word: "STORIES",
    title: "Visual stories.",
    text: "We turn ideas into visual stories people remember.",
    bg: "#111110", fg: "#F1F0EB", glow: [1.0, 0.3, 0.06], accent: "#FF4A12",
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
      <section ref={sectionRef} id="home" className="x-hero">
        <motion.div className="x-stage" animate={{ backgroundColor: current.bg, color: current.fg }} transition={{ duration: 0.7 }}>
          <AnimatePresence mode="wait">
            <motion.p key={current.word} aria-hidden="true" className="x-word" style={{ color: current.accent }}
              initial={{ y: "40%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-30%", opacity: 0 }}>
              {current.word}
            </motion.p>
          </AnimatePresence>
          <div className="x-art"><Sculpture scene={scene} /></div>
          <div className="x-foot">
            <div>
              <h1>{current.title}</h1>
              <p>{current.text}</p>
            </div>
            <div className="x-actions">
              <a className="x-cta" href="/contact" style={{ "--cta": scene === 2 ? "#c93500" : "#111110" } as object}>Start a project</a>
              <nav aria-label="Hero scenes">
                {scenes.map((item, index) => (
                  <button key={item.word} type="button" onClick={() => goToScene(index)} aria-current={index === scene ? "step" : undefined}>
                    {item.word.toLowerCase()}
                  </button>
                ))}
              </nav>
            </div>
          </div>
        </motion.div>
      </section>
    </MotionConfig>
  );
}
