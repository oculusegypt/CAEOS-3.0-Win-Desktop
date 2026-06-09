import React from "react";
import { motion } from "framer-motion";
import { AlertTriangle, XCircle, ChevronRight, Shield, RefreshCw, CheckCircle } from "lucide-react";

interface ConflictItem {
  id: string;
  type: "constitutional" | "security" | "quality" | "architecture";
  severity: "blocking" | "warning";
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  affectedComponents: string[];
  recommendedResolutionEn: string;
  recommendedResolutionAr: string;
  lawRef: string;
}

interface Props {
  conflicts: string[] | ConflictItem[];
  modules?: string[];
  locale: "ar" | "en";
  onResolve: () => void;
  onIgnore?: () => void;
  onClose: () => void;
  title?: string;
}

function normalizeConflicts(raw: string[] | ConflictItem[]): ConflictItem[] {
  return raw.map((c, i) => {
    if (typeof c === "string") {
      return {
        id: `conflict-${i}`,
        type: "constitutional" as const,
        severity: "blocking" as const,
        titleEn: "Constitutional Conflict Detected",
        titleAr: "تم رصد تعارض دستوري",
        descriptionEn: c,
        descriptionAr: c,
        affectedComponents: [],
        recommendedResolutionEn: "Add the required module or adjust the constitutional law configuration.",
        recommendedResolutionAr: "أضف الوحدة المطلوبة أو اضبط إعداد القانون الدستوري.",
        lawRef: "CAEOS-v4.0",
      };
    }
    return c;
  });
}

const TYPE_COLORS: Record<string, string> = {
  constitutional: "#f59e0b",
  security: "#ef4444",
  quality: "#06b6d4",
  architecture: "#8b5cf6",
};

const TYPE_ICONS: Record<string, React.ReactNode> = {
  constitutional: <Shield className="h-4 w-4" />,
  security: <XCircle className="h-4 w-4" />,
  quality: <CheckCircle className="h-4 w-4" />,
  architecture: <RefreshCw className="h-4 w-4" />,
};

export const ConflictReporter: React.FC<Props> = ({
  conflicts: rawConflicts,
  modules = [],
  locale,
  onResolve,
  onIgnore,
  onClose,
  title,
}) => {
  const conflicts = normalizeConflicts(rawConflicts);
  const blockingCount = conflicts.filter(c => c.severity === "blocking").length;
  const warningCount = conflicts.filter(c => c.severity === "warning").length;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" style={{ background: "rgba(2,4,10,0.97)", backdropFilter: "blur(12px)" }}>
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-2xl bg-[#07101f] border border-amber-900/50 rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-900/30 to-transparent border-b border-amber-900/40 px-6 py-4">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
              <AlertTriangle className="h-5 w-5 text-amber-400" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[9px] font-mono uppercase text-amber-400 tracking-widest">CAEOS v4.0 — Constitutional Conflict Report</span>
                <span className="text-[8px] bg-amber-500/15 text-amber-400 border border-amber-500/25 px-1.5 py-0.5 rounded font-mono">GENERATION PAUSED</span>
              </div>
              <h2 className="text-sm font-bold text-white">{title || (locale === "ar" ? "تعارض دستوري — تم إيقاف التوليد" : "Constitutional Conflict — Generation Paused")}</h2>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                {locale === "ar"
                  ? "تم رصد تعارضات بين الوحدات المختارة والقوانين الدستورية. يتطلب قرار المستخدم قبل الاستمرار."
                  : "Conflicts detected between selected modules and constitutional laws. User decision required before proceeding."}
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {/* Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-red-500/8 border border-red-500/20 rounded-xl p-3 text-center">
              <div className="text-2xl font-black font-mono text-red-400">{blockingCount}</div>
              <div className="text-[8px] font-mono uppercase text-gray-600 mt-1">{locale === "ar" ? "تعارضات مُوقِفة" : "BLOCKING CONFLICTS"}</div>
            </div>
            <div className="bg-amber-500/8 border border-amber-500/20 rounded-xl p-3 text-center">
              <div className="text-2xl font-black font-mono text-amber-400">{warningCount}</div>
              <div className="text-[8px] font-mono uppercase text-gray-600 mt-1">{locale === "ar" ? "تحذيرات" : "WARNINGS"}</div>
            </div>
          </div>

          {/* Conflict list */}
          <div className="space-y-3 max-h-[45vh] overflow-y-auto pr-1">
            {conflicts.map((conflict, i) => {
              const color = TYPE_COLORS[conflict.type];
              return (
                <div key={conflict.id} className="rounded-xl border overflow-hidden" style={{ borderColor: color + "30", background: color + "05" }}>
                  <div className="px-4 py-3">
                    <div className="flex items-start gap-3">
                      <div className="h-6 w-6 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: color + "20", color }}>
                        {TYPE_ICONS[conflict.type]}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="text-[11px] font-bold text-white">{locale === "ar" ? conflict.titleAr : conflict.titleEn}</span>
                          <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded border uppercase ${conflict.severity === "blocking" ? "text-red-400 border-red-500/30 bg-red-500/10" : "text-amber-400 border-amber-500/30 bg-amber-500/10"}`}>
                            {conflict.severity === "blocking" ? (locale === "ar" ? "مُوقِف" : "BLOCKING") : (locale === "ar" ? "تحذير" : "WARNING")}
                          </span>
                          <span className="text-[8px] font-mono text-gray-600 bg-black/40 border border-gray-800 px-1.5 py-0.5 rounded">{conflict.lawRef}</span>
                        </div>
                        <p className="text-[10px] text-gray-400 leading-relaxed mb-2">
                          {locale === "ar" ? conflict.descriptionAr : conflict.descriptionEn}
                        </p>
                        {conflict.affectedComponents.length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-2">
                            {conflict.affectedComponents.map(comp => (
                              <span key={comp} className="text-[8px] font-mono bg-black/40 text-gray-500 border border-gray-800 px-1.5 py-0.5 rounded">{comp}</span>
                            ))}
                          </div>
                        )}
                        <div className="p-2.5 rounded-lg border border-emerald-900/20 bg-black/20">
                          <div className="text-[8px] font-mono text-emerald-400 uppercase mb-1">
                            <ChevronRight className="h-2.5 w-2.5 inline" />
                            {locale === "ar" ? "الحل الموصى به" : "RECOMMENDED RESOLUTION"}
                          </div>
                          <p className="text-[10px] text-gray-400 leading-relaxed">
                            {locale === "ar" ? conflict.recommendedResolutionAr : conflict.recommendedResolutionEn}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-2 border-t border-amber-950/30">
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-white text-xs font-mono underline transition-colors cursor-pointer"
            >
              {locale === "ar" ? "إلغاء" : "Cancel"}
            </button>
            <div className="flex items-center gap-3">
              {onIgnore && (
                <button
                  onClick={onIgnore}
                  className="px-4 py-2 rounded-lg border border-amber-500/25 bg-amber-500/8 text-amber-400 text-xs font-mono font-bold hover:bg-amber-500/15 transition-all cursor-pointer"
                >
                  {locale === "ar" ? "تجاهل التحذيرات والمتابعة" : "Ignore Warnings & Continue"}
                </button>
              )}
              <button
                onClick={onResolve}
                className="flex items-center gap-2 px-5 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 text-black text-xs font-mono font-bold hover:from-emerald-400 hover:to-teal-400 transition-all cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.2)]"
              >
                <Shield className="h-3.5 w-3.5" />
                {locale === "ar" ? "حل التعارضات" : "Resolve Conflicts"}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
