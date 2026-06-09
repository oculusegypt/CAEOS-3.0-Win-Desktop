import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity, X, Cpu, Zap, Shield, Database, Clock,
  CheckCircle, XCircle, AlertTriangle, RefreshCw, Wifi,
  WifiOff, BarChart2, TrendingUp, TrendingDown, Server,
  AlertCircle, Eye, Lock, Radio
} from "lucide-react";
import type { TechnicalBlueprint, ProjectConstitution } from "../types";

interface Metric {
  id: string;
  label: string;
  labelAr: string;
  value: string | number;
  unit?: string;
  status: "ok" | "warn" | "error" | "unknown" | "loading";
  trend?: "up" | "down" | "stable";
  description: string;
  descriptionAr: string;
  icon: React.ElementType;
  color: string;
}

interface APIStatus {
  provider: "qwen" | "gemini" | "simulation";
  connected: boolean;
  latencyMs: number;
  lastCheck: Date;
}

interface Props {
  blueprint: TechnicalBlueprint | null;
  constitution: ProjectConstitution | null;
  locale: "ar" | "en";
  onClose: () => void;
}

const STATUS_META = {
  ok:      { color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/30", icon: CheckCircle },
  warn:    { color: "text-amber-400",   bg: "bg-amber-500/10 border-amber-500/30",     icon: AlertTriangle },
  error:   { color: "text-red-400",     bg: "bg-red-500/10 border-red-500/30",         icon: XCircle },
  unknown: { color: "text-slate-400",   bg: "bg-slate-500/10 border-slate-500/30",     icon: AlertCircle },
  loading: { color: "text-sky-400",     bg: "bg-sky-500/10 border-sky-500/30",         icon: RefreshCw },
};

function deriveMetrics(
  blueprint: TechnicalBlueprint | null,
  constitution: ProjectConstitution | null,
  apiStatus: APIStatus | null
): Metric[] {
  const lawCount     = constitution?.laws?.length ?? 0;
  const fileCount    = blueprint?.files?.length ?? 0;
  const folderCount  = blueprint?.folders?.length ?? 0;
  const hashLen      = constitution?.hash?.length ?? 0;

  const catSet       = new Set(constitution?.laws?.map(l => l.category) ?? []);
  const constitutionComplete = ["architecture","security","quality","governance"].every(c => catSet.has(c as any));

  const hasTests     = blueprint?.files?.some(f => f.path.includes(".test.") || f.path.includes(".spec.")) ?? false;
  const hasCI        = blueprint?.files?.some(f => f.path.includes(".github") || f.path.includes("ci")) ?? false;
  const hasDocker    = blueprint?.files?.some(f => f.path.includes("Dockerfile") || f.path.includes("docker")) ?? false;
  const hasSecurity  = constitution?.laws?.some(l => l.category === "security") ?? false;

  return [
    {
      id: "api-status", icon: Wifi, color: "#10b981",
      label: "AI API Status", labelAr: "حالة AI API",
      value: apiStatus?.connected ? "Connected" : apiStatus === null ? "Checking..." : "Offline",
      status: apiStatus === null ? "loading" : apiStatus.connected ? "ok" : "warn",
      description: apiStatus?.connected
        ? `${apiStatus.provider === "qwen" ? "Qwen-Max" : apiStatus.provider === "gemini" ? "Gemini" : "Simulation"} active`
        : "No AI engine connected — simulation mode",
      descriptionAr: apiStatus?.connected
        ? `${apiStatus.provider === "qwen" ? "Qwen-Max" : apiStatus.provider === "gemini" ? "Gemini" : "محاكاة"} نشط`
        : "لا يوجد AI — وضع المحاكاة",
    },
    {
      id: "api-latency", icon: Clock, color: "#06b6d4",
      label: "API Latency", labelAr: "زمن استجابة API",
      value: apiStatus?.latencyMs ?? "—",
      unit: apiStatus?.latencyMs ? "ms" : "",
      trend: apiStatus?.latencyMs && apiStatus.latencyMs < 800 ? "up" : "down",
      status: !apiStatus?.latencyMs ? "unknown" : apiStatus.latencyMs < 800 ? "ok" : apiStatus.latencyMs < 2000 ? "warn" : "error",
      description: apiStatus?.latencyMs ? `Last response: ${apiStatus.latencyMs}ms` : "Not measured yet",
      descriptionAr: apiStatus?.latencyMs ? `آخر استجابة: ${apiStatus.latencyMs}ms` : "لم يُقس بعد",
    },
    {
      id: "constitution", icon: Shield, color: "#6366f1",
      label: "Constitution", labelAr: "الدستور",
      value: lawCount > 0 ? `${lawCount} laws` : "None",
      status: lawCount === 0 ? "warn" : constitutionComplete ? "ok" : "warn",
      description: lawCount > 0
        ? `Hash: ${constitution?.hash?.slice(0,12)}… | ${constitutionComplete ? "All 4 categories" : "Incomplete"}`
        : "No constitution generated yet",
      descriptionAr: lawCount > 0
        ? `Hash: ${constitution?.hash?.slice(0,12)}… | ${constitutionComplete ? "كل الفئات الأربع" : "غير مكتمل"}`
        : "لم يُنشأ دستور بعد",
    },
    {
      id: "blueprint", icon: Database, color: "#f59e0b",
      label: "Blueprint", labelAr: "المخطط",
      value: fileCount > 0 ? `${fileCount} files` : "None",
      status: fileCount === 0 ? "warn" : fileCount > 10 ? "ok" : "warn",
      description: fileCount > 0 ? `${fileCount} files across ${folderCount} folders` : "No blueprint generated",
      descriptionAr: fileCount > 0 ? `${fileCount} ملف في ${folderCount} مجلد` : "لم يُنشأ مخطط بعد",
    },
    {
      id: "test-coverage", icon: Activity, color: "#8b5cf6",
      label: "Test Files", labelAr: "ملفات الاختبار",
      value: hasTests ? "Detected" : "None",
      status: hasTests ? "ok" : "error",
      description: hasTests ? "Test files found in blueprint" : "No test files — Quality Law violation (target: ≥85%)",
      descriptionAr: hasTests ? "ملفات اختبار موجودة في المخطط" : "لا ملفات اختبار — انتهاك قانون الجودة (هدف: ≥85%)",
    },
    {
      id: "ci-cd", icon: Zap, color: "#f97316",
      label: "CI/CD Pipeline", labelAr: "خط CI/CD",
      value: hasCI ? "Present" : "Missing",
      status: hasCI ? "ok" : "warn",
      description: hasCI ? "GitHub Actions workflow detected in blueprint" : "No CI/CD configuration detected",
      descriptionAr: hasCI ? "تم اكتشاف GitHub Actions" : "لم يُكتشف إعداد CI/CD",
    },
    {
      id: "docker", icon: Server, color: "#0ea5e9",
      label: "Containerization", labelAr: "الحاويات",
      value: hasDocker ? "Docker ready" : "None",
      status: hasDocker ? "ok" : "warn",
      description: hasDocker ? "Dockerfile detected" : "No Dockerfile — deployment portability limited",
      descriptionAr: hasDocker ? "تم اكتشاف Dockerfile" : "لا Dockerfile — قابلية النشر محدودة",
    },
    {
      id: "security-law", icon: Lock, color: "#ef4444",
      label: "Security Law", labelAr: "قانون الأمان",
      value: hasSecurity ? "Active" : "Missing",
      status: hasSecurity ? "ok" : "error",
      description: hasSecurity
        ? "Security constitutional law active"
        : "No security law in constitution — OWASP compliance not enforced",
      descriptionAr: hasSecurity
        ? "قانون الأمان الدستوري نشط"
        : "لا قانون أمان في الدستور",
    },
  ];
}

export const SystemMetricsDashboard: React.FC<Props> = ({ blueprint, constitution, locale, onClose }) => {
  const ar = locale === "ar";
  const [apiStatus, setApiStatus]   = useState<APIStatus | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const checkAPI = useCallback(async () => {
    setRefreshing(true);
    const start = Date.now();
    try {
      const res = await fetch("/api/ai/test-connection");
      const ms  = Date.now() - start;
      const data = await res.json();
      setApiStatus({
        provider: data.mode === "real"
          ? (data.model?.includes("gemini") ? "gemini" : "qwen")
          : "simulation",
        connected: data.connected === true,
        latencyMs: data.responseTimeMs ?? ms,
        lastCheck: new Date(),
      });
    } catch {
      setApiStatus({
        provider: "simulation", connected: false, latencyMs: 0, lastCheck: new Date(),
      });
    } finally {
      setRefreshing(false);
      setLastRefresh(new Date());
    }
  }, []);

  useEffect(() => {
    checkAPI();
    intervalRef.current = setInterval(checkAPI, 60_000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [checkAPI]);

  const metrics = deriveMetrics(blueprint, constitution, apiStatus);

  const healthy  = metrics.filter(m => m.status === "ok").length;
  const warnings = metrics.filter(m => m.status === "warn").length;
  const errors   = metrics.filter(m => m.status === "error").length;
  const score    = Math.round((healthy / metrics.length) * 100);
  const scoreColor = score >= 80 ? "text-emerald-400" : score >= 60 ? "text-amber-400" : "text-red-400";

  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        className="relative z-10 w-full max-w-5xl max-h-[90vh] overflow-hidden rounded-2xl border border-sky-500/20 bg-[#060d1a] shadow-2xl flex flex-col"
        initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/8 bg-gradient-to-r from-sky-900/30 to-cyan-900/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 flex items-center justify-center border border-sky-500/30">
              <BarChart2 className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white font-mono">
                  {ar ? "لوحة مقاييس النظام" : "System Metrics Dashboard"}
                </h2>
                {refreshing && (
                  <span className="flex items-center gap-1 text-[10px] font-mono text-sky-400 bg-sky-500/10 border border-sky-500/30 px-2 py-0.5 rounded-full">
                    <Radio className="w-2.5 h-2.5 animate-pulse" />
                    {ar ? "يحدّث" : "Refreshing"}
                  </span>
                )}
              </div>
              <p className="text-xs text-sky-300/60 font-mono">
                {ar ? "مراقبة الحالة الفورية · CAEOS v4.0" : "Live system health monitoring · CAEOS v4.0"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={checkAPI}
              disabled={refreshing}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 text-white/60 hover:text-white/80 text-xs font-mono transition-all disabled:opacity-40"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
              {ar ? "تحديث" : "Refresh"}
            </button>
            <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-white/40 hover:text-white/80 transition-all">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Score Strip */}
        <div className="grid grid-cols-4 gap-px border-b border-white/8">
          {[
            { label: ar ? "النتيجة الكلية" : "Overall Score",  value: `${score}%`, color: scoreColor },
            { label: ar ? "سليم" : "Healthy",                   value: healthy,     color: "text-emerald-400" },
            { label: ar ? "تحذير" : "Warnings",                 value: warnings,    color: "text-amber-400" },
            { label: ar ? "خطأ" : "Errors",                     value: errors,      color: "text-red-400" },
          ].map(s => (
            <div key={s.label} className="flex flex-col items-center justify-center py-3 bg-white/[0.02]">
              <span className={`text-2xl font-bold font-mono ${s.color}`}>{s.value}</span>
              <span className="text-[10px] text-white/40 font-mono mt-0.5">{s.label}</span>
            </div>
          ))}
        </div>

        {/* Metrics Grid */}
        <div className="flex-1 overflow-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <AnimatePresence>
              {metrics.map((m, idx) => {
                const sm   = STATUS_META[m.status];
                const Icon = m.icon;
                const SI   = sm.icon;
                return (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04 }}
                    className={`rounded-xl border p-4 ${sm.bg} flex items-start gap-4`}
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: m.color + "18", border: `1px solid ${m.color}30` }}
                    >
                      <Icon className="w-5 h-5" style={{ color: m.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-white/40 font-mono">{ar ? m.labelAr : m.label}</span>
                        <div className="flex items-center gap-1">
                          {m.trend === "up"   && <TrendingUp className="w-3 h-3 text-emerald-400" />}
                          {m.trend === "down" && <TrendingDown className="w-3 h-3 text-red-400" />}
                          <SI className={`w-4 h-4 ${sm.color} ${m.status === "loading" ? "animate-spin" : ""}`} />
                        </div>
                      </div>
                      <div className="flex items-baseline gap-1 mt-0.5">
                        <span className="text-lg font-bold font-mono text-white">
                          {typeof m.value === "number" ? m.value.toLocaleString() : m.value}
                        </span>
                        {m.unit && <span className="text-xs text-white/30 font-mono">{m.unit}</span>}
                      </div>
                      <p className="text-[11px] text-white/40 font-mono mt-1 leading-relaxed">
                        {ar ? m.descriptionAr : m.description}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-white/8 bg-white/[0.02] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Eye className="w-3.5 h-3.5 text-sky-400/70" />
            <span className="text-xs font-mono text-white/30">
              {ar ? "يتجدد كل 60 ثانية" : "Auto-refreshes every 60 seconds"}
            </span>
          </div>
          <span className="text-[10px] font-mono text-white/20">
            {ar ? "آخر تحديث:" : "Last refresh:"} {lastRefresh.toISOString().slice(11, 19)}Z
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
};
