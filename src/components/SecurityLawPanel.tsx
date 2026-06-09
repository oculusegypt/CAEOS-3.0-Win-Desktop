import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield, AlertTriangle, CheckCircle, XCircle, ChevronDown,
  ChevronUp, Copy, Check, Lock, Key, Eye, Database, Globe,
  Zap, FileSearch, GitBranch, Cpu
} from "lucide-react";

interface SecurityCheck {
  id: string;
  nameEn: string;
  nameAr: string;
  category: "owasp" | "auth" | "network" | "code" | "supply-chain";
  severity: "critical" | "high" | "medium" | "low";
  descriptionEn: string;
  descriptionAr: string;
  remediationEn: string;
  remediationAr: string;
  codeSnippet?: string;
  owaspRef?: string;
  passed: boolean | "unknown";
}

interface Props {
  constitution: any;
  blueprint: any;
  locale: "ar" | "en";
  onClose: () => void;
}

function evaluateSecurityChecks(blueprint: any, constitution: any): SecurityCheck[] {
  const files = blueprint?.files || [];
  const snippets = files.map((f: any) => ({ path: f.path, s: (f.snippet || "").toLowerCase() }));

  const hasPattern = (pattern: RegExp) => snippets.some(({ s }: any) => pattern.test(s));
  const getFiles = (pattern: RegExp) => snippets.filter(({ s }: any) => pattern.test(s)).map(({ path }: any) => path);

  const evalCheck = (pattern: RegExp): boolean | "unknown" => {
    if (files.length === 0) return "unknown";
    return hasPattern(pattern);
  };

  return [
    {
      id: "sec-001",
      nameEn: "SQL Injection Prevention",
      nameAr: "منع حقن SQL",
      category: "owasp",
      severity: "critical",
      owaspRef: "OWASP A03:2021",
      descriptionEn: "Raw SQL string concatenation with user input detected.",
      descriptionAr: "تم رصد تسلسل سلاسل SQL مع مدخلات المستخدم.",
      remediationEn: "Use parameterized queries or ORM. Never concatenate user input into SQL strings.",
      remediationAr: "استخدم الاستعلامات ذات المعاملات أو ORM. لا تدمج مدخلات المستخدم مع سلاسل SQL أبداً.",
      codeSnippet: `// ❌ DANGEROUS
const query = "SELECT * FROM users WHERE id = " + req.params.id;

// ✅ SAFE — Parameterized query
const query = "SELECT * FROM users WHERE id = $1";
const result = await db.query(query, [req.params.id]);`,
      passed: files.length === 0 ? "unknown" : !hasPattern(/select.+\+.+req|sql.+\+.+param|query.+\+.+user/),
    },
    {
      id: "sec-002",
      nameEn: "XSS Prevention (Output Sanitization)",
      nameAr: "منع XSS (تعقيم المخرجات)",
      category: "owasp",
      severity: "critical",
      owaspRef: "OWASP A03:2021",
      descriptionEn: "dangerouslySetInnerHTML or direct innerHTML assignment detected.",
      descriptionAr: "تم رصد dangerouslySetInnerHTML أو تعيين innerHTML مباشر.",
      remediationEn: "Use DOMPurify to sanitize all HTML. Avoid dangerouslySetInnerHTML with user data.",
      remediationAr: "استخدم DOMPurify لتعقيم كل HTML. تجنب dangerouslySetInnerHTML مع بيانات المستخدم.",
      codeSnippet: `// ❌ DANGEROUS
element.innerHTML = userInput;
<div dangerouslySetInnerHTML={{ __html: userContent }} />

// ✅ SAFE
import DOMPurify from 'dompurify';
<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(userContent) }} />`,
      passed: files.length === 0 ? "unknown" : !hasPattern(/innerhtml\s*=|dangerouslysetinnerhtml/),
    },
    {
      id: "sec-003",
      nameEn: "JWT Hardening",
      nameAr: "تقوية JWT",
      category: "auth",
      severity: "critical",
      descriptionEn: "JWT tokens must use strong secrets, short expiry, and never expose in logs.",
      descriptionAr: "يجب أن تستخدم رموز JWT أسراراً قوية وانتهاء صلاحية قصير وعدم الكشف في السجلات.",
      remediationEn: "Set JWT_SECRET ≥ 32 chars via env var. Use 1h expiry max. Use RS256 for distributed systems.",
      remediationAr: "عيّن JWT_SECRET بـ 32+ حرف عبر متغير بيئة. استخدم انتهاء صلاحية ساعة كحد أقصى.",
      codeSnippet: `// ❌ DANGEROUS
const token = jwt.sign(payload, 'secret', { expiresIn: '365d' });

// ✅ SAFE
const secret = process.env.JWT_SECRET;
if (!secret || secret.length < 32) throw new Error('JWT_SECRET too weak');
const token = jwt.sign(payload, secret, { expiresIn: '1h', algorithm: 'HS256' });`,
      passed: files.length === 0 ? "unknown" : !hasPattern(/jwt\.sign\(.+['"]secret['"]/),
    },
    {
      id: "sec-004",
      nameEn: "Secrets Not Hardcoded",
      nameAr: "عدم تشفير الأسرار في الكود",
      category: "code",
      severity: "critical",
      descriptionEn: "API keys, passwords, or secrets hardcoded in source files.",
      descriptionAr: "مفاتيح API أو كلمات مرور أو أسرار مُشفّرة في ملفات المصدر.",
      remediationEn: "Move all secrets to environment variables. Add .env to .gitignore. Use secret scanning.",
      remediationAr: "انقل جميع الأسرار إلى متغيرات البيئة. أضف .env إلى .gitignore.",
      codeSnippet: `// ❌ DANGEROUS
const API_KEY = "sk-prod-abc123xyz789";

// ✅ SAFE
const API_KEY = process.env.OPENAI_API_KEY;
if (!API_KEY) throw new Error('OPENAI_API_KEY not set');`,
      passed: files.length === 0 ? "unknown" : !hasPattern(/api_key\s*=\s*["'][a-z0-9\-_]{8,}/i),
    },
    {
      id: "sec-005",
      nameEn: "Rate Limiting",
      nameAr: "تحديد معدل الطلبات",
      category: "network",
      severity: "high",
      owaspRef: "OWASP A04:2021",
      descriptionEn: "No rate limiting detected — API is vulnerable to brute force attacks.",
      descriptionAr: "لم يُرصد تحديد للمعدل — الـ API عرضة لهجمات القوة الغاشمة.",
      remediationEn: "Add express-rate-limit: max 100 req/15min for public routes, 5 req/min for auth routes.",
      remediationAr: "أضف express-rate-limit: 100 طلب/15 دقيقة للمسارات العامة، 5/دقيقة لمسارات المصادقة.",
      codeSnippet: `import rateLimit from 'express-rate-limit';
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', limiter);`,
      passed: evalCheck(/rate.?limit|ratelimit|throttl/),
    },
    {
      id: "sec-006",
      nameEn: "RBAC Implementation",
      nameAr: "تطبيق التحكم بالوصول المعتمد على الأدوار",
      category: "auth",
      severity: "high",
      owaspRef: "OWASP A01:2021",
      descriptionEn: "Role-Based Access Control must be enforced on all protected routes.",
      descriptionAr: "يجب تطبيق RBAC على جميع المسارات المحمية.",
      remediationEn: "Define roles (admin/operator/user/readonly). Check permissions in middleware before handlers.",
      remediationAr: "حدد الأدوار (admin/operator/user/readonly). تحقق من الأذونات في middleware.",
      codeSnippet: `function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    next();
  };
}
router.delete('/users/:id', requireRole('admin'), deleteUser);`,
      passed: evalCheck(/rbac|role.*check|requirerole|hasrole|hasPermission/),
    },
    {
      id: "sec-007",
      nameEn: "Audit Logging",
      nameAr: "سجل التدقيق",
      category: "code",
      severity: "high",
      descriptionEn: "All security-relevant actions must be logged with user, action, timestamp, IP.",
      descriptionAr: "يجب تسجيل جميع الإجراءات الأمنية مع المستخدم والإجراء والوقت وعنوان IP.",
      remediationEn: "Log every auth attempt, privilege change, and data access with structured JSON logs.",
      remediationAr: "سجّل كل محاولة مصادقة وتغيير امتياز ووصول للبيانات بـ JSON منظّم.",
      codeSnippet: `await auditLog.create({
  userId: req.user.id,
  action: 'DELETE_USER',
  resourceId: targetUserId,
  ipAddress: req.ip,
  metadata: { reason: req.body.reason },
  timestamp: new Date()
});`,
      passed: evalCheck(/auditlog|audit_log|audit\.log|auditservice/),
    },
    {
      id: "sec-008",
      nameEn: "HTTPS / TLS Enforcement",
      nameAr: "إجبار استخدام HTTPS / TLS",
      category: "network",
      severity: "high",
      owaspRef: "OWASP A02:2021",
      descriptionEn: "Application must enforce HTTPS. HTTP requests must redirect to HTTPS.",
      descriptionAr: "يجب على التطبيق إجبار HTTPS. يجب إعادة توجيه طلبات HTTP إلى HTTPS.",
      remediationEn: "Use HSTS headers. Redirect all HTTP to HTTPS. Use TLS 1.2+ only.",
      remediationAr: "استخدم HSTS headers. أعد توجيه HTTP إلى HTTPS. استخدم TLS 1.2+ فقط.",
      codeSnippet: `app.use(helmet.hsts({ maxAge: 31536000, includeSubDomains: true }));
app.use((req, res, next) => {
  if (!req.secure && req.get('x-forwarded-proto') !== 'https') {
    return res.redirect(301, 'https://' + req.get('host') + req.url);
  }
  next();
});`,
      passed: evalCheck(/hsts|helmet|https|tls|ssl/),
    },
    {
      id: "sec-009",
      nameEn: "Input Validation",
      nameAr: "التحقق من المدخلات",
      category: "owasp",
      severity: "high",
      owaspRef: "OWASP A03:2021",
      descriptionEn: "All user inputs must be validated before processing.",
      descriptionAr: "يجب التحقق من جميع مدخلات المستخدم قبل المعالجة.",
      remediationEn: "Use Zod/Joi/Yup schemas to validate all request bodies, params, and query strings.",
      remediationAr: "استخدم مخططات Zod/Joi/Yup للتحقق من جميع أجسام الطلبات والمعاملات.",
      codeSnippet: `import { z } from 'zod';
const createUserSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(8).max(128),
  role: z.enum(['admin', 'operator', 'user', 'readonly']),
});
const data = createUserSchema.parse(req.body);`,
      passed: evalCheck(/zod|joi|yup|validate|schema\.parse/),
    },
    {
      id: "sec-010",
      nameEn: "Dependency Vulnerability Scanning",
      nameAr: "فحص ثغرات التبعيات",
      category: "supply-chain",
      severity: "medium",
      owaspRef: "OWASP A06:2021",
      descriptionEn: "Dependencies must be scanned for known vulnerabilities in CI/CD pipeline.",
      descriptionAr: "يجب فحص التبعيات للثغرات المعروفة في خط أنابيب CI/CD.",
      remediationEn: "Add 'npm audit --audit-level=high' to CI. Use Snyk or Dependabot for automated PRs.",
      remediationAr: "أضف 'npm audit --audit-level=high' إلى CI. استخدم Snyk أو Dependabot للـ PRs التلقائية.",
      codeSnippet: `# GitHub Actions CI step
- name: Security audit
  run: npm audit --audit-level=high

# package.json script
"scripts": {
  "audit:ci": "npm audit --audit-level=high --json | tee audit-report.json"
}`,
      passed: evalCheck(/npm audit|snyk|dependabot|trivy/),
    },
    {
      id: "sec-011",
      nameEn: "CSRF Protection",
      nameAr: "حماية CSRF",
      category: "owasp",
      severity: "medium",
      owaspRef: "OWASP A01:2021",
      descriptionEn: "CSRF tokens must protect state-changing endpoints.",
      descriptionAr: "يجب أن تحمي رموز CSRF نقاط النهاية المُغيِّرة للحالة.",
      remediationEn: "Use SameSite=Strict cookies. Implement CSRF token verification for mutations.",
      remediationAr: "استخدم SameSite=Strict للـ cookies. نفّذ التحقق من رمز CSRF للتحولات.",
      codeSnippet: `// Cookie configuration
res.cookie('token', jwt, {
  httpOnly: true,
  secure: true,
  sameSite: 'strict',
  maxAge: 3600000
});`,
      passed: evalCheck(/csrf|samesite|double.submit|xsrf/),
    },
    {
      id: "sec-012",
      nameEn: "Security Headers (Helmet.js)",
      nameAr: "رؤوس الأمان (Helmet.js)",
      category: "network",
      severity: "medium",
      owaspRef: "OWASP A05:2021",
      descriptionEn: "Security headers protect against common browser-level attacks.",
      descriptionAr: "رؤوس الأمان تحمي من الهجمات الشائعة على مستوى المتصفح.",
      remediationEn: "Use helmet() with Content-Security-Policy, X-Frame-Options, and X-Content-Type-Options.",
      remediationAr: "استخدم helmet() مع Content-Security-Policy و X-Frame-Options.",
      codeSnippet: `app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'nonce-{nonce}'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
    },
  },
  hsts: { maxAge: 31536000, includeSubDomains: true },
}));`,
      passed: evalCheck(/helmet/),
    },
    {
      id: "sec-013",
      nameEn: "Key Rotation Policy",
      nameAr: "سياسة تدوير المفاتيح",
      category: "auth",
      severity: "medium",
      descriptionEn: "Secrets and API keys must be rotated on schedule (≤90 days).",
      descriptionAr: "يجب تدوير الأسرار ومفاتيح API بجدول منتظم (≤90 يوماً).",
      remediationEn: "Document rotation schedule in .env.example. Automate with Vault or AWS Secrets Manager.",
      remediationAr: "وثّق جدول التدوير في .env.example. أتمت مع Vault أو AWS Secrets Manager.",
      codeSnippet: `# .env.example
# Key Rotation Policy: Every 90 days
# Last rotated: ${new Date().toISOString().split("T")[0]}
# Next rotation: ${new Date(Date.now() + 90 * 24 * 3600000).toISOString().split("T")[0]}
JWT_SECRET=<rotate-every-90-days>`,
      passed: evalCheck(/vault|aws.secrets|rotation|rotate/),
    },
  ];
}

const SEVERITY_COLORS = { critical: "#ef4444", high: "#f97316", medium: "#f59e0b", low: "#6b7280" };
const CAT_ICONS: Record<string, React.ReactNode> = {
  owasp: <Globe className="h-3.5 w-3.5" />,
  auth: <Key className="h-3.5 w-3.5" />,
  network: <Zap className="h-3.5 w-3.5" />,
  code: <FileSearch className="h-3.5 w-3.5" />,
  "supply-chain": <GitBranch className="h-3.5 w-3.5" />,
};

export const SecurityLawPanel: React.FC<Props> = ({ constitution, blueprint, locale, onClose }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [filterSev, setFilterSev] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const checks = React.useMemo(() => evaluateSecurityChecks(blueprint, constitution), [blueprint, constitution]);

  const filtered = checks.filter(c => {
    const sevMatch = filterSev === "all" || c.severity === filterSev;
    const statusMatch = filterStatus === "all" ||
      (filterStatus === "passed" && c.passed === true) ||
      (filterStatus === "failed" && c.passed === false) ||
      (filterStatus === "unknown" && c.passed === "unknown");
    return sevMatch && statusMatch;
  });

  const stats = {
    passed: checks.filter(c => c.passed === true).length,
    failed: checks.filter(c => c.passed === false).length,
    unknown: checks.filter(c => c.passed === "unknown").length,
    critical: checks.filter(c => c.severity === "critical" && c.passed === false).length,
  };

  const copyCode = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto" style={{ background: "rgba(2,4,10,0.95)", backdropFilter: "blur(12px)" }}>
      <div className="w-full max-w-5xl m-4 bg-[#07101f] border border-red-900/40 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-red-950/40 bg-[#04080f]">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center">
              <Shield className="h-4 w-4 text-red-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase text-red-400 tracking-widest">CAEOS v4.0 — Security Law Engine</span>
                <span className="text-[9px] bg-red-500/15 text-red-400 border border-red-500/25 px-1.5 py-0.5 rounded font-mono">OWASP TOP 10</span>
              </div>
              <h2 className="text-sm font-bold text-white">{locale === "ar" ? "قانون الأمان — OWASP + RBAC + JWT + تدقيق" : "Security Law — OWASP + RBAC + JWT + Audit Logging"}</h2>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition-colors">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "PASSED", val: stats.passed, color: "#10b981" },
              { label: "FAILED", val: stats.failed, color: "#ef4444" },
              { label: "UNKNOWN", val: stats.unknown, color: "#6b7280" },
              { label: "CRITICAL FAILS", val: stats.critical, color: "#dc2626" },
            ].map(s => (
              <div key={s.label} className="bg-[#050810] border border-red-900/20 rounded-xl p-3 text-center">
                <div className="text-2xl font-black font-mono" style={{ color: s.color }}>{s.val}</div>
                <div className="text-[8px] font-mono uppercase text-gray-600 mt-1">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-1 bg-black/40 rounded-lg p-1 border border-red-950/20">
              {["all", "critical", "high", "medium", "low"].map(sev => (
                <button key={sev} onClick={() => setFilterSev(sev)}
                  className={`text-[9px] px-2 py-0.5 rounded font-mono uppercase transition-all cursor-pointer ${filterSev === sev ? "bg-red-500/15 text-red-400 border border-red-500/20" : "text-gray-500 hover:text-gray-300"}`}>
                  {sev}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1 bg-black/40 rounded-lg p-1 border border-red-950/20">
              {["all", "passed", "failed", "unknown"].map(st => (
                <button key={st} onClick={() => setFilterStatus(st)}
                  className={`text-[9px] px-2 py-0.5 rounded font-mono uppercase transition-all cursor-pointer ${filterStatus === st ? "bg-red-500/15 text-red-400 border border-red-500/20" : "text-gray-500 hover:text-gray-300"}`}>
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Checks list */}
          <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
            {filtered.map(check => {
              const sevColor = SEVERITY_COLORS[check.severity];
              const isExpanded = expandedId === check.id;
              return (
                <motion.div key={check.id} layout className="border rounded-xl overflow-hidden cursor-pointer"
                  style={{ borderColor: check.passed === false ? sevColor + "40" : check.passed === true ? "#10b98130" : "#374151" }}
                  onClick={() => setExpandedId(isExpanded ? null : check.id)}
                >
                  <div className="flex items-center gap-3 p-3.5 bg-[#050810]">
                    <div style={{ color: sevColor }}>
                      {check.passed === true ? <CheckCircle className="h-4 w-4 text-emerald-400" /> : check.passed === false ? <XCircle className="h-4 w-4" style={{ color: sevColor }} /> : <AlertTriangle className="h-4 w-4 text-gray-500" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-bold text-white">{locale === "ar" ? check.nameAr : check.nameEn}</span>
                        <span className="text-[8px] font-mono px-1.5 py-0.5 rounded border uppercase" style={{ color: sevColor, borderColor: sevColor + "40", background: sevColor + "10" }}>{check.severity}</span>
                        {check.owaspRef && <span className="text-[8px] font-mono text-blue-400 bg-blue-500/10 border border-blue-500/20 px-1.5 py-0.5 rounded">{check.owaspRef}</span>}
                        <span className="text-[8px] font-mono text-gray-600 bg-black/40 border border-gray-800 px-1.5 py-0.5 rounded flex items-center gap-1">{CAT_ICONS[check.category]}{check.category}</span>
                      </div>
                      <p className="text-[10px] text-gray-500 mt-0.5 truncate">{locale === "ar" ? check.descriptionAr : check.descriptionEn}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-mono font-bold" style={{ color: check.passed === true ? "#10b981" : check.passed === false ? sevColor : "#6b7280" }}>
                        {check.passed === true ? "PASS" : check.passed === false ? "FAIL" : "UNKNOWN"}
                      </span>
                      {isExpanded ? <ChevronUp className="h-3.5 w-3.5 text-gray-500" /> : <ChevronDown className="h-3.5 w-3.5 text-gray-500" />}
                    </div>
                  </div>
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}
                        className="border-t px-4 pb-4 pt-3 space-y-3 bg-[#04080f]" style={{ borderColor: "#ffffff08" }}
                      >
                        <div className="p-3 rounded-lg border border-amber-500/20 bg-amber-500/5">
                          <div className="text-[9px] font-mono text-amber-400 uppercase mb-1">REMEDIATION</div>
                          <p className="text-[11px] text-gray-300 leading-relaxed">{locale === "ar" ? check.remediationAr : check.remediationEn}</p>
                        </div>
                        {check.codeSnippet && (
                          <div className="relative rounded-lg border border-emerald-900/20 bg-black/40 overflow-hidden">
                            <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/5">
                              <span className="text-[9px] font-mono text-gray-600 uppercase">CODE EXAMPLE</span>
                              <button onClick={() => copyCode(check.id, check.codeSnippet!)}
                                className="flex items-center gap-1 text-[9px] font-mono text-gray-500 hover:text-emerald-400 transition-colors cursor-pointer">
                                {copied === check.id ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                                {copied === check.id ? "Copied" : "Copy"}
                              </button>
                            </div>
                            <pre className="p-3 text-[10px] font-mono text-gray-300 overflow-x-auto leading-relaxed">{check.codeSnippet}</pre>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
