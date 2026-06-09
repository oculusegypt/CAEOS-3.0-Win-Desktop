import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare, BarChart2, Shield, CheckCircle2, UserCheck,
  FolderOpen, Code2, TestTube2, Lock, Cloud, Zap, Eye,
  ChevronRight, Clock, Circle, AlertCircle
} from "lucide-react";

interface Phase {
  id: number;
  nameEn: string;
  nameAr: string;
  icon: React.ReactNode;
  color: string;
  category: "analysis" | "governance" | "generation" | "security" | "delivery" | "audit";
  lawRef: string;
  descriptionEn: string;
  descriptionAr: string;
  outputsEn: string[];
  outputsAr: string[];
  mapToStage: number;
}

interface Props {
  currentStep: number;
  locale: "ar" | "en";
  compact?: boolean;
}

const PHASES: Phase[] = [
  {
    id: 1,
    nameEn: "Intent Extraction",
    nameAr: "استخراج النية",
    icon: <MessageSquare className="h-3.5 w-3.5" />,
    color: "#06b6d4",
    category: "analysis",
    lawRef: "ARCH-001",
    mapToStage: 1,
    descriptionEn: "Extract user intent, project scope, and success criteria through structured interrogation.",
    descriptionAr: "استخراج نية المستخدم ونطاق المشروع ومعايير النجاح عبر استجواب منظّم.",
    outputsEn: ["Project intent document", "Success criteria list", "Scope boundaries"],
    outputsAr: ["وثيقة نية المشروع", "قائمة معايير النجاح", "حدود النطاق"],
  },
  {
    id: 2,
    nameEn: "Architectural Analysis",
    nameAr: "التحليل المعماري",
    icon: <BarChart2 className="h-3.5 w-3.5" />,
    color: "#8b5cf6",
    category: "analysis",
    lawRef: "ARCH-002",
    mapToStage: 1,
    descriptionEn: "Analyze system requirements to determine optimal architecture — monolith vs microservices, sync vs async.",
    descriptionAr: "تحليل متطلبات النظام لتحديد المعمارية المثلى — monolith مقابل microservices.",
    outputsEn: ["Architecture decision records", "Technology stack recommendations", "Dependency graph"],
    outputsAr: ["سجلات قرارات المعمارية", "توصيات المكدس التقني", "رسم بياني للتبعيات"],
  },
  {
    id: 3,
    nameEn: "Constitution Creation",
    nameAr: "صياغة الدستور",
    icon: <Shield className="h-3.5 w-3.5" />,
    color: "#10b981",
    category: "governance",
    lawRef: "GOV-001",
    mapToStage: 2,
    descriptionEn: "Compile project-specific constitutional laws covering architecture, security, quality, and governance.",
    descriptionAr: "تجميع القوانين الدستورية الخاصة بالمشروع شاملةً المعمارية والأمان والجودة والحوكمة.",
    outputsEn: ["Constitutional law document", "Security law clauses", "Quality law thresholds"],
    outputsAr: ["وثيقة القانون الدستوري", "بنود قانون الأمان", "حدود قانون الجودة"],
  },
  {
    id: 4,
    nameEn: "Governance Validation",
    nameAr: "التحقق من الحوكمة",
    icon: <CheckCircle2 className="h-3.5 w-3.5" />,
    color: "#f59e0b",
    category: "governance",
    lawRef: "GOV-002",
    mapToStage: 2,
    descriptionEn: "Validate constitution against best practices. Cross-check laws for conflicts and completeness.",
    descriptionAr: "التحقق من الدستور مقابل أفضل الممارسات. التحقق المتقاطع من التعارضات والاكتمال.",
    outputsEn: ["Validation report", "Conflict resolution log", "Compliance score"],
    outputsAr: ["تقرير التحقق", "سجل حل التعارضات", "درجة الامتثال"],
  },
  {
    id: 5,
    nameEn: "User Approval",
    nameAr: "موافقة المستخدم",
    icon: <UserCheck className="h-3.5 w-3.5" />,
    color: "#f97316",
    category: "governance",
    lawRef: "GOV-003",
    mapToStage: 3,
    descriptionEn: "Present constitution to user for review. Human must explicitly ratify before any code generation begins.",
    descriptionAr: "عرض الدستور للمراجعة. يجب على الإنسان التصديق صراحةً قبل بدء أي توليد للكود.",
    outputsEn: ["Signed ratification record", "Ratifier identity", "Constitutional hash"],
    outputsAr: ["سجل التصديق الموقّع", "هوية المُصادِق", "بصمة الدستور"],
  },
  {
    id: 6,
    nameEn: "Repository Generation",
    nameAr: "توليد المستودع",
    icon: <FolderOpen className="h-3.5 w-3.5" />,
    color: "#a855f7",
    category: "generation",
    lawRef: "ARCH-003",
    mapToStage: 4,
    descriptionEn: "Generate complete repository structure — frontend, backend, database, infrastructure, CI/CD. No stubs.",
    descriptionAr: "توليد هيكل مستودع كامل — واجهة أمامية، خلفية، قاعدة بيانات، بنية تحتية، CI/CD. بدون stubs.",
    outputsEn: ["Full directory structure", "Package configurations", "Environment templates"],
    outputsAr: ["هيكل المجلدات الكامل", "تكوينات الحزم", "قوالب البيئة"],
  },
  {
    id: 7,
    nameEn: "Code Generation",
    nameAr: "توليد الكود",
    icon: <Code2 className="h-3.5 w-3.5" />,
    color: "#06b6d4",
    category: "generation",
    lawRef: "ARCH-004",
    mapToStage: 4,
    descriptionEn: "Generate all application source code files. Production-ready. No TODO comments. No placeholder functions.",
    descriptionAr: "توليد جميع ملفات الكود المصدري. جاهز للإنتاج. بدون تعليقات TODO. بدون دوال placeholder.",
    outputsEn: ["All source files", "Type definitions", "Service implementations"],
    outputsAr: ["جميع ملفات المصدر", "تعريفات الأنواع", "تطبيقات الخدمات"],
  },
  {
    id: 8,
    nameEn: "Testing Generation",
    nameAr: "توليد الاختبارات",
    icon: <TestTube2 className="h-3.5 w-3.5" />,
    color: "#10b981",
    category: "generation",
    lawRef: "QUAL-001",
    mapToStage: 4,
    descriptionEn: "Generate test suites targeting ≥85% coverage: unit, integration, E2E, load, contract, chaos, mutation.",
    descriptionAr: "توليد مجموعات اختبار تستهدف ≥85% تغطية: وحدة، تكامل، E2E، حمل، عقد، فوضى، طفرة.",
    outputsEn: ["Unit test suite", "Integration tests", "E2E test scenarios", "Load test scripts"],
    outputsAr: ["مجموعة اختبارات الوحدة", "اختبارات التكامل", "سيناريوهات E2E", "نصوص اختبار الحمل"],
  },
  {
    id: 9,
    nameEn: "Security Hardening",
    nameAr: "تصليب الأمان",
    icon: <Lock className="h-3.5 w-3.5" />,
    color: "#ef4444",
    category: "security",
    lawRef: "SEC-001",
    mapToStage: 4,
    descriptionEn: "Apply all security laws: OWASP mitigations, RBAC, JWT hardening, rate limiting, input validation.",
    descriptionAr: "تطبيق جميع قوانين الأمان: تخفيف OWASP، RBAC، تقوية JWT، تحديد المعدل، التحقق من المدخلات.",
    outputsEn: ["Security configuration", "RBAC policies", "JWT configuration", "Rate limit rules"],
    outputsAr: ["تكوين الأمان", "سياسات RBAC", "تكوين JWT", "قواعد تحديد المعدل"],
  },
  {
    id: 10,
    nameEn: "Infrastructure Generation",
    nameAr: "توليد البنية التحتية",
    icon: <Cloud className="h-3.5 w-3.5" />,
    color: "#3b82f6",
    category: "delivery",
    lawRef: "DEVOPS-001",
    mapToStage: 4,
    descriptionEn: "Generate IaC: Terraform, Kubernetes manifests, Helm charts. All environments: dev/staging/production.",
    descriptionAr: "توليد IaC: Terraform، Kubernetes manifests، Helm charts. جميع البيئات: dev/staging/production.",
    outputsEn: ["Terraform modules", "Kubernetes manifests", "Helm chart", "Environment configs"],
    outputsAr: ["وحدات Terraform", "Kubernetes manifests", "Helm chart", "تكوينات البيئة"],
  },
  {
    id: 11,
    nameEn: "Deployment Automation",
    nameAr: "أتمتة النشر",
    icon: <Zap className="h-3.5 w-3.5" />,
    color: "#f97316",
    category: "delivery",
    lawRef: "DEVOPS-002",
    mapToStage: 4,
    descriptionEn: "Generate CI/CD pipelines with security gates, automated rollback, and multi-environment deployments.",
    descriptionAr: "توليد خطوط أنابيب CI/CD مع بوابات الأمان والاسترجاع التلقائي والنشر متعدد البيئات.",
    outputsEn: ["GitHub Actions CI", "Deploy pipeline", "Rollback procedures", "Health checks"],
    outputsAr: ["GitHub Actions CI", "خط أنابيب النشر", "إجراءات الاسترجاع", "فحوصات الصحة"],
  },
  {
    id: 12,
    nameEn: "Constitutional Auditing",
    nameAr: "التدقيق الدستوري المستمر",
    icon: <Eye className="h-3.5 w-3.5" />,
    color: "#14b8a6",
    category: "audit",
    lawRef: "GOV-004",
    mapToStage: 4,
    descriptionEn: "Continuous real-time auditing of all generated code against constitutional laws. Evidence-based findings.",
    descriptionAr: "تدقيق مستمر في الوقت الحقيقي لجميع الأكواد المولّدة مقابل القوانين الدستورية. نتائج قائمة على الأدلة.",
    outputsEn: ["Compliance score", "Evidence-based findings", "Violation report", "Remediation guide"],
    outputsAr: ["درجة الامتثال", "نتائج قائمة على الأدلة", "تقرير الانتهاكات", "دليل التصحيح"],
  },
];

const CAT_LABELS: Record<string, [string, string]> = {
  analysis: ["تحليل", "ANALYSIS"],
  governance: ["حوكمة", "GOVERNANCE"],
  generation: ["توليد", "GENERATION"],
  security: ["أمان", "SECURITY"],
  delivery: ["تسليم", "DELIVERY"],
  audit: ["تدقيق", "AUDIT"],
};

function phaseStatus(phase: Phase, currentStep: number): "completed" | "active" | "upcoming" {
  const stagePhaseMap: Record<number, number[]> = {
    1: [1, 2],
    2: [3, 4],
    3: [5],
    4: [6, 7, 8, 9, 10, 11, 12],
  };
  const completedPhases = Object.entries(stagePhaseMap)
    .filter(([stage]) => parseInt(stage) < currentStep)
    .flatMap(([, phases]) => phases);
  const activePhases = stagePhaseMap[currentStep] || [];

  if (completedPhases.includes(phase.id)) return "completed";
  if (activePhases.includes(phase.id)) return "active";
  return "upcoming";
}

export const ExecutionPipeline12: React.FC<Props> = ({ currentStep, locale, compact = false }) => {
  const [expandedPhase, setExpandedPhase] = useState<number | null>(null);

  if (compact) {
    return (
      <div className="bg-[#04080f] border border-emerald-950/30 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-[9px] font-mono uppercase text-emerald-400 tracking-widest">12-Phase Execution Pipeline</span>
          <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-mono">v4.0</span>
        </div>
        <div className="flex items-center gap-1 flex-wrap">
          {PHASES.map(phase => {
            const status = phaseStatus(phase, currentStep);
            return (
              <div
                key={phase.id}
                className="flex items-center justify-center h-6 w-6 rounded-full text-[8px] font-black font-mono transition-all"
                style={{
                  background: status === "completed" ? phase.color + "30" : status === "active" ? phase.color + "20" : "#ffffff08",
                  border: `1.5px solid ${status === "completed" ? phase.color : status === "active" ? phase.color + "60" : "#ffffff15"}`,
                  color: status === "completed" ? phase.color : status === "active" ? phase.color : "#374151",
                }}
                title={locale === "ar" ? phase.nameAr : phase.nameEn}
              >
                {status === "completed" ? "✓" : phase.id}
              </div>
            );
          })}
        </div>
        <div className="mt-2 text-[9px] font-mono text-gray-600">
          {PHASES.filter(p => phaseStatus(p, currentStep) === "completed").length}/{PHASES.length} {locale === "ar" ? "مرحلة مكتملة" : "phases complete"}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#04080f] border border-emerald-950/30 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-emerald-950/30 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono uppercase text-emerald-400 tracking-widest">CAEOS v4.0</span>
          <ChevronRight className="h-3 w-3 text-gray-600" />
          <span className="text-[10px] font-mono text-white font-bold">12-Phase Execution Pipeline</span>
        </div>
        <div className="text-[9px] font-mono text-gray-600">
          {PHASES.filter(p => phaseStatus(p, currentStep) === "completed").length}/{PHASES.length} complete
        </div>
      </div>

      <div className="p-4 space-y-2">
        {PHASES.map((phase, idx) => {
          const status = phaseStatus(phase, currentStep);
          const isExpanded = expandedPhase === phase.id;
          const catLabel = locale === "ar" ? CAT_LABELS[phase.category][0] : CAT_LABELS[phase.category][1];

          return (
            <motion.div key={phase.id} layout className="rounded-xl overflow-hidden border transition-all"
              style={{
                borderColor: status === "active" ? phase.color + "50" : status === "completed" ? phase.color + "25" : "#ffffff08",
                background: status === "active" ? phase.color + "08" : "#050810",
              }}
            >
              <button
                onClick={() => setExpandedPhase(isExpanded ? null : phase.id)}
                className="w-full flex items-center gap-3 p-3 text-left cursor-pointer hover:bg-white/2 transition-colors"
              >
                {/* Phase number + status */}
                <div className="flex items-center justify-center h-7 w-7 rounded-full flex-shrink-0 transition-all"
                  style={{
                    background: status === "completed" ? phase.color + "25" : status === "active" ? phase.color + "20" : "#ffffff08",
                    border: `1.5px solid ${status === "completed" ? phase.color : status === "active" ? phase.color + "60" : "#ffffff15"}`,
                    color: status === "completed" ? phase.color : status === "active" ? phase.color : "#374151",
                  }}
                >
                  {status === "completed"
                    ? <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                    : status === "active"
                    ? <span className="text-[8px] font-black">{phase.id}</span>
                    : <span className="text-[8px] font-black">{phase.id}</span>
                  }
                </div>

                {/* Icon */}
                <div className="flex-shrink-0" style={{ color: status === "upcoming" ? "#374151" : phase.color }}>
                  {phase.icon}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-[11px] font-bold transition-colors ${status === "upcoming" ? "text-gray-600" : "text-white"}`}>
                      {locale === "ar" ? phase.nameAr : phase.nameEn}
                    </span>
                    <span className="text-[8px] font-mono bg-black/40 border border-gray-800 text-gray-600 px-1.5 py-0.5 rounded uppercase">{catLabel}</span>
                    <span className="text-[8px] font-mono text-gray-700">{phase.lawRef}</span>
                  </div>
                </div>

                {/* Status indicator */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {status === "active" && (
                    <span className="text-[8px] font-mono font-bold px-1.5 py-0.5 rounded" style={{ color: phase.color, background: phase.color + "15", border: `1px solid ${phase.color}30` }}>ACTIVE</span>
                  )}
                  {status === "completed" && (
                    <span className="text-[8px] font-mono font-bold text-emerald-400">✓</span>
                  )}
                  {status === "upcoming" && (
                    <Clock className="h-3 w-3 text-gray-700" />
                  )}
                  {isExpanded ? (
                    <svg className="h-3.5 w-3.5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg>
                  ) : (
                    <svg className="h-3.5 w-3.5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                  )}
                </div>
              </button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="border-t px-4 pb-4 pt-3 space-y-3"
                    style={{ borderColor: "#ffffff08" }}
                  >
                    <p className="text-[11px] text-gray-400 leading-relaxed">
                      {locale === "ar" ? phase.descriptionAr : phase.descriptionEn}
                    </p>
                    <div>
                      <div className="text-[9px] font-mono text-gray-600 uppercase mb-1.5">{locale === "ar" ? "مخرجات هذه المرحلة" : "Phase Outputs"}</div>
                      <div className="grid grid-cols-2 gap-1">
                        {(locale === "ar" ? phase.outputsAr : phase.outputsEn).map((output, i) => (
                          <div key={i} className="flex items-center gap-1.5 text-[10px] text-gray-500">
                            <div className="h-1 w-1 rounded-full flex-shrink-0" style={{ background: phase.color }} />
                            {output}
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
