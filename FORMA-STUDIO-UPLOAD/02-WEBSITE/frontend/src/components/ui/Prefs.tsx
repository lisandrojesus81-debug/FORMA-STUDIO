"use client";
import { useEffect, useState } from "react";

// [English, 中文, हिन्दी, Español, العربية]
const T = [
  ["Home","首页","होम","Inicio","الرئيسية"],["Services","服务","सेवाएँ","Servicios","الخدمات"],["Work","作品","काम","Trabajos","أعمالنا"],["About","关于","परिचय","Nosotros","من نحن"],["Contact","联系","संपर्क","Contacto","اتصل بنا"],["Sign in","登录","साइन इन","Entrar","دخول"],["Account","账户","खाता","Cuenta","الحساب"],["Workspace","工作区","कार्यक्षेत्र","Espacio","مساحة العمل"],
  ["We give brands their shape.","我们为品牌塑形。","हम ब्रांड को आकार देते हैं।","Damos forma a las marcas.","نمنح العلامات شكلها."],
  ["Websites, identity, video and strategy, made by one independent studio.","网站、品牌、视频与策略，由一家独立工作室打造。","वेबसाइट, पहचान, वीडियो और रणनीति, एक स्वतंत्र स्टूडियो से।","Webs, identidad, vídeo y estrategia, hechos por un estudio independiente.","مواقع وهوية وفيديو واستراتيجية من استوديو مستقل."],
  ["Start a project","开始项目","प्रोजेक्ट शुरू करें","Empezar un proyecto","ابدأ مشروعًا"],["What we make","我们做什么","हम क्या बनाते हैं","Qué hacemos","ماذا نصنع"],["Talk to us about this","和我们聊聊","इस पर हमसे बात करें","Hablemos de esto","حدّثنا عن هذا"],["From first call to launch","从首次沟通到上线","पहली कॉल से लॉन्च तक","De la primera llamada al lanzamiento","من أول مكالمة إلى الإطلاق"],["Bring us the rough idea.","带来你的初步想法。","अपना कच्चा विचार लाइए।","Tráenos la idea en bruto.","هاتِ فكرتك الأولية."],["Open your workspace","打开你的工作区","अपना कार्यक्षेत्र खोलें","Abre tu espacio","افتح مساحة عملك"],
  ["Web design & development","网站设计与开发","वेब डिज़ाइन और विकास","Diseño y desarrollo web","تصميم وتطوير المواقع"],["Graphic design & branding","平面与品牌设计","ग्राफ़िक डिज़ाइन और ब्रांडिंग","Diseño gráfico y marca","التصميم والهوية"],["Video editing & content","视频剪辑与内容","वीडियो संपादन और कंटेंट","Edición de vídeo y contenido","المونтаж والمحتوى"],
  ["Digital growth strategy","数字增长策略","डिजिटल विकास रणनीति","Estrategia de crecimiento","استراتيجية النمو"],
  ["Projects","项目","प्रोजेक्ट","Proyectos","المشاريع"],["Library","资源库","लाइब्रेरी","Biblioteca","المكتبة"],["Inbox","收件箱","इनबॉक्स","Bandeja","الوارد"],["Overview","概览","अवलोकन","Resumen","نظرة عامة"],["Activity","动态","गतिविधि","Actividad","النشاط"],["My projects","我的项目","मेरे प्रोजेक्ट","Mis proyectos","مشاريعي"],["Request a website","申请网站","वेबसाइट का अनुरोध","Pedir una web","اطلب موقعًا"],["Templates","模板","टेम्पलेट","Plantillas","القوالب"],["Creative resources","创意资源","रचनात्मक संसाधन","Recursos creativos","موارد إبداعية"],["Files","文件","फ़ाइलें","Archivos","الملفات"],["Messages","消息","संदेश","Mensajes","الرسائل"],["Settings","设置","सेटिंग्स","Ajustes","الإعدادات"],["Sign out","退出","साइन आउट","Salir","خروج"],
];
const LANGS = [["en","English"],["zh","中文"],["hi","हिन्दी"],["es","Español"],["ar","العربية"]];
const read = (k: string, d: string) => { try { return localStorage.getItem(k) || d; } catch { return d; } };
const save = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch {} };

export function Translate() {
  useEffect(() => {
    const seen = new WeakMap<Node, { en: string; out: string }>();
    const run = () => {
      const i = Math.max(0, LANGS.findIndex(l => l[0] === document.documentElement.lang));
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const now = n.nodeValue ?? "";
        const old = seen.get(n);
        const en = old && old.out === now ? old.en : now;
        const row = T.find(r => r[0] === en.trim());
        if (!row) continue;
        const out = en.replace(row[0], () => row[i]);
        seen.set(n, { en, out });
        if (out !== now) n.nodeValue = out;
      }
    };
    const apply = () => { const l = read("lang", "en"); document.documentElement.lang = l; document.documentElement.dir = l === "ar" ? "rtl" : "ltr"; run(); };
    apply();
    const watch = new MutationObserver(run);
    watch.observe(document.body, { subtree: true, childList: true, characterData: true });
    addEventListener("forma:lang", apply);
    return () => { watch.disconnect(); removeEventListener("forma:lang", apply); };
  }, []);
  return null;
}

export default function Prefs() {
  const [lang, setLang] = useState("en");
  const [theme, setTheme] = useState("dark");
  useEffect(() => { setLang(read("lang", "en")); setTheme(read("theme", "dark")); }, []);
  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next); save("theme", next); document.documentElement.dataset.theme = next; dispatchEvent(new Event("forma:theme"));
  }
  return (
    <div className="f-prefs">
      <button type="button" onClick={toggle} aria-label={theme === "dark" ? "Use light mode" : "Use dark mode"}>{theme === "dark" ? "☀" : "☾"}</button>
      <select aria-label="Language" value={lang} onChange={e => { setLang(e.target.value); save("lang", e.target.value); dispatchEvent(new Event("forma:lang")); }}>
        {LANGS.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
      </select>
    </div>
  );
}
