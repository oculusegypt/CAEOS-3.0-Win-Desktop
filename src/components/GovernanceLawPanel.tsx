import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Scale, X, CheckCircle, XCircle, AlertTriangle, Shield,
  FileText, Eye, Lock, RefreshCw, Users, Gavel, ChevronDown,
  ChevronUp, Clock, BookOpen, BadgeCheck, AlertCircle
} from "lucide-react";
import type { TechnicalBlueprint, ProjectConstitution } from "../types";

interface GovernanceLaw {
  id: string;
  law: string;
  lawAr: string;
  category: "accountability" | "traceability" | "access" | "immutability" | "review" | "change_control";
  status: "PASS" | "FAIL" | "UNKNOWN" | "REVIEW";
  evidence: string;
  evidenceAr: string;
  article: string;
  remediation: string;
  remediationAr: string;
  severity: "critical" | "high" | "medium" | "low";
}

interface Props {
  blueprint: TechnicalBlueprint | null;
  constitution: ProjectConstitution | null;
  locale: "ar" | "en";
  onClose: () => void;
}

const CATEGORY_META: Record<GovernanceLaw["category"], { icon: React.ElementType; label: string; labelAr: string; color: string }> = {
  accountability:  { icon: Users,      label: "Accountability",   labelAr: "المساءلة",       color: "#6366f1" },
  traceability:    { icon: Eye,         label: "Traceability",     labelAr: "قابلية التتبع",  color: "#0ea5e9" },
  access:          { icon: Lock,        label: "Access Control",   labelAr: "التحكم بالوصول", color: "#f59e0b" },
  immutability:    { icon: Shield,      label: "Immutability",     labelAr: "اللاتغييرية",   color: "#ec4899" },
  review:          { icon: Eye,         label: "Review Cycles",    labelAr: "دورات المراجعة", color: "#10b981" },
  change_control:  { icon: RefreshCw,   label: "Change Control",   labelAr: "ضبط التغيير",   color: "#8b5cf6" },
};

function buildLaws(blueprint: TechnicalBlueprint | null, constitution: ProjectConstitution | null): GovernanceLaw[] {
  const hasADR   = blueprint?.files?.some(f => f.path.toLowerCase().includes("adr")) ?? false;
  const hasAuth  = blueprint?.files?.some(f => f.path.toLowerCase().includes("auth")) ?? false;
  const hasAudit = blueprint?.files?.some(f => f.path.toLowerCase().includes("audit") || f.path.toLowerCase().includes("log")) ?? false;
  const hasCI    = blueprint?.files?.some(f => f.path.toLowerCase().includes("github") || f.path.toLowerCase().includes("ci")) ?? false;
  const hasRBAC  = blueprint?.files?.some(f => f.path.toLowerCase().includes("rbac") || f.path.toLowerCase().includes("role")) ?? false;
  const lawCount = (constitution?.laws?.length ?? 0);

  return [
    {
      id: "GOV-01", category: "accountability",
      law: "Every architectural decision must be owned by a named responsible party.",
      lawAr: "يجب أن يكون لكل قرار معماري مسؤول مُسمّى.",
      status: hasADR ? "PASS" : "FAIL",
      evidence: hasADR ? "ADR directory detected in blueprint structure." : "No ADR structure found in blueprint.",
      evidenceAr: hasADR ? "تم اكتشاف مجلد ADR في البنية." : "لم يُعثر على هيكل ADR.",
      article: "GOV-LAW-01",
      remediation: "Create /docs/adr/ directory with numbered decision records (ADR-001.md…).",
      remediationAr: "أنشئ مجلد /docs/adr/ مع سجلات القرارات المُرقّمة.",
      severity: "high",
    },
    {
      id: "GOV-02", category: "traceability",
      law: "All code changes must trace back to an approved architectural decision or constitution law.",
      lawAr: "يجب ربط كل تغيير في الكود بقرار معماري موافَق عليه أو قانون دستوري.",
      status: hasADR && hasCI ? "PASS" : hasADR ? "REVIEW" : "FAIL",
      evidence: hasCI ? "CI workflow detected — traceability enforcement possible." : "No CI pipeline found for traceability checks.",
      evidenceAr: hasCI ? "تم اكتشاف CI — يمكن تطبيق التتبع." : "لم يُعثر على CI للتتبع.",
      article: "GOV-LAW-02",
      remediation: "Add commit-message linting (commitlint) linked to ADR IDs in CI pipeline.",
      remediationAr: "أضف فحص رسائل الـ commit مرتبطاً بمعرّفات ADR في CI.",
      severity: "medium",
    },
    {
      id: "GOV-03", category: "access",
      law: "Role-Based Access Control (RBAC) must be defined and enforced at the API boundary.",
      lawAr: "يجب تعريف RBAC وتطبيقه عند حدود API.",
      status: hasRBAC ? "PASS" : hasAuth ? "REVIEW" : "FAIL",
      evidence: hasRBAC ? "RBAC module found in blueprint." : hasAuth ? "Auth module exists but RBAC not explicitly defined." : "No auth or RBAC structure found.",
      evidenceAr: hasRBAC ? "تم العثور على وحدة RBAC." : hasAuth ? "وجد وحدة Auth بدون RBAC صريح." : "لم يُعثر على Auth أو RBAC.",
      article: "GOV-LAW-03",
      remediation: "Define role enum in /src/auth/roles.ts and enforce with middleware on every protected route.",
      remediationAr: "عرّف أدوار في /src/auth/roles.ts وطبّقها عبر middleware.",
      severity: "critical",
    },
    {
      id: "GOV-04", category: "immutability",
      law: "Deployed constitution hash must be immutable. Any amendment requires a re-audit cycle.",
      lawAr: "يجب أن يكون hash الدستور المُنشر غير قابل للتغيير. أي تعديل يستلزم دورة مراجعة.",
      status: lawCount > 0 ? "PASS" : "UNKNOWN",
      evidence: lawCount > 0 ? `Constitution contains ${lawCount} laws with hash: ${constitution?.hash?.slice(0,16)}…` : "No constitution hash available.",
      evidenceAr: lawCount > 0 ? `الدستور يحتوي ${lawCount} قانون. hash: ${constitution?.hash?.slice(0,16)}…` : "لا يوجد hash للدستور.",
      article: "GOV-LAW-04",
      remediation: "Store constitution hash in environment variable and compare on each deploy.",
      remediationAr: "احفظ hash الدستور في متغيرات البيئة وقارنه عند كل نشر.",
      severity: "high",
    },
    {
      id: "GOV-05", category: "review",
      law: "Governance review cycles must occur at minimum every 30 days or on major feature releases.",
      lawAr: "يجب إجراء دورات مراجعة الحوكمة كل 30 يوم على الأقل أو عند الإصدارات الكبرى.",
      status: hasCI ? "REVIEW" : "UNKNOWN",
      evidence: hasCI ? "CI present — scheduled governance audit job not detected (manual verification needed)." : "No CI pipeline found for scheduled reviews.",
      evidenceAr: hasCI ? "CI موجود — لم يُكتشف job مجدوَل للمراجعة." : "لا CI للمراجعات المجدوَلة.",
      article: "GOV-LAW-05",
      remediation: "Add a scheduled GitHub Actions workflow: `.github/workflows/governance-audit.yml` — runs monthly.",
      remediationAr: "أضف workflow مجدوَلاً لـ GitHub Actions لمراجعة الحوكمة شهرياً.",
      severity: "medium",
    },
    {
      id: "GOV-06", category: "change_control",
      law: "Breaking API changes require a constitutional amendment vote before deployment.",
      lawAr: "التغييرات الكسرية في API تستلزم تصويت تعديل دستوري قبل النشر.",
      status: hasADR ? "REVIEW" : "FAIL",
      evidence: hasADR ? "ADR process exists. Enforcement in PR review process unclear." : "No ADR or change-control process detected.",
      evidenceAr: hasADR ? "عملية ADR موجودة. التطبيق في PR غير محدد." : "لم يُعثر على عملية ضبط تغيير.",
      article: "GOV-LAW-06",
      remediation: "Add CODEOWNERS file and require 2 constitutional reviewers on PRs touching /api routes.",
      remediationAr: "أضف ملف CODEOWNERS واشترط مراجعَين لكل PR يلمس مسارات /api.",
      severity: "high",
    },
    {
      id: "GOV-07", category: "traceability",
      law: "Audit log must capture: who, what, when, why for all data mutations above sensitivity threshold.",
      lawAr: "يجب أن يسجّل سجل التدقيق: من، ماذا، متى، لماذا لكل تحولات البيانات فوق حد الحساسية.",
      status: hasAudit ? "PASS" : "FAIL",
      evidence: hasAudit ? "Audit/logging module detected in blueprint." : "No audit log module found in blueprint files.",
      evidenceAr: hasAudit ? "تم اكتشاف وحدة تدقيق في البنية." : "لم يُعثر على وحدة سجل تدقيق.",
      article: "GOV-LAW-07",
      remediation: "Implement /src/audit/auditLogger.ts with structured JSON logs: { actor, action, resource, timestamp, reason }.",
      remediationAr: "طبّق /src/audit/auditLogger.ts مع سجلات JSON منظّمة: { actor, action, resource, timestamp, reason }.",
      severity: "critical",
    },
    {
      id: "GOV-08", category: "accountability",
      law: "Constitution laws must map 1:1 to enforcement mechanisms — no orphaned laws.",
      lawAr: "يجب أن تُقابَل كل قوانين الدستور 1:1 بآليات تطبيق — لا قوانين يتيمة.",
      status: lawCount > 5 ? "REVIEW" : lawCount > 0 ? "REVIEW" : "UNKNOWN",
      evidence: lawCount > 0 ? `${lawCount} laws defined. Enforcement mapping requires manual verification.` : "No constitution laws to evaluate.",
      evidenceAr: lawCount > 0 ? `${lawCount} قانون معرّف. التحقق من التطبيق يدوي.` : "لا قوانين دستورية للتقييم.",
      article: "GOV-LAW-08",
      remediation: "Create enforcement-matrix.md listing each law ID, its enforcement code path, and its automated test.",
      remediationAr: "أنشئ enforcement-matrix.md يربط كل قانون بمسار تطبيق وتست آلي.",
      severity: "medium",
    },
  ];
}

const STATUS_META = {
  PASS:    { icon: CheckCircle,  color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/30", label: "PASS",    labelAr: "نجاح" },
  FAIL:    { icon: XCircle,      color: "text-red-400",     bg: "bg-red-500/10 border-red-500/30",         label: "FAIL",    labelAr: "فشل" },
  UNKNOWN: { icon: AlertCircle,  color: "text-slate-400",   bg: "bg-slate-500/10 border-slate-500/30",     label: "UNKNOWN", labelAr: "غير معروف" },
  REVIEW:  { icon: AlertTriangle,color: "text-amber-400",   bg: "bg-amber-500/10 border-amber-500/30",     label: "REVIEW",  labelAr: "مراجعة" },
};

const SEV_COLOR: Record<GovernanceLaw["severity"], string> = {
  critical: "text-red-400 bg-red-500/10 border-red-500/30",
  high:     "text-orange-400 bg-orange-500/10 border-orange-500/30",
  medium:   "text-amber-400 bg-amber-500/10 border-amber-500/30",
  low:      "text-slate-400 bg-slate-500/10 border-slate-500/30",
};

export const GovernanceLawPanel: React.FC<Props> = ({ blueprint, constitution, locale, onClose }) => {
  const ar = locale === "ar";
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filterCat, setFilterCat] = useState<string>("all");

  const laws = useMemo(() => buildLaws(blueprint, constitution), [blueprint, constitution]);
  const filtered = filterCat === "all" ? laws : laws.filter(l => l.category === filterCat);

  const pass    = laws.filter(l => l.status === "PASS").length;
  const fail    = laws.filter(l => l.status === "FAIL").length;
  const review  = laws.filter(l => l.status === "REVIEW").length;
  const unknown = laws.filter(l => l.status === "UNKNOWN").length;
  const score   = Math.round((pass / laws.length) * 100);
  const criticalFails = laws.filter(l => l.status === "FAIL" && l.severity === "critical").length;

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        className="relative z-10 w-full max-w-5xl max-h-[90vh] overflow-hidden rounded-2xl border border-violet-500/20 bg-[#080e1a] shadow-2xl flex flex-col"
        initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/8 bg-gradient-to-r from-violet-900/30 to-indigo-900/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-500/20 flex items-center justify-center border border-violet-500/30">
              <Scale className="w-5 h-5 text-violet-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white font-mono">
                {ar ? "قانون الحوكمة الدستوري" : "Constitutional Governance Law"}
              </h2>
              <p className="text-xs text-violet-300/70 font-mono">
                {ar ? "مراجعة الامتثال الحوكمي · CAEOS v4.0" : "Governance Compliance Audit · CAEOS v4.0"}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-white/40 hover:text-white/80 transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Score Strip */}
        <div className="grid grid-cols-5 gap-px border-b border-white/8">
          {[
            { label: ar ? "النتيجة" : "Score",   value: `${score}%`,        color: score >= 70 ? "text-emerald-400" : score >= 50 ? "text-amber-400" : "text-red-400" },
            { label: ar ? "نجاح" : "Pass",        value: pass,               color: "text-emerald-400" },
            { label: ar ? "فشل" : "Fail",         value: fail,               color: "text-red-400" },
            { label: ar ? "مراجعة" : "Review",    value: review,             color: "text-amber-400" },
            { label: ar ? "حرج" : "Critical",     value: criticalFails,      color: criticalFails > 0 ? "text-red-400" : "text-slate-400" },
          ].map(s => (
            <div key={s.label} className="flex flex-col items-center justify-center py-3 bg-white/[0.02]">
              <span className={`text-xl font-bold font-mono ${s.color}`}>{s.value}</span>
              <span className="text-[10px] text-white/40 font-mono mt-0.5">{s.label}</span>
            </div>
          ))}
        </div>

        {/* Category Filter */}
        <div className="flex gap-2 px-6 py-3 border-b border-white/8 overflow-x-auto">
          <button
            onClick={() => setFilterCat("all")}
            className={`px-3 py-1 rounded-lg text-xs font-mono transition-all border ${filterCat === "all" ? "bg-violet-500/20 border-violet-500/40 text-violet-300" : "border-white/10 text-white/40 hover:text-white/60"}`}
          >
            {ar ? "الكل" : "All"} ({laws.length})
          </button>
          {Object.entries(CATEGORY_META).map(([key, meta]) => {
            const count = laws.filter(l => l.category === key).length;
            return (
              <button
                key={key}
                onClick={() => setFilterCat(key)}
                className={`px-3 py-1 rounded-lg text-xs font-mono transition-all border whitespace-nowrap ${filterCat === key ? "border-violet-500/40 text-violet-300" : "border-white/10 text-white/40 hover:text-white/60"}`}
                style={filterCat === key ? { backgroundColor: meta.color + "22", borderColor: meta.color + "66" } : {}}
              >
                {ar ? meta.labelAr : meta.label} ({count})
              </button>
            );
          })}
        </div>

        {/* Laws List */}
        <div className="flex-1 overflow-auto p-6 space-y-3">
          {filtered.map(law => {
            const st    = STATUS_META[law.status];
            const Icon  = st.icon;
            const catM  = CATEGORY_META[law.category];
            const CatIc = catM.icon;
            const isExp = expanded === law.id;

            return (
              <motion.div
                key={law.id}
                layout
                className={`rounded-xl border ${st.bg} overflow-hidden`}
              >
                <button
                  className="w-full flex items-start gap-4 p-4 text-left hover:bg-white/[0.02] transition-colors"
                  onClick={() => setExpanded(isExp ? null : law.id)}
                >
                  <Icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${st.color}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-mono text-white/30">{law.id}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full border" style={{ color: catM.color, backgroundColor: catM.color + "15", borderColor: catM.color + "40" }}>
                        <CatIc className="w-3 h-3 inline mr-1" />
                        {ar ? catM.labelAr : catM.label}
                      </span>
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${SEV_COLOR[law.severity]}`}>
                        {law.severity.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm text-white/85 font-mono mt-1">
                      {ar ? law.lawAr : law.law}
                    </p>
                    <p className="text-xs text-white/40 font-mono mt-1">
                      {ar ? `الدليل: ${law.evidenceAr}` : `Evidence: ${law.evidence}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`text-xs font-mono font-bold ${st.color}`}>{ar ? st.labelAr : st.label}</span>
                    {isExp ? <ChevronUp className="w-4 h-4 text-white/30" /> : <ChevronDown className="w-4 h-4 text-white/30" />}
                  </div>
                </button>

                <AnimatePresence>
                  {isExp && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden border-t border-white/10"
                    >
                      <div className="px-4 pb-4 pt-3 grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <p className="text-[10px] text-white/30 font-mono uppercase">{ar ? "المادة" : "Article"}</p>
                          <code className="text-xs text-violet-300 font-mono bg-violet-500/10 px-2 py-1 rounded block">{law.article}</code>
                        </div>
                        <div className="space-y-2">
                          <p className="text-[10px] text-white/30 font-mono uppercase">{ar ? "العلاج" : "Remediation"}</p>
                          <p className="text-xs text-emerald-300/80 font-mono">{ar ? law.remediationAr : law.remediation}</p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-white/8 bg-white/[0.02] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gavel className="w-4 h-4 text-violet-400" />
            <span className="text-xs font-mono text-white/40">
              {ar ? "سلطة تنفيذ الحوكمة · CAEOS v4.0" : "Governance Enforcement Authority · CAEOS v4.0"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-3 h-3 text-white/20" />
            <span className="text-[10px] font-mono text-white/20">{new Date().toISOString().slice(0, 19)}Z</span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
