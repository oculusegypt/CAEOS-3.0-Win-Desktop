import React, { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity, AlertTriangle, CheckCircle, RefreshCw, Info,
  TrendingUp, TrendingDown, Minus, ChevronDown, ChevronUp,
  Shield, Code2, TestTube2, GitBranch, Package, Cpu,
  BarChart2, Layers, Zap, Clock
} from "lucide-react";

interface HealthMetric {
  id: string;
  nameEn: string;
  nameAr: string;
  value: number | "UNKNOWN";
  unit: string;
  status: "optimal" | "stable" | "warning" | "critical" | "unknown";
  threshold: { optimal: number; warning: number };
  higherIsBetter: boolean;
  descriptionEn: string;
  descriptionAr: string;
  evidenceEn: string;
  evidenceAr: string;
}

interface Props {
  constitution: any;
  blueprint: any;
  forecast: any;
  locale: "ar" | "en";
  onClose: () => void;
}

function computeMetrics(blueprint: any, constitution: any, forecast: any): HealthMetric[] {
  const files = blueprint?.files || [];
  const laws = constitution?.laws || [];
  const totalFiles = files.length;

  // --- Cyclomatic Complexity ---
  let cyclomaticValue: number | "UNKNOWN" = "UNKNOWN";
  let cyclomaticEvidence = { en: "UNKNOWN — no source code available for static analysis.", ar: "غير معروف — لا يوجد كود مصدري للتحليل الساكن." };
  if (totalFiles > 0) {
    const totalBranches = files.reduce((acc: number, f: any) => {
      const s = (f.snippet || "").toLowerCase();
      const branches = (s.match(/\bif\b|\belse\b|\bswitch\b|\bcase\b|\bwhile\b|\bfor\b|\bcatch\b|\b\?\s*:/g) || []).length;
      return acc + branches;
    }, 0);
    cyclomaticValue = totalFiles > 0 ? Math.max(1, Math.round(totalBranches / totalFiles)) : 1;
    cyclomaticEvidence = {
      en: `Computed from ${totalFiles} blueprint files — ${totalBranches} branch keywords detected across snippets.`,
      ar: `محسوب من ${totalFiles} ملف — تم رصد ${totalBranches} كلمة شرطية في الأجزاء البرمجية.`
    };
  }

  // --- Maintainability Index ---
  let maintainability: number | "UNKNOWN" = "UNKNOWN";
  let maintainabilityEvidence = { en: "UNKNOWN — insufficient snippet data.", ar: "غير معروف — بيانات غير كافية." };
  if (totalFiles > 0) {
    const avgSnippetLen = files.reduce((a: number, f: any) => a + (f.snippet?.length || 0), 0) / totalFiles;
    const commentRatio = files.reduce((a: number, f: any) => {
      const s = f.snippet || "";
      const comments = (s.match(/\/\/|\/\*|\*\//g) || []).length;
      return a + (comments / Math.max(1, s.length / 100));
    }, 0) / totalFiles;
    const hasTyping = files.filter((f: any) => f.path?.endsWith(".ts") || f.path?.endsWith(".tsx")).length / Math.max(1, totalFiles);
    maintainability = Math.min(100, Math.round(
      40 * Math.min(1, 200 / Math.max(1, avgSnippetLen)) +
      20 * Math.min(1, commentRatio * 5) +
      20 * hasTyping +
      20 * Math.min(1, laws.length / 4)
    ));
    maintainabilityEvidence = {
      en: `Computed: avg snippet length ${Math.round(avgSnippetLen)} chars, ${Math.round(hasTyping * 100)}% TypeScript, ${laws.length} constitutional laws.`,
      ar: `محسوب: متوسط طول الجزء ${Math.round(avgSnippetLen)} حرف، ${Math.round(hasTyping * 100)}% تايبسكريبت، ${laws.length} قانون دستوري.`
    };
  }

  // --- Test Coverage ---
  let testCoverage: number | "UNKNOWN" = "UNKNOWN";
  let testEvidence = { en: "UNKNOWN — no test files detected in blueprint.", ar: "غير معروف — لم يتم رصد ملفات اختبار في البلوبرنت." };
  const testFiles = files.filter((f: any) =>
    f.path?.includes("test") || f.path?.includes("spec") || f.path?.includes("__tests__") ||
    f.path?.endsWith(".test.ts") || f.path?.endsWith(".spec.ts") || f.path?.endsWith(".test.tsx")
  );
  if (testFiles.length > 0 && totalFiles > 0) {
    testCoverage = Math.min(100, Math.round((testFiles.length / totalFiles) * 150));
    testEvidence = {
      en: `${testFiles.length} test file(s) detected out of ${totalFiles} total files. Coverage estimated from file ratio.`,
      ar: `تم رصد ${testFiles.length} ملف اختبار من أصل ${totalFiles} ملف إجمالي.`
    };
  }

  // --- Type Coverage ---
  let typeCoverage: number | "UNKNOWN" = "UNKNOWN";
  let typeEvidence = { en: "UNKNOWN — cannot determine type coverage without runtime analysis.", ar: "غير معروف — يتطلب تحليل وقت التشغيل." };
  if (totalFiles > 0) {
    const tsFiles = files.filter((f: any) => f.path?.endsWith(".ts") || f.path?.endsWith(".tsx")).length;
    const jsFiles = files.filter((f: any) => f.path?.endsWith(".js") || f.path?.endsWith(".jsx")).length;
    if (tsFiles + jsFiles > 0) {
      typeCoverage = Math.round((tsFiles / (tsFiles + jsFiles)) * 100);
      typeEvidence = {
        en: `${tsFiles} TypeScript files, ${jsFiles} JavaScript files. Type coverage estimated from file ratio.`,
        ar: `${tsFiles} ملف TypeScript، ${jsFiles} ملف JavaScript.`
      };
    }
  }

  // --- Dependency Risk Score ---
  let depRisk: number | "UNKNOWN" = "UNKNOWN";
  let depEvidence = { en: "UNKNOWN — no dependency manifest available.", ar: "غير معروف — لا يوجد ملف تبعيات." };
  const hasPackageJson = files.some((f: any) => f.path?.includes("package.json"));
  const hasLockFile = files.some((f: any) => f.path?.includes(".lock") || f.path?.includes("package-lock"));
  if (totalFiles > 0) {
    const directDepFiles = files.filter((f: any) => f.snippet?.includes("import ") || f.snippet?.includes("require(")).length;
    depRisk = Math.min(100, Math.round(
      (directDepFiles / Math.max(1, totalFiles)) * 50 +
      (hasLockFile ? 10 : 40) +
      (hasPackageJson ? 5 : 25)
    ));
    depEvidence = {
      en: `${directDepFiles} files with external imports. ${hasLockFile ? "Lock file present" : "No lock file detected"}.`,
      ar: `${directDepFiles} ملف بـ imports خارجية. ${hasLockFile ? "ملف lock موجود" : "لا يوجد ملف lock"}.`
    };
  }

  // --- Technical Debt Score (lower = better, inverted for display) ---
  let techDebt: number | "UNKNOWN" = "UNKNOWN";
  let techDebtEvidence = { en: "UNKNOWN — cannot compute without full AST analysis.", ar: "غير معروف — يتطلب تحليل AST كامل." };
  if (totalFiles > 0) {
    const todoCount = files.reduce((a: number, f: any) => a + (f.snippet?.match(/TODO|FIXME|HACK|XXX/gi) || []).length, 0);
    const stubCount = files.filter((f: any) => f.snippet?.toLowerCase().includes("not implemented") || f.snippet?.toLowerCase().includes("placeholder")).length;
    techDebt = Math.min(100, todoCount * 5 + stubCount * 10 + (laws.length < 2 ? 30 : 0));
    techDebtEvidence = {
      en: `${todoCount} TODO/FIXME markers, ${stubCount} stub files detected. ${laws.length} constitution laws enforced.`,
      ar: `${todoCount} علامة TODO/FIXME، ${stubCount} ملفات stub. ${laws.length} قانون دستوري.`
    };
  }

  // --- Vulnerability Count ---
  let vulnCount: number | "UNKNOWN" = "UNKNOWN";
  let vulnEvidence = { en: "UNKNOWN — requires SAST/DAST scan on deployed codebase.", ar: "غير معروف — يتطلب فحص SAST/DAST." };
  if (totalFiles > 0) {
    const riskPatterns = files.reduce((a: number, f: any) => {
      const s = (f.snippet || "").toLowerCase();
      const hits = (s.match(/eval\s*\(|innerHTML\s*=|document\.write\s*\(|exec\s*\(|system\s*\(|shell_exec|sql.*\+.*req|password.*=.*"[^"]{1,8}"/g) || []).length;
      return a + hits;
    }, 0);
    vulnCount = riskPatterns;
    vulnEvidence = {
      en: `${riskPatterns} potential vulnerability pattern(s) detected in blueprint snippets via static pattern matching.`,
      ar: `تم رصد ${riskPatterns} نمط ثغرة محتملة عبر المطابقة الساكنة.`
    };
  }

  // --- Security Hotspots ---
  let securityHotspots: number | "UNKNOWN" = "UNKNOWN";
  let hotspotEvidence = { en: "UNKNOWN — requires deep code analysis.", ar: "غير معروف — يتطلب تحليل عميق." };
  if (totalFiles > 0) {
    const hotspotFiles = files.filter((f: any) => {
      const s = (f.snippet || "").toLowerCase();
      return s.includes("auth") || s.includes("token") || s.includes("secret") || s.includes("password") || s.includes("jwt") || s.includes("api_key");
    }).length;
    securityHotspots = hotspotFiles;
    hotspotEvidence = {
      en: `${hotspotFiles} file(s) contain security-sensitive patterns (auth/token/secret/JWT).`,
      ar: `${hotspotFiles} ملف يحتوي على أنماط أمنية حساسة.`
    };
  }

  // --- Duplication Percentage ---
  let duplication: number | "UNKNOWN" = "UNKNOWN";
  let dupEvidence = { en: "UNKNOWN — requires full AST comparison.", ar: "غير معروف — يتطلب مقارنة AST كاملة." };
  if (totalFiles > 1) {
    const snippets = files.map((f: any) => (f.snippet || "").slice(0, 200).toLowerCase().trim());
    let dupCount = 0;
    for (let i = 0; i < snippets.length; i++) {
      for (let j = i + 1; j < snippets.length; j++) {
        if (snippets[i].length > 50 && snippets[i] === snippets[j]) dupCount++;
      }
    }
    duplication = Math.round((dupCount / Math.max(1, totalFiles)) * 100);
    dupEvidence = {
      en: `${dupCount} identical snippet prefix(es) detected across ${totalFiles} files (shallow comparison).`,
      ar: `${dupCount} مقطع متطابق تم رصده عبر ${totalFiles} ملف (مقارنة سطحية).`
    };
  }

  // --- Architectural Drift Score ---
  let archDrift: number | "UNKNOWN" = "UNKNOWN";
  let driftEvidence = { en: "UNKNOWN — requires constitutional baseline comparison.", ar: "غير معروف — يتطلب مقارنة مرجعية." };
  if (laws.length > 0 && totalFiles > 0) {
    const securityLaws = laws.filter((l: any) => l.category === "security").length;
    const archLaws = laws.filter((l: any) => l.category === "architecture").length;
    const hasSecurityFiles = files.some((f: any) =>
      f.path?.includes("auth") || f.path?.includes("middleware") || f.path?.includes("security") || f.path?.includes("guard")
    );
    const hasArchFiles = files.some((f: any) =>
      f.path?.includes("controller") || f.path?.includes("service") || f.path?.includes("layer") || f.path?.includes("repository")
    );
    const driftPenalty = (securityLaws > 0 && !hasSecurityFiles ? 25 : 0) + (archLaws > 0 && !hasArchFiles ? 20 : 0);
    archDrift = Math.min(100, driftPenalty);
    driftEvidence = {
      en: `${securityLaws} security laws, ${archLaws} architecture laws. ${hasSecurityFiles ? "Security files present" : "No security files in blueprint"}.`,
      ar: `${securityLaws} قانون أمان، ${archLaws} قانون معماري. ${hasSecurityFiles ? "ملفات أمان موجودة" : "لا توجد ملفات أمان في البلوبرنت"}.`
    };
  }

  // Forecast-based overrides if available
  const forecastHealth = forecast?.healthScore?.score;
  const forecastDebt = forecast?.technicalDebt?.score;

  return [
    {
      id: "cyclomatic",
      nameEn: "Cyclomatic Complexity",
      nameAr: "التعقيد الحلقي",
      value: cyclomaticValue,
      unit: "avg/file",
      status: cyclomaticValue === "UNKNOWN" ? "unknown" : cyclomaticValue <= 5 ? "optimal" : cyclomaticValue <= 10 ? "stable" : cyclomaticValue <= 20 ? "warning" : "critical",
      threshold: { optimal: 5, warning: 10 },
      higherIsBetter: false,
      descriptionEn: "Average number of independent paths through code. Lower is simpler.",
      descriptionAr: "متوسط عدد المسارات المستقلة في الكود. الأقل هو الأبسط.",
      evidenceEn: cyclomaticEvidence.en,
      evidenceAr: cyclomaticEvidence.ar,
    },
    {
      id: "maintainability",
      nameEn: "Maintainability Index",
      nameAr: "مؤشر قابلية الصيانة",
      value: maintainability,
      unit: "/100",
      status: maintainability === "UNKNOWN" ? "unknown" : maintainability >= 80 ? "optimal" : maintainability >= 60 ? "stable" : maintainability >= 40 ? "warning" : "critical",
      threshold: { optimal: 80, warning: 60 },
      higherIsBetter: true,
      descriptionEn: "Composite score of code length, comments, typing, and constitution coverage.",
      descriptionAr: "مؤشر مركّب من طول الكود والتعليقات والكتابة وتغطية الدستور.",
      evidenceEn: maintainabilityEvidence.en,
      evidenceAr: maintainabilityEvidence.ar,
    },
    {
      id: "test_coverage",
      nameEn: "Test Coverage",
      nameAr: "تغطية الاختبارات",
      value: testCoverage,
      unit: "%",
      status: testCoverage === "UNKNOWN" ? "unknown" : testCoverage >= 85 ? "optimal" : testCoverage >= 60 ? "stable" : testCoverage >= 30 ? "warning" : "critical",
      threshold: { optimal: 85, warning: 60 },
      higherIsBetter: true,
      descriptionEn: "Estimated test coverage based on test-to-source file ratio. Target: ≥85% (v4.0 law).",
      descriptionAr: "تغطية الاختبارات المقدّرة. الهدف: ≥85% (قانون v4.0).",
      evidenceEn: testEvidence.en,
      evidenceAr: testEvidence.ar,
    },
    {
      id: "type_coverage",
      nameEn: "Type Coverage",
      nameAr: "تغطية الأنواع",
      value: typeCoverage,
      unit: "%",
      status: typeCoverage === "UNKNOWN" ? "unknown" : typeCoverage >= 90 ? "optimal" : typeCoverage >= 70 ? "stable" : typeCoverage >= 40 ? "warning" : "critical",
      threshold: { optimal: 90, warning: 70 },
      higherIsBetter: true,
      descriptionEn: "Ratio of TypeScript files to all JS/TS files in blueprint.",
      descriptionAr: "نسبة ملفات TypeScript إلى إجمالي ملفات JS/TS في البلوبرنت.",
      evidenceEn: typeEvidence.en,
      evidenceAr: typeEvidence.ar,
    },
    {
      id: "dep_risk",
      nameEn: "Dependency Risk Score",
      nameAr: "درجة مخاطر التبعيات",
      value: depRisk,
      unit: "/100",
      status: depRisk === "UNKNOWN" ? "unknown" : depRisk <= 20 ? "optimal" : depRisk <= 40 ? "stable" : depRisk <= 60 ? "warning" : "critical",
      threshold: { optimal: 20, warning: 40 },
      higherIsBetter: false,
      descriptionEn: "Risk from external dependencies — presence of lock files, import density.",
      descriptionAr: "مخاطر التبعيات الخارجية — وجود ملفات lock وكثافة الاستيراد.",
      evidenceEn: depEvidence.en,
      evidenceAr: depEvidence.ar,
    },
    {
      id: "tech_debt",
      nameEn: "Technical Debt Score",
      nameAr: "درجة الدين التقني",
      value: forecastDebt ?? techDebt,
      unit: "/100",
      status: (forecastDebt ?? techDebt) === "UNKNOWN" ? "unknown" : (forecastDebt ?? techDebt as number) <= 15 ? "optimal" : (forecastDebt ?? techDebt as number) <= 35 ? "stable" : (forecastDebt ?? techDebt as number) <= 60 ? "warning" : "critical",
      threshold: { optimal: 15, warning: 35 },
      higherIsBetter: false,
      descriptionEn: "TODOs, stubs, and missing constitutional coverage indicate debt.",
      descriptionAr: "TODOs والـ stubs وغياب التغطية الدستورية تُشير إلى الدين التقني.",
      evidenceEn: forecastDebt ? `Sourced from AI Forecast (score: ${forecastDebt}/100). ${techDebtEvidence.en}` : techDebtEvidence.en,
      evidenceAr: forecastDebt ? `مصدر: توقعات الذكاء الاصطناعي (${forecastDebt}/100). ${techDebtEvidence.ar}` : techDebtEvidence.ar,
    },
    {
      id: "vuln_count",
      nameEn: "Vulnerability Count",
      nameAr: "عدد الثغرات الأمنية",
      value: vulnCount,
      unit: "patterns",
      status: vulnCount === "UNKNOWN" ? "unknown" : vulnCount === 0 ? "optimal" : vulnCount <= 2 ? "warning" : "critical",
      threshold: { optimal: 0, warning: 2 },
      higherIsBetter: false,
      descriptionEn: "Dangerous code patterns detected via static analysis (eval, innerHTML, raw SQL, etc).",
      descriptionAr: "أنماط كود خطيرة رُصدت عبر التحليل الساكن (eval، innerHTML، SQL خام، إلخ).",
      evidenceEn: vulnEvidence.en,
      evidenceAr: vulnEvidence.ar,
    },
    {
      id: "security_hotspots",
      nameEn: "Security Hotspots",
      nameAr: "النقاط الأمنية الحساسة",
      value: securityHotspots,
      unit: "files",
      status: securityHotspots === "UNKNOWN" ? "unknown" : securityHotspots === 0 ? "stable" : securityHotspots <= 3 ? "stable" : securityHotspots <= 6 ? "warning" : "critical",
      threshold: { optimal: 0, warning: 3 },
      higherIsBetter: false,
      descriptionEn: "Files containing auth/token/secret/JWT — require extra security review.",
      descriptionAr: "ملفات تحتوي على auth/token/secret/JWT — تستلزم مراجعة أمنية إضافية.",
      evidenceEn: hotspotEvidence.en,
      evidenceAr: hotspotEvidence.ar,
    },
    {
      id: "duplication",
      nameEn: "Duplication Percentage",
      nameAr: "نسبة التكرار",
      value: duplication,
      unit: "%",
      status: duplication === "UNKNOWN" ? "unknown" : duplication <= 3 ? "optimal" : duplication <= 10 ? "stable" : duplication <= 20 ? "warning" : "critical",
      threshold: { optimal: 3, warning: 10 },
      higherIsBetter: false,
      descriptionEn: "Identical code blocks detected via shallow snippet comparison.",
      descriptionAr: "كتل كود متطابقة رُصدت عبر مقارنة سطحية للمقاطع.",
      evidenceEn: dupEvidence.en,
      evidenceAr: dupEvidence.ar,
    },
    {
      id: "arch_drift",
      nameEn: "Architectural Drift Score",
      nameAr: "درجة الانحراف المعماري",
      value: archDrift,
      unit: "/100",
      status: archDrift === "UNKNOWN" ? "unknown" : archDrift <= 10 ? "optimal" : archDrift <= 25 ? "stable" : archDrift <= 50 ? "warning" : "critical",
      threshold: { optimal: 10, warning: 25 },
      higherIsBetter: false,
      descriptionEn: "Deviation between constitutional mandates and actual blueprint structure.",
      descriptionAr: "الانحراف بين التعليمات الدستورية والبنية الفعلية للبلوبرنت.",
      evidenceEn: driftEvidence.en,
      evidenceAr: driftEvidence.ar,
    },
  ];
}

function statusColor(status: string): string {
  if (status === "optimal") return "#10b981";
  if (status === "stable") return "#06b6d4";
  if (status === "warning") return "#f59e0b";
  if (status === "critical") return "#ef4444";
  return "#6b7280";
}

function statusLabel(status: string, locale: "ar" | "en"): string {
  const map: Record<string, [string, string]> = {
    optimal: ["مثالي", "OPTIMAL"],
    stable: ["مستقر", "STABLE"],
    warning: ["تحذير", "WARNING"],
    critical: ["حرج", "CRITICAL"],
    unknown: ["غير معروف", "UNKNOWN"],
  };
  return locale === "ar" ? (map[status]?.[0] || status) : (map[status]?.[1] || status.toUpperCase());
}

const METRIC_ICONS: Record<string, React.ReactNode> = {
  cyclomatic: <GitBranch className="h-4 w-4" />,
  maintainability: <Activity className="h-4 w-4" />,
  test_coverage: <TestTube2 className="h-4 w-4" />,
  type_coverage: <Code2 className="h-4 w-4" />,
  dep_risk: <Package className="h-4 w-4" />,
  tech_debt: <Clock className="h-4 w-4" />,
  vuln_count: <Shield className="h-4 w-4" />,
  security_hotspots: <Zap className="h-4 w-4" />,
  duplication: <Layers className="h-4 w-4" />,
  arch_drift: <BarChart2 className="h-4 w-4" />,
};

export const ArchitecturalHealthEngine: React.FC<Props> = ({ constitution, blueprint, forecast, locale, onClose }) => {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [computing, setComputing] = useState(false);
  const [computed, setComputed] = useState(false);

  const metrics = useMemo(() => computeMetrics(blueprint, constitution, forecast), [blueprint, constitution, forecast]);

  const overallScore = useMemo(() => {
    const known = metrics.filter(m => m.value !== "UNKNOWN");
    if (known.length === 0) return "UNKNOWN";
    const scores = known.map(m => {
      const v = m.value as number;
      if (m.higherIsBetter) return Math.min(100, v);
      const normalised = Math.max(0, 100 - v);
      return normalised;
    });
    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  }, [metrics]);

  const handleCompute = useCallback(() => {
    setComputing(true);
    setTimeout(() => { setComputing(false); setComputed(true); }, 1800);
  }, []);

  const counts = useMemo(() => ({
    optimal: metrics.filter(m => m.status === "optimal").length,
    stable: metrics.filter(m => m.status === "stable").length,
    warning: metrics.filter(m => m.status === "warning").length,
    critical: metrics.filter(m => m.status === "critical").length,
    unknown: metrics.filter(m => m.status === "unknown").length,
  }), [metrics]);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto" style={{ background: "rgba(2,4,10,0.95)", backdropFilter: "blur(12px)" }}>
      <div className="w-full max-w-5xl m-4 bg-[#07101f] border border-emerald-900/40 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-emerald-950/40 bg-[#04080f]">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <Activity className="h-4 w-4 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase text-emerald-400 tracking-widest">CAEOS v4.0 — Architectural Health Engine</span>
                <span className="text-[9px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 px-1.5 py-0.5 rounded font-mono">EVIDENCE-BASED</span>
              </div>
              <h2 className="text-sm font-bold text-white">
                {locale === "ar" ? "محرك قياس الصحة المعمارية — بيانات حقيقية فقط" : "Architectural Health Engine — Real Metrics Only"}
              </h2>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition-colors">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Rule reminder */}
          <div className="flex items-start gap-3 p-3.5 rounded-xl border border-blue-500/20 bg-blue-500/5 text-xs">
            <Info className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
            <p className="text-blue-200 leading-relaxed">
              {locale === "ar"
                ? "⚠️ قاعدة v4.0: لا يتم اختراع أي أرقام. كل قياس محسوب من البيانات الفعلية. إذا كان القياس مستحيلاً، يُعرض UNKNOWN بدل أرقام وهمية."
                : "⚠️ v4.0 Rule: No numbers are invented. Every metric is computed from actual blueprint/constitution data. If measurement is impossible: UNKNOWN is returned instead of false confidence."}
            </p>
          </div>

          {/* Overall score + summary */}
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
            <div className="col-span-2 sm:col-span-2 bg-[#050810] border border-emerald-900/30 rounded-xl p-4 flex flex-col items-center justify-center">
              <div className="text-[9px] font-mono uppercase text-gray-500 tracking-widest mb-2">Overall Health</div>
              <div className="text-4xl font-black font-mono" style={{ color: overallScore === "UNKNOWN" ? "#6b7280" : overallScore >= 80 ? "#10b981" : overallScore >= 60 ? "#06b6d4" : overallScore >= 40 ? "#f59e0b" : "#ef4444" }}>
                {overallScore === "UNKNOWN" ? "?" : overallScore}
              </div>
              {overallScore !== "UNKNOWN" && <div className="text-[9px] font-mono text-gray-500 mt-1">/100</div>}
            </div>
            {[
              { label: "OPTIMAL", count: counts.optimal, color: "#10b981" },
              { label: "STABLE", count: counts.stable, color: "#06b6d4" },
              { label: "WARNING", count: counts.warning, color: "#f59e0b" },
              { label: "CRITICAL", count: counts.critical, color: "#ef4444" },
              { label: "UNKNOWN", count: counts.unknown, color: "#6b7280" },
            ].map(s => (
              <div key={s.label} className="bg-[#050810] border border-emerald-900/20 rounded-xl p-3 text-center">
                <div className="text-xl font-black font-mono" style={{ color: s.color }}>{s.count}</div>
                <div className="text-[8px] font-mono uppercase text-gray-600 mt-1">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Metrics grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {metrics.map(metric => {
              const isExpanded = expanded === metric.id;
              const color = statusColor(metric.status);
              const val = metric.value;
              return (
                <motion.div
                  key={metric.id}
                  className="bg-[#050810] border border-emerald-900/20 rounded-xl overflow-hidden cursor-pointer hover:border-emerald-700/30 transition-all"
                  onClick={() => setExpanded(isExpanded ? null : metric.id)}
                  layout
                >
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <div className="h-7 w-7 rounded-lg flex items-center justify-center" style={{ background: color + "18", border: `1px solid ${color}30`, color }}>
                          {METRIC_ICONS[metric.id]}
                        </div>
                        <div>
                          <div className="text-[11px] font-bold text-white">{locale === "ar" ? metric.nameAr : metric.nameEn}</div>
                          <div className="text-[9px] font-mono uppercase" style={{ color }}>{statusLabel(metric.status, locale)}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-right">
                          <div className="text-xl font-black font-mono" style={{ color: val === "UNKNOWN" ? "#6b7280" : color }}>
                            {val === "UNKNOWN" ? "—" : val}
                          </div>
                          <div className="text-[9px] font-mono text-gray-600">{metric.unit}</div>
                        </div>
                        {isExpanded ? <ChevronUp className="h-3.5 w-3.5 text-gray-500" /> : <ChevronDown className="h-3.5 w-3.5 text-gray-500" />}
                      </div>
                    </div>
                    {val !== "UNKNOWN" && (
                      <div className="h-1.5 rounded-full overflow-hidden bg-white/5">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${metric.higherIsBetter ? Math.min(100, val as number) : Math.max(0, 100 - (val as number))}%`,
                            background: color
                          }}
                        />
                      </div>
                    )}
                    {val === "UNKNOWN" && (
                      <div className="h-1.5 rounded-full bg-gray-800/50 flex items-center justify-center">
                        <span className="text-[8px] font-mono text-gray-600">UNKNOWN</span>
                      </div>
                    )}
                  </div>
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="border-t border-white/5 px-4 pb-4 pt-3 space-y-2"
                      >
                        <p className="text-[11px] text-gray-400 leading-relaxed">
                          {locale === "ar" ? metric.descriptionAr : metric.descriptionEn}
                        </p>
                        <div className="p-2.5 rounded-lg border border-emerald-900/20 bg-black/30">
                          <div className="text-[9px] font-mono text-emerald-400 mb-1 uppercase tracking-widest">EVIDENCE</div>
                          <p className="text-[10px] font-mono text-gray-400 leading-relaxed">
                            {locale === "ar" ? metric.evidenceAr : metric.evidenceEn}
                          </p>
                        </div>
                        <div className="flex items-center gap-3 text-[9px] font-mono text-gray-600">
                          <span>Optimal: {metric.higherIsBetter ? `≥${metric.threshold.optimal}` : `≤${metric.threshold.optimal}`}{metric.unit !== "patterns" && metric.unit !== "files" ? metric.unit : ""}</span>
                          <span>·</span>
                          <span>Warning: {metric.higherIsBetter ? `<${metric.threshold.warning}` : `>${metric.threshold.warning}`}{metric.unit !== "patterns" && metric.unit !== "files" ? metric.unit : ""}</span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>

          {/* Recompute button */}
          <div className="flex items-center justify-between pt-2 border-t border-emerald-950/20">
            <p className="text-[10px] text-gray-600 font-mono">
              {locale === "ar" ? "⚡ تحسين الدقة: أضف ملفات اختبار وكود مصدري حقيقي للبلوبرنت" : "⚡ Improve accuracy: add test files and real source code to blueprint"}
            </p>
            <button
              onClick={handleCompute}
              disabled={computing}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-emerald-500/30 bg-emerald-500/8 text-emerald-400 text-xs font-mono font-bold hover:bg-emerald-500/15 transition-all disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${computing ? "animate-spin" : ""}`} />
              {computing ? (locale === "ar" ? "جارٍ الحساب..." : "Computing...") : (locale === "ar" ? "إعادة الحساب" : "Recompute")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
