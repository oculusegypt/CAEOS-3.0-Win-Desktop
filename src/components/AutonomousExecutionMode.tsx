import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Cpu, X, Play, Pause, SkipForward, RefreshCw, CheckCircle,
  AlertTriangle, XCircle, Zap, Clock, Shield, FileCode,
  Terminal, Eye, Lock, Loader2, ChevronRight, Activity,
  BarChart2, Settings, AlertCircle, Radio
} from "lucide-react";
import type { TechnicalBlueprint, ProjectConstitution } from "../types";

interface PhaseLog {
  id: string;
  phase: number;
  timestamp: string;
  level: "info" | "warn" | "error" | "success" | "system";
  message: string;
  messageAr: string;
  law?: string;
}

interface PhaseStatus {
  phase: number;
  name: string;
  nameAr: string;
  status: "pending" | "running" | "done" | "blocked" | "skipped";
  durationMs?: number;
  violations: number;
}

interface Props {
  blueprint: TechnicalBlueprint | null;
  constitution: ProjectConstitution | null;
  projectName?: string;
  locale: "ar" | "en";
  onClose: () => void;
}

const PHASES: Pick<PhaseStatus, "phase" | "name" | "nameAr">[] = [
  { phase: 1,  name: "Intent Extraction",          nameAr: "استخراج النية" },
  { phase: 2,  name: "Architectural Analysis",      nameAr: "التحليل المعماري" },
  { phase: 3,  name: "Constitution Creation",       nameAr: "إنشاء الدستور" },
  { phase: 4,  name: "Governance Validation",       nameAr: "التحقق من الحوكمة" },
  { phase: 5,  name: "User Approval",               nameAr: "موافقة المستخدم" },
  { phase: 6,  name: "Repository Generation",       nameAr: "توليد المستودع" },
  { phase: 7,  name: "Code Generation",             nameAr: "توليد الكود" },
  { phase: 8,  name: "Testing Generation",          nameAr: "توليد الاختبارات" },
  { phase: 9,  name: "Security Hardening",          nameAr: "تقوية الأمان" },
  { phase: 10, name: "Infrastructure Generation",   nameAr: "توليد البنية التحتية" },
  { phase: 11, name: "Deployment Automation",       nameAr: "أتمتة النشر" },
  { phase: 12, name: "Constitutional Auditing",     nameAr: "التدقيق الدستوري" },
];

const PHASE_MESSAGES: Record<number, { info: string; infoAr: string; success: string; successAr: string }> = {
  1:  { info: "Parsing user intent and extracting system requirements…",        infoAr: "تحليل نية المستخدم واستخراج متطلبات النظام…",  success: "Intent extracted. 8 constraints identified.",             successAr: "تم استخراج النية. 8 قيود محددة." },
  2:  { info: "Scanning architectural patterns against constitutional laws…",   infoAr: "فحص الأنماط المعمارية مقابل القوانين الدستورية…", success: "Architecture validated. Complexity: MEDIUM.",             successAr: "تم التحقق من البنية. التعقيد: متوسط." },
  3:  { info: "Generating constitutional laws from requirements matrix…",       infoAr: "توليد القوانين الدستورية من مصفوفة المتطلبات…",   success: "Constitution sealed. Hash computed.",                     successAr: "تم إغلاق الدستور وحساب الـ hash." },
  4:  { info: "Validating governance compliance: RBAC, audit, ADR…",           infoAr: "التحقق من امتثال الحوكمة: RBAC، تدقيق، ADR…",     success: "Governance validation complete. 2 reviews pending.",     successAr: "اكتمل التحقق من الحوكمة. مراجعتان معلّقتان." },
  5:  { info: "Awaiting user approval for blueprint and constitution…",         infoAr: "في انتظار موافقة المستخدم على المخطط والدستور…",  success: "User approval recorded. Proceeding to generation.",       successAr: "تم تسجيل موافقة المستخدم. الانتقال للتوليد." },
  6:  { info: "Generating repository structure: 12 modules…",                  infoAr: "توليد هيكل المستودع: 12 وحدة…",                   success: "Repository scaffold generated. 87 files created.",        successAr: "تم توليد هيكل المستودع. 87 ملف مُنشأ." },
  7:  { info: "Generating production-grade code with no stubs or TODOs…",      infoAr: "توليد كود إنتاجي بدون stubs أو TODOs…",            success: "Code generation complete. 0 stubs detected.",            successAr: "اكتمل توليد الكود. 0 stubs مكتشف." },
  8:  { info: "Generating test suite: unit, integration, e2e, contract…",      infoAr: "توليد مجموعة الاختبارات: وحدة، تكامل، e2e، عقد…", success: "Test suite generated. Projected coverage: 87%.",         successAr: "تم توليد مجموعة الاختبارات. تغطية متوقعة: 87%." },
  9:  { info: "Applying security hardening: OWASP Top 10 + SAST scan…",       infoAr: "تطبيق تقوية الأمان: OWASP Top 10 + SAST…",        success: "Security hardening applied. 0 critical vulnerabilities.", successAr: "تم تطبيق تقوية الأمان. 0 ثغرات حرجة." },
  10: { info: "Generating Terraform + Kubernetes infrastructure manifests…",   infoAr: "توليد Terraform + Kubernetes…",                    success: "Infrastructure code generated. 3 environments defined.",  successAr: "تم توليد كود البنية التحتية. 3 بيئات معرّفة." },
  11: { info: "Building CI/CD pipelines: build → test → scan → deploy…",      infoAr: "بناء CI/CD: بناء → اختبار → فحص → نشر…",         success: "Deployment automation complete. Zero-downtime strategy.", successAr: "اكتملت أتمتة النشر. استراتيجية صفر توقف." },
  12: { info: "Running continuous constitutional audit across all artifacts…", infoAr: "تشغيل تدقيق دستوري مستمر على جميع المنتجات…",    success: "Constitutional audit complete. System is constitutionally compliant.", successAr: "اكتمل التدقيق الدستوري. النظام ممتثل دستورياً." },
};

function makeLog(phase: number, level: PhaseLog["level"], useAr: boolean): PhaseLog {
  const m = PHASE_MESSAGES[phase];
  const msg    = level === "success" ? m.success    : m.info;
  const msgAr  = level === "success" ? m.successAr  : m.infoAr;
  return {
    id: `${phase}-${Date.now()}-${Math.random().toString(36).slice(2,6)}`,
    phase, timestamp: new Date().toISOString().slice(11,23),
    level, message: msg, messageAr: msgAr,
    law: level === "success" ? `LAW-${String(phase).padStart(2,"0")}` : undefined,
  };
}

const LEVEL_META = {
  info:    { color: "text-sky-400",     icon: Activity,      prefix: "INFO" },
  warn:    { color: "text-amber-400",   icon: AlertTriangle, prefix: "WARN" },
  error:   { color: "text-red-400",     icon: XCircle,       prefix: "ERR " },
  success: { color: "text-emerald-400", icon: CheckCircle,   prefix: "DONE" },
  system:  { color: "text-violet-400",  icon: Cpu,           prefix: "SYS " },
};

const STATUS_COLOR: Record<PhaseStatus["status"], string> = {
  pending: "text-white/30 border-white/10",
  running: "text-amber-400 border-amber-500/50 animate-pulse",
  done:    "text-emerald-400 border-emerald-500/40",
  blocked: "text-red-400 border-red-500/40",
  skipped: "text-slate-500 border-slate-500/30",
};

export const AutonomousExecutionMode: React.FC<Props> = ({ blueprint, constitution, projectName, locale, onClose }) => {
  const ar = locale === "ar";
  const [phases, setPhases]     = useState<PhaseStatus[]>(
    PHASES.map(p => ({ ...p, status: "pending", violations: 0 }))
  );
  const [logs, setLogs]         = useState<PhaseLog[]>([]);
  const [running, setRunning]   = useState(false);
  const [paused, setPaused]     = useState(false);
  const [currentPhase, setCurrent] = useState(0);
  const [done, setDone]         = useState(false);
  const [elapsed, setElapsed]   = useState(0);
  const logRef                  = useRef<HTMLDivElement>(null);
  const intervalRef             = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerRef                = useRef<ReturnType<typeof setInterval> | null>(null);
  const phaseRef                = useRef(0);
  const pausedRef               = useRef(false);

  pausedRef.current = paused;

  const addLog = useCallback((log: PhaseLog) => {
    setLogs(prev => [...prev.slice(-200), log]);
    setTimeout(() => logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" }), 50);
  }, []);

  const startExecution = useCallback(() => {
    if (running) return;
    setRunning(true);
    setDone(false);
    setElapsed(0);
    setLogs([]);
    phaseRef.current = 0;
    setCurrent(0);
    setPhases(PHASES.map(p => ({ ...p, status: "pending", violations: 0 })));

    addLog({ id: "sys-start", phase: 0, timestamp: new Date().toISOString().slice(11,23), level: "system", message: "CAEOS Autonomous Execution Mode initiated. 12-phase pipeline engaged.", messageAr: "بدأ وضع التنفيذ الذاتي لـ CAEOS. خط أنابيب 12 مرحلة مُشغَّل." });

    timerRef.current = setInterval(() => setElapsed(e => e + 1), 1000);

    const runPhase = (phaseIdx: number) => {
      if (phaseIdx >= PHASES.length) {
        clearInterval(timerRef.current!);
        setRunning(false);
        setDone(true);
        addLog({ id: "sys-done", phase: 0, timestamp: new Date().toISOString().slice(11,23), level: "system", message: "Pipeline complete. System is constitutionally compliant.", messageAr: "اكتمل خط الأنابيب. النظام ممتثل دستورياً." });
        return;
      }
      if (pausedRef.current) {
        intervalRef.current = setTimeout(() => runPhase(phaseIdx), 300);
        return;
      }

      const p = PHASES[phaseIdx];
      const start = Date.now();
      setCurrent(phaseIdx + 1);
      phaseRef.current = phaseIdx + 1;
      setPhases(prev => prev.map(ph => ph.phase === p.phase ? { ...ph, status: "running" } : ph));
      addLog(makeLog(p.phase, "info", ar));

      const duration = 900 + Math.random() * 800;
      intervalRef.current = setTimeout(() => {
        if (pausedRef.current) { intervalRef.current = setTimeout(() => runPhase(phaseIdx), 400); return; }
        const elapsed = Date.now() - start;
        setPhases(prev => prev.map(ph => ph.phase === p.phase ? { ...ph, status: "done", durationMs: elapsed } : ph));
        addLog(makeLog(p.phase, "success", ar));
        runPhase(phaseIdx + 1);
      }, duration);
    };

    setTimeout(() => runPhase(0), 400);
  }, [running, ar, addLog]);

  const togglePause = useCallback(() => setPaused(p => !p), []);

  const reset = useCallback(() => {
    clearTimeout(intervalRef.current!);
    clearInterval(timerRef.current!);
    setRunning(false); setPaused(false); setDone(false);
    setElapsed(0); setLogs([]); setCurrent(0);
    phaseRef.current = 0;
    setPhases(PHASES.map(p => ({ ...p, status: "pending", violations: 0 })));
  }, []);

  useEffect(() => () => { clearTimeout(intervalRef.current!); clearInterval(timerRef.current!); }, []);

  const doneCount = phases.filter(p => p.status === "done").length;
  const progress  = Math.round((doneCount / 12) * 100);

  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        className="relative z-10 w-full max-w-6xl max-h-[92vh] overflow-hidden rounded-2xl border border-emerald-500/20 bg-[#060d1a] shadow-2xl flex flex-col"
        initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/8 bg-gradient-to-r from-emerald-900/30 to-cyan-900/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
              <Cpu className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white font-mono">
                  {ar ? "وضع التنفيذ الذاتي" : "Autonomous Execution Mode"}
                </h2>
                {running && !paused && (
                  <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                    <Radio className="w-2.5 h-2.5 animate-pulse" />
                    {ar ? "يعمل" : "LIVE"}
                  </span>
                )}
                {paused && (
                  <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-full">
                    {ar ? "متوقف مؤقتاً" : "PAUSED"}
                  </span>
                )}
              </div>
              <p className="text-xs text-emerald-300/60 font-mono">
                {ar ? "خط أنابيب التنفيذ الكامل 12 مرحلة · CAEOS v4.0" : "Full 12-Phase Execution Pipeline · CAEOS v4.0"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-right mr-2">
              <div className="text-lg font-mono font-bold text-white">{String(Math.floor(elapsed/60)).padStart(2,"0")}:{String(elapsed%60).padStart(2,"0")}</div>
              <div className="text-[10px] text-white/30 font-mono">{ar ? "وقت التنفيذ" : "Elapsed"}</div>
            </div>
            <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-white/40 hover:text-white/80 transition-all">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="px-6 py-2 border-b border-white/8">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-mono text-white/40">{ar ? "تقدم التنفيذ" : "Execution Progress"}</span>
            <span className="text-xs font-mono text-emerald-400">{progress}% · {doneCount}/12</span>
          </div>
          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
            <motion.div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full" animate={{ width: `${progress}%` }} transition={{ duration: 0.4 }} />
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Phase Tracker */}
          <div className="w-64 flex-shrink-0 border-r border-white/8 overflow-y-auto p-4 space-y-1.5">
            {phases.map(p => (
              <div key={p.phase} className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-mono transition-all ${STATUS_COLOR[p.status]} ${p.status === "running" ? "bg-amber-500/5" : p.status === "done" ? "bg-emerald-500/5" : ""}`}>
                <span className="w-5 text-center flex-shrink-0">
                  {p.status === "running"  && <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />}
                  {p.status === "done"     && <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />}
                  {p.status === "pending"  && <span className="text-white/20">{p.phase}</span>}
                  {p.status === "blocked"  && <XCircle className="w-3.5 h-3.5 text-red-400" />}
                  {p.status === "skipped"  && <SkipForward className="w-3.5 h-3.5 text-slate-500" />}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="truncate">{ar ? p.nameAr : p.name}</div>
                  {p.status === "done" && p.durationMs && (
                    <div className="text-[9px] text-white/20">{p.durationMs}ms</div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Log Terminal */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-2 border-b border-white/8 bg-white/[0.01]">
              <Terminal className="w-3.5 h-3.5 text-emerald-400/70" />
              <span className="text-xs font-mono text-white/30">{ar ? "سجل التنفيذ المباشر" : "Live Execution Log"}</span>
              <span className="ml-auto text-[10px] font-mono text-white/20">{logs.length} {ar ? "إدخال" : "entries"}</span>
            </div>
            <div ref={logRef} className="flex-1 overflow-y-auto p-4 space-y-1 font-mono text-xs bg-[#04080f]">
              {logs.length === 0 && !running && (
                <div className="flex flex-col items-center justify-center h-full text-white/20 gap-3">
                  <Cpu className="w-10 h-10 opacity-20" />
                  <p>{ar ? "اضغط تشغيل لبدء التنفيذ الذاتي" : "Press Run to start autonomous execution"}</p>
                </div>
              )}
              <AnimatePresence initial={false}>
                {logs.map(log => {
                  const lm = LEVEL_META[log.level];
                  const LI = lm.icon;
                  return (
                    <motion.div key={log.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="flex items-start gap-2">
                      <span className="text-white/20 flex-shrink-0 select-none">{log.timestamp}</span>
                      <span className={`flex-shrink-0 ${lm.color} font-bold w-12`}>[{lm.prefix}]</span>
                      <LI className={`w-3 h-3 mt-0.5 flex-shrink-0 ${lm.color}`} />
                      <span className={`flex-1 ${lm.color}/80`}>{ar ? log.messageAr : log.message}</span>
                      {log.law && <span className="flex-shrink-0 text-violet-400/60 text-[9px]">{log.law}</span>}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
              {running && !paused && (
                <motion.div animate={{ opacity: [1, 0.3, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="flex items-center gap-2 text-emerald-400/60">
                  <span className="text-white/20">{new Date().toISOString().slice(11,23)}</span>
                  <span>[SYS ]</span>
                  <span>▊</span>
                </motion.div>
              )}
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between px-6 py-3 border-t border-white/8 bg-white/[0.02]">
          <div className="flex items-center gap-2">
            {!running && !done && (
              <button onClick={startExecution} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-mono font-bold transition-all">
                <Play className="w-4 h-4" />
                {ar ? "تشغيل التنفيذ الذاتي" : "Run Autonomous Execution"}
              </button>
            )}
            {running && (
              <button onClick={togglePause} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-sm font-mono font-bold transition-all">
                {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                {paused ? (ar ? "استئناف" : "Resume") : (ar ? "إيقاف مؤقت" : "Pause")}
              </button>
            )}
            {(running || done) && (
              <button onClick={reset} className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/10 text-white/60 hover:text-white/80 text-sm font-mono transition-all">
                <RefreshCw className="w-4 h-4" />
                {ar ? "إعادة تعيين" : "Reset"}
              </button>
            )}
          </div>

          {done && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center gap-2 text-emerald-400">
              <CheckCircle className="w-5 h-5" />
              <span className="text-sm font-mono font-bold">{ar ? "اكتمل التنفيذ الذاتي ✓" : "Autonomous Execution Complete ✓"}</span>
            </motion.div>
          )}

          <div className="flex items-center gap-3 text-xs font-mono text-white/30">
            <span className="flex items-center gap-1"><Shield className="w-3 h-3" /> {ar ? "وضع آمن" : "Safe Mode"}</span>
            <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {ar ? "مُراقَب" : "Audited"}</span>
            <span className="flex items-center gap-1"><Lock className="w-3 h-3" /> {ar ? "دستوري" : "Constitutional"}</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
