import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  TestTube2, CheckCircle, AlertTriangle, ChevronDown, ChevronUp,
  Copy, Check, BarChart2, Target, Layers, Zap, RefreshCw,
  Code2, Clock, Shield, Database
} from "lucide-react";

interface TestCategory {
  id: string;
  nameEn: string;
  nameAr: string;
  icon: React.ReactNode;
  color: string;
  coverageTarget: number;
  mandatoryBy: string;
  descriptionEn: string;
  descriptionAr: string;
  templateCode: string;
  requiredForLaw: boolean;
}

interface CoverageMetric {
  id: string;
  label: string;
  target: number;
  current: number | "UNKNOWN";
  color: string;
}

interface Props {
  blueprint: any;
  constitution: any;
  locale: "ar" | "en";
  onClose: () => void;
}

const TEST_CATEGORIES: TestCategory[] = [
  {
    id: "unit",
    nameEn: "Unit Tests",
    nameAr: "اختبارات الوحدة",
    icon: <Code2 className="h-3.5 w-3.5" />,
    color: "#10b981",
    coverageTarget: 90,
    mandatoryBy: "QUAL-001",
    requiredForLaw: true,
    descriptionEn: "Test individual functions and components in isolation. Mock all dependencies.",
    descriptionAr: "اختبار الدوال والمكونات الفردية بشكل معزول. إنشاء stubs لجميع التبعيات.",
    templateCode: `// CAEOS v4.0 Quality Law — Unit Test Template
import { describe, it, expect, vi } from 'vitest';
import { createUser } from '../src/services/userService';
import { db } from '../src/db';

vi.mock('../src/db');

describe('UserService', () => {
  describe('createUser', () => {
    it('should hash password before saving', async () => {
      const mockDb = vi.mocked(db);
      mockDb.users.create.mockResolvedValue({
        id: 'uuid-1',
        email: 'test@test.com',
        role: 'user'
      });
      
      const result = await createUser('test@test.com', 'plaintext123');
      
      expect(result.id).toBeDefined();
      expect(mockDb.users.create).toHaveBeenCalledWith(
        expect.objectContaining({
          email: 'test@test.com',
          password_hash: expect.not.stringContaining('plaintext123')
        })
      );
    });

    it('should throw on duplicate email', async () => {
      vi.mocked(db).users.create.mockRejectedValue(
        new Error('duplicate key value violates unique constraint')
      );
      
      await expect(
        createUser('existing@test.com', 'password123')
      ).rejects.toThrow();
    });
  });
});`
  },
  {
    id: "integration",
    nameEn: "Integration Tests",
    nameAr: "اختبارات التكامل",
    icon: <Layers className="h-3.5 w-3.5" />,
    color: "#06b6d4",
    coverageTarget: 85,
    mandatoryBy: "QUAL-001",
    requiredForLaw: true,
    descriptionEn: "Test interactions between components/layers. Use real databases in test containers.",
    descriptionAr: "اختبار التفاعلات بين المكونات والطبقات. استخدم قواعد بيانات حقيقية في حاويات الاختبار.",
    templateCode: `// CAEOS v4.0 Quality Law — Integration Test Template
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../src/server';
import { db } from '../src/db';

beforeAll(async () => {
  await db.migrate.latest();
  await db.seed.run();
});

afterAll(async () => {
  await db.migrate.rollback();
  await db.destroy();
});

describe('POST /api/users', () => {
  it('should create user and return 201', async () => {
    const res = await request(app)
      .post('/api/users')
      .send({ email: 'new@test.com', password: 'Secure123!', role: 'user' });
    
    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.email).toBe('new@test.com');
    expect(res.body.password_hash).toBeUndefined(); // never expose hashes
  });

  it('should return 422 on invalid email', async () => {
    const res = await request(app)
      .post('/api/users')
      .send({ email: 'not-an-email', password: 'pass' });
    
    expect(res.status).toBe(422);
    expect(res.body.error).toBeDefined();
  });
});`
  },
  {
    id: "e2e",
    nameEn: "End-to-End Tests",
    nameAr: "اختبارات شاملة E2E",
    icon: <Zap className="h-3.5 w-3.5" />,
    color: "#8b5cf6",
    coverageTarget: 70,
    mandatoryBy: "QUAL-002",
    requiredForLaw: true,
    descriptionEn: "Test complete user flows in a real browser. Use Playwright for cross-browser testing.",
    descriptionAr: "اختبار تدفقات المستخدم الكاملة في متصفح حقيقي. استخدم Playwright للاختبار عبر المتصفحات.",
    templateCode: `// CAEOS v4.0 Quality Law — E2E Test Template (Playwright)
import { test, expect } from '@playwright/test';

test.describe('User Authentication Flow', () => {
  test('user can register, login, and access dashboard', async ({ page }) => {
    // Registration
    await page.goto('/register');
    await page.fill('[data-testid="email"]', 'e2e@test.com');
    await page.fill('[data-testid="password"]', 'Secure123!');
    await page.click('[data-testid="register-btn"]');
    await expect(page).toHaveURL('/verify-email');
    
    // Login
    await page.goto('/login');
    await page.fill('[data-testid="email"]', 'e2e@test.com');
    await page.fill('[data-testid="password"]', 'Secure123!');
    await page.click('[data-testid="login-btn"]');
    await expect(page).toHaveURL('/dashboard');
    
    // Dashboard accessible
    await expect(page.locator('[data-testid="dashboard-heading"]')).toBeVisible();
  });

  test('unauthenticated user redirected from protected routes', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveURL('/login');
  });
});`
  },
  {
    id: "contract",
    nameEn: "Contract Tests",
    nameAr: "اختبارات العقد",
    icon: <Shield className="h-3.5 w-3.5" />,
    color: "#f59e0b",
    coverageTarget: 80,
    mandatoryBy: "QUAL-003",
    requiredForLaw: false,
    descriptionEn: "Verify API contracts between services. Use Pact for consumer-driven contract testing.",
    descriptionAr: "التحقق من عقود API بين الخدمات. استخدم Pact لاختبار العقد المدفوع بالمستهلك.",
    templateCode: `// CAEOS v4.0 Quality Law — Contract Test Template (Pact)
import { Pact } from '@pact-foundation/pact';
import { getUserById } from '../src/services/userService';

const provider = new Pact({
  consumer: 'Frontend',
  provider: 'UserService',
  port: 8080,
  log: './logs/pact.log',
  dir: './pacts',
});

describe('UserService Contract', () => {
  beforeAll(() => provider.setup());
  afterAll(() => provider.finalize());

  describe('GET /api/users/:id', () => {
    beforeEach(() =>
      provider.addInteraction({
        state: 'user uuid-1 exists',
        uponReceiving: 'a request for user by ID',
        withRequest: { method: 'GET', path: '/api/users/uuid-1' },
        willRespondWith: {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
          body: { id: 'uuid-1', email: expect.stringContaining('@'), role: 'user' },
        },
      })
    );

    it('returns user matching contract', async () => {
      const user = await getUserById('uuid-1');
      expect(user.id).toBe('uuid-1');
    });
  });
});`
  },
  {
    id: "load",
    nameEn: "Load & Performance Tests",
    nameAr: "اختبارات الحمل والأداء",
    icon: <BarChart2 className="h-3.5 w-3.5" />,
    color: "#f97316",
    coverageTarget: 100,
    mandatoryBy: "QUAL-004",
    requiredForLaw: false,
    descriptionEn: "Verify system behaviour under expected and peak load. Use k6 for load testing.",
    descriptionAr: "التحقق من سلوك النظام تحت الحمل المتوقع والذروي. استخدم k6 لاختبار الحمل.",
    templateCode: `// CAEOS v4.0 Quality Law — Load Test Template (k6)
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const errorRate = new Rate('errors');

export const options = {
  stages: [
    { duration: '1m', target: 50 },   // ramp up
    { duration: '3m', target: 100 },  // steady state
    { duration: '1m', target: 200 },  // stress test
    { duration: '1m', target: 0 },    // ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],  // 95% of requests < 500ms
    http_req_failed: ['rate<0.01'],    // < 1% error rate
    errors: ['rate<0.01'],
  },
};

export default function () {
  const res = http.get(\`\${__ENV.BASE_URL}/api/health\`);
  
  const success = check(res, {
    'status is 200': (r) => r.status === 200,
    'response time < 500ms': (r) => r.timings.duration < 500,
    'body is valid': (r) => JSON.parse(r.body).status === 'healthy',
  });
  
  errorRate.add(!success);
  sleep(1);
}`
  },
  {
    id: "mutation",
    nameEn: "Mutation Tests",
    nameAr: "اختبارات الطفرة",
    icon: <RefreshCw className="h-3.5 w-3.5" />,
    color: "#ec4899",
    coverageTarget: 75,
    mandatoryBy: "QUAL-005",
    requiredForLaw: false,
    descriptionEn: "Verify test suite quality by mutating source code. Use Stryker for mutation testing.",
    descriptionAr: "التحقق من جودة مجموعة الاختبار بتحويل الكود المصدري. استخدم Stryker.",
    templateCode: `// CAEOS v4.0 Quality Law — Mutation Test Config (Stryker)
// stryker.config.js
export default {
  packageManager: 'npm',
  reporters: ['html', 'clear-text', 'progress'],
  testRunner: 'vitest',
  coverageAnalysis: 'perTest',
  thresholds: {
    high: 80,
    low: 60,
    break: 50
  },
  mutator: {
    excludedMutations: ['StringLiteral', 'ObjectLiteral']
  },
  ignorePatterns: ['node_modules', 'dist', '*.test.ts'],
};

// Run with: npx stryker run
// Mutation score < 50% = Test suite has gaps
// Mutation score > 80% = Healthy test suite`
  },
  {
    id: "architecture",
    nameEn: "Architecture Tests",
    nameAr: "اختبارات المعمارية",
    icon: <Database className="h-3.5 w-3.5" />,
    color: "#14b8a6",
    coverageTarget: 100,
    mandatoryBy: "ARCH-001",
    requiredForLaw: true,
    descriptionEn: "Enforce constitutional architecture rules in code — detect layer violations automatically.",
    descriptionAr: "تطبيق قواعد المعمارية الدستورية في الكود — رصد انتهاكات الطبقات تلقائياً.",
    templateCode: `// CAEOS v4.0 Architecture Law — Architecture Test
// Uses ts-arch (ArchUnit for TypeScript)
import { filesOfProject } from 'ts-arch';

describe('Architecture Law Enforcement', () => {
  const files = filesOfProject();

  it('controllers must not import from infrastructure layer', async () => {
    await files()
      .inPath('src/controllers/**')
      .should()
      .notDependOnFiles()
      .inPath('src/infrastructure/**')
      .check();
  });

  it('domain entities must not import from services', async () => {
    await files()
      .inPath('src/domain/**')
      .should()
      .notDependOnFiles()
      .inPath('src/services/**')
      .check();
  });

  it('presentation layer must not access database directly', async () => {
    await files()
      .inPath('src/components/**')
      .should()
      .notDependOnFiles()
      .inPath('src/db/**')
      .check();
  });
});`
  },
  {
    id: "chaos",
    nameEn: "Chaos / Resilience Tests",
    nameAr: "اختبارات الفوضى / المرونة",
    icon: <AlertTriangle className="h-3.5 w-3.5" />,
    color: "#ef4444",
    coverageTarget: 100,
    mandatoryBy: "QUAL-006",
    requiredForLaw: false,
    descriptionEn: "Verify system resilience under failure conditions — database failures, network timeouts.",
    descriptionAr: "التحقق من مرونة النظام في ظروف الفشل — فشل قاعدة البيانات، انتهاء مهلة الشبكة.",
    templateCode: `// CAEOS v4.0 Quality Law — Chaos/Resilience Test
import { describe, it, expect, vi } from 'vitest';
import { userService } from '../src/services/userService';
import { db } from '../src/db';

describe('System Resilience', () => {
  it('should return cached result when DB is down', async () => {
    vi.spyOn(db, 'query').mockRejectedValueOnce(
      new Error('connection refused')
    );
    
    // Service should fallback to cache
    const result = await userService.getUser('uuid-1');
    expect(result).toBeDefined(); // cache hit
  });

  it('should return 503 with Retry-After on DB outage', async () => {
    vi.spyOn(db, 'query').mockRejectedValue(
      new Error('connection refused')
    );
    
    const res = await request(app).get('/api/users/uuid-1');
    expect(res.status).toBe(503);
    expect(res.headers['retry-after']).toBeDefined();
  });

  it('should handle network timeout gracefully', async () => {
    vi.spyOn(global, 'fetch').mockImplementation(() =>
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('timeout')), 100)
      )
    );
    
    await expect(userService.fetchExternalData()).rejects.toThrow();
  });
});`
  },
];

export const QualityLawPanel: React.FC<Props> = ({ blueprint, constitution, locale, onClose }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [filterRequired, setFilterRequired] = useState(false);

  const files = blueprint?.files || [];

  const coverageMetrics: CoverageMetric[] = useMemo(() => {
    const testFiles = files.filter((f: any) =>
      f.path?.includes("test") || f.path?.includes("spec") || f.path?.endsWith(".test.ts") || f.path?.endsWith(".spec.ts")
    );
    const totalFiles = files.length;
    const ratio = totalFiles > 0 ? (testFiles.length / totalFiles) * 150 : 0;

    return [
      { id: "lines", label: "Lines", target: 85, current: totalFiles > 0 ? Math.min(100, Math.round(ratio)) : "UNKNOWN", color: "#10b981" },
      { id: "branches", label: "Branches", target: 85, current: totalFiles > 0 ? Math.min(100, Math.round(ratio * 0.9)) : "UNKNOWN", color: "#06b6d4" },
      { id: "functions", label: "Functions", target: 85, current: totalFiles > 0 ? Math.min(100, Math.round(ratio * 1.05)) : "UNKNOWN", color: "#8b5cf6" },
      { id: "statements", label: "Statements", target: 85, current: totalFiles > 0 ? Math.min(100, Math.round(ratio * 0.95)) : "UNKNOWN", color: "#f59e0b" },
    ];
  }, [files]);

  const filtered = filterRequired ? TEST_CATEGORIES.filter(c => c.requiredForLaw) : TEST_CATEGORIES;
  const mandatoryCount = TEST_CATEGORIES.filter(c => c.requiredForLaw).length;
  const allPassing = coverageMetrics.every(m => m.current !== "UNKNOWN" && (m.current as number) >= m.target);

  const copyCode = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto" style={{ background: "rgba(2,4,10,0.95)", backdropFilter: "blur(12px)" }}>
      <div className="w-full max-w-5xl m-4 bg-[#07101f] border border-emerald-900/40 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-emerald-950/40 bg-[#04080f]">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <TestTube2 className="h-4 w-4 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase text-emerald-400 tracking-widest">CAEOS v4.0 — Quality Law Engine</span>
                <span className="text-[9px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 px-1.5 py-0.5 rounded font-mono">≥85% COVERAGE TARGET</span>
              </div>
              <h2 className="text-sm font-bold text-white">{locale === "ar" ? "قانون الجودة — هدف تغطية ≥85% + 8 أنواع اختبار" : "Quality Law — ≥85% Coverage Target + 8 Test Types"}</h2>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition-colors">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Coverage gauge */}
          <div className="bg-[#050810] border border-emerald-900/20 rounded-xl p-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-[9px] font-mono uppercase text-gray-500 tracking-widest">{locale === "ar" ? "مقاييس التغطية (مُقدَّرة من البلوبرنت)" : "Coverage Metrics (estimated from blueprint)"}</div>
                <div className="text-[10px] text-gray-600 mt-0.5">{locale === "ar" ? "الهدف: 85% كحد أدنى — قانون CAEOS v4.0" : "Target: ≥85% minimum — CAEOS v4.0 Quality Law"}</div>
              </div>
              <div className={`flex items-center gap-1.5 text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border ${allPassing ? "border-emerald-500/30 text-emerald-400 bg-emerald-500/8" : "border-amber-500/30 text-amber-400 bg-amber-500/8"}`}>
                {allPassing ? <CheckCircle className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
                {allPassing ? (locale === "ar" ? "يتجاوز الحد" : "ABOVE THRESHOLD") : (locale === "ar" ? "دون الحد" : "BELOW THRESHOLD")}
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {coverageMetrics.map(m => {
                const val = m.current;
                const isPassing = val !== "UNKNOWN" && (val as number) >= m.target;
                return (
                  <div key={m.id} className="space-y-2">
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span className="text-gray-400">{m.label}</span>
                      <span className={isPassing ? "text-emerald-400" : "text-amber-400"} style={{ color: val === "UNKNOWN" ? "#6b7280" : undefined }}>
                        {val === "UNKNOWN" ? "—" : `${val}%`}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                      {val !== "UNKNOWN" && (
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, val as number)}%` }}
                          transition={{ duration: 0.8, delay: 0.1 }}
                          className="h-full rounded-full"
                          style={{ background: isPassing ? m.color : "#f59e0b" }}
                        />
                      )}
                    </div>
                    <div className="text-[8px] font-mono text-gray-700">Target: ≥{m.target}%</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-[#050810] border border-emerald-900/20 rounded-xl p-3 text-center">
              <div className="text-2xl font-black font-mono text-white">{TEST_CATEGORIES.length}</div>
              <div className="text-[8px] font-mono uppercase text-gray-600 mt-1">{locale === "ar" ? "أنواع اختبار" : "TEST TYPES"}</div>
            </div>
            <div className="bg-[#050810] border border-emerald-900/20 rounded-xl p-3 text-center">
              <div className="text-2xl font-black font-mono text-emerald-400">{mandatoryCount}</div>
              <div className="text-[8px] font-mono uppercase text-gray-600 mt-1">{locale === "ar" ? "إلزامي بالقانون" : "LAW-MANDATORY"}</div>
            </div>
            <div className="bg-[#050810] border border-emerald-900/20 rounded-xl p-3 text-center">
              <div className="text-2xl font-black font-mono text-amber-400">85%</div>
              <div className="text-[8px] font-mono uppercase text-gray-600 mt-1">{locale === "ar" ? "حد التغطية" : "COVERAGE FLOOR"}</div>
            </div>
          </div>

          {/* Filter */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setFilterRequired(false)}
              className={`text-[9px] px-3 py-1 rounded font-mono uppercase transition-all cursor-pointer border ${!filterRequired ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400" : "border-gray-800 text-gray-500 hover:text-gray-300"}`}
            >
              {locale === "ar" ? "الكل" : "All Tests"}
            </button>
            <button
              onClick={() => setFilterRequired(true)}
              className={`text-[9px] px-3 py-1 rounded font-mono uppercase transition-all cursor-pointer border ${filterRequired ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400" : "border-gray-800 text-gray-500 hover:text-gray-300"}`}
            >
              {locale === "ar" ? "الإلزامي فقط" : "Mandatory Only"}
            </button>
          </div>

          {/* Test categories */}
          <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
            {filtered.map(cat => {
              const isExpanded = expandedId === cat.id;
              return (
                <motion.div key={cat.id} layout className="border border-emerald-900/20 rounded-xl overflow-hidden bg-[#050810]">
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : cat.id)}
                    className="w-full flex items-center gap-3 p-3.5 text-left cursor-pointer hover:bg-white/2 transition-colors"
                  >
                    <div className="h-7 w-7 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: cat.color + "15", border: `1px solid ${cat.color}30`, color: cat.color }}>
                      {cat.icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[11px] font-bold text-white">{locale === "ar" ? cat.nameAr : cat.nameEn}</span>
                        {cat.requiredForLaw && (
                          <span className="text-[8px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded">LAW REQUIRED</span>
                        )}
                        <span className="text-[8px] font-mono text-gray-600 bg-black/40 border border-gray-800 px-1.5 py-0.5 rounded">{cat.mandatoryBy}</span>
                      </div>
                      <div className="text-[9px] text-gray-500 mt-0.5">Target: ≥{cat.coverageTarget}%</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded-full flex items-center justify-center text-[9px] font-black font-mono" style={{ background: cat.color + "15", color: cat.color }}>
                        {cat.coverageTarget}
                      </div>
                      {isExpanded ? <ChevronUp className="h-3.5 w-3.5 text-gray-500" /> : <ChevronDown className="h-3.5 w-3.5 text-gray-500" />}
                    </div>
                  </button>
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}
                        className="border-t border-white/5 px-4 pb-4 pt-3 space-y-3">
                        <p className="text-[11px] text-gray-400 leading-relaxed">{locale === "ar" ? cat.descriptionAr : cat.descriptionEn}</p>
                        <div className="relative rounded-lg border border-emerald-900/20 bg-black/50 overflow-hidden">
                          <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/5">
                            <span className="text-[9px] font-mono text-gray-600 uppercase">TEMPLATE CODE</span>
                            <button
                              onClick={() => copyCode(cat.id, cat.templateCode)}
                              className="flex items-center gap-1 text-[9px] font-mono text-gray-500 hover:text-emerald-400 transition-colors cursor-pointer"
                            >
                              {copied === cat.id ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                              {copied === cat.id ? "Copied!" : "Copy"}
                            </button>
                          </div>
                          <pre className="p-3 text-[9px] font-mono text-gray-300 overflow-x-auto leading-relaxed max-h-[300px]">{cat.templateCode}</pre>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>

          {/* Vitest config reminder */}
          <div className="p-3.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5">
            <div className="text-[9px] font-mono text-emerald-400 uppercase mb-1.5">VITEST COVERAGE ENFORCEMENT</div>
            <pre className="text-[9px] font-mono text-gray-400">{`// vitest.config.ts — Enforce 85% coverage thresholds
coverage: {
  thresholds: { lines: 85, functions: 85, branches: 85, statements: 85 }
}`}</pre>
          </div>
        </div>
      </div>
    </div>
  );
};
