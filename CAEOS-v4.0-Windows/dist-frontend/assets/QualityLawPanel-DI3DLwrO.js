import{ab as i,a9 as e,h as C,Z as w,aa as p,g as L,f as O,a as S,e as U,l as R,k as B,L as P,a5 as q,Q as D,z as M,D as F}from"./index-87RHZevW.js";import{T as Q}from"./test-tube-diagonal-DKkCo1Ch.js";import{C as W}from"./chart-no-axes-column-hsCTZgdm.js";const n=[{id:"unit",nameEn:"Unit Tests",nameAr:"اختبارات الوحدة",icon:e.jsx(B,{className:"h-3.5 w-3.5"}),color:"#10b981",coverageTarget:90,mandatoryBy:"QUAL-001",requiredForLaw:!0,descriptionEn:"Test individual functions and components in isolation. Mock all dependencies.",descriptionAr:"اختبار الدوال والمكونات الفردية بشكل معزول. إنشاء stubs لجميع التبعيات.",templateCode:`// CAEOS v4.0 Quality Law — Unit Test Template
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
});`},{id:"integration",nameEn:"Integration Tests",nameAr:"اختبارات التكامل",icon:e.jsx(P,{className:"h-3.5 w-3.5"}),color:"#06b6d4",coverageTarget:85,mandatoryBy:"QUAL-001",requiredForLaw:!0,descriptionEn:"Test interactions between components/layers. Use real databases in test containers.",descriptionAr:"اختبار التفاعلات بين المكونات والطبقات. استخدم قواعد بيانات حقيقية في حاويات الاختبار.",templateCode:`// CAEOS v4.0 Quality Law — Integration Test Template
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
});`},{id:"e2e",nameEn:"End-to-End Tests",nameAr:"اختبارات شاملة E2E",icon:e.jsx(q,{className:"h-3.5 w-3.5"}),color:"#8b5cf6",coverageTarget:70,mandatoryBy:"QUAL-002",requiredForLaw:!0,descriptionEn:"Test complete user flows in a real browser. Use Playwright for cross-browser testing.",descriptionAr:"اختبار تدفقات المستخدم الكاملة في متصفح حقيقي. استخدم Playwright للاختبار عبر المتصفحات.",templateCode:`// CAEOS v4.0 Quality Law — E2E Test Template (Playwright)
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
});`},{id:"contract",nameEn:"Contract Tests",nameAr:"اختبارات العقد",icon:e.jsx(D,{className:"h-3.5 w-3.5"}),color:"#f59e0b",coverageTarget:80,mandatoryBy:"QUAL-003",requiredForLaw:!1,descriptionEn:"Verify API contracts between services. Use Pact for consumer-driven contract testing.",descriptionAr:"التحقق من عقود API بين الخدمات. استخدم Pact لاختبار العقد المدفوع بالمستهلك.",templateCode:`// CAEOS v4.0 Quality Law — Contract Test Template (Pact)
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
});`},{id:"load",nameEn:"Load & Performance Tests",nameAr:"اختبارات الحمل والأداء",icon:e.jsx(W,{className:"h-3.5 w-3.5"}),color:"#f97316",coverageTarget:100,mandatoryBy:"QUAL-004",requiredForLaw:!1,descriptionEn:"Verify system behaviour under expected and peak load. Use k6 for load testing.",descriptionAr:"التحقق من سلوك النظام تحت الحمل المتوقع والذروي. استخدم k6 لاختبار الحمل.",templateCode:`// CAEOS v4.0 Quality Law — Load Test Template (k6)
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
}`},{id:"mutation",nameEn:"Mutation Tests",nameAr:"اختبارات الطفرة",icon:e.jsx(M,{className:"h-3.5 w-3.5"}),color:"#ec4899",coverageTarget:75,mandatoryBy:"QUAL-005",requiredForLaw:!1,descriptionEn:"Verify test suite quality by mutating source code. Use Stryker for mutation testing.",descriptionAr:"التحقق من جودة مجموعة الاختبار بتحويل الكود المصدري. استخدم Stryker.",templateCode:`// CAEOS v4.0 Quality Law — Mutation Test Config (Stryker)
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
// Mutation score > 80% = Healthy test suite`},{id:"architecture",nameEn:"Architecture Tests",nameAr:"اختبارات المعمارية",icon:e.jsx(F,{className:"h-3.5 w-3.5"}),color:"#14b8a6",coverageTarget:100,mandatoryBy:"ARCH-001",requiredForLaw:!0,descriptionEn:"Enforce constitutional architecture rules in code — detect layer violations automatically.",descriptionAr:"تطبيق قواعد المعمارية الدستورية في الكود — رصد انتهاكات الطبقات تلقائياً.",templateCode:`// CAEOS v4.0 Architecture Law — Architecture Test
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
});`},{id:"chaos",nameEn:"Chaos / Resilience Tests",nameAr:"اختبارات الفوضى / المرونة",icon:e.jsx(w,{className:"h-3.5 w-3.5"}),color:"#ef4444",coverageTarget:100,mandatoryBy:"QUAL-006",requiredForLaw:!1,descriptionEn:"Verify system resilience under failure conditions — database failures, network timeouts.",descriptionAr:"التحقق من مرونة النظام في ظروف الفشل — فشل قاعدة البيانات، انتهاء مهلة الشبكة.",templateCode:`// CAEOS v4.0 Quality Law — Chaos/Resilience Test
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
});`}],K=({blueprint:c,constitution:V,locale:s,onClose:N})=>{const[j,E]=i.useState(null),[u,x]=i.useState(null),[d,h]=i.useState(!1),l=(c==null?void 0:c.files)||[],g=i.useMemo(()=>{const t=l.filter(o=>{var f,b,y,v;return((f=o.path)==null?void 0:f.includes("test"))||((b=o.path)==null?void 0:b.includes("spec"))||((y=o.path)==null?void 0:y.endsWith(".test.ts"))||((v=o.path)==null?void 0:v.endsWith(".spec.ts"))}),r=l.length,a=r>0?t.length/r*150:0;return[{id:"lines",label:"Lines",target:85,current:r>0?Math.min(100,Math.round(a)):"UNKNOWN",color:"#10b981"},{id:"branches",label:"Branches",target:85,current:r>0?Math.min(100,Math.round(a*.9)):"UNKNOWN",color:"#06b6d4"},{id:"functions",label:"Functions",target:85,current:r>0?Math.min(100,Math.round(a*1.05)):"UNKNOWN",color:"#8b5cf6"},{id:"statements",label:"Statements",target:85,current:r>0?Math.min(100,Math.round(a*.95)):"UNKNOWN",color:"#f59e0b"}]},[l]),T=d?n.filter(t=>t.requiredForLaw):n,A=n.filter(t=>t.requiredForLaw).length,m=g.every(t=>t.current!=="UNKNOWN"&&t.current>=t.target),k=(t,r)=>{navigator.clipboard.writeText(r),x(t),setTimeout(()=>x(null),2e3)};return e.jsx("div",{className:"fixed inset-0 z-50 flex items-start justify-center overflow-y-auto",style:{background:"rgba(2,4,10,0.95)",backdropFilter:"blur(12px)"},children:e.jsxs("div",{className:"w-full max-w-5xl m-4 bg-[#07101f] border border-emerald-900/40 rounded-2xl shadow-2xl overflow-hidden",children:[e.jsxs("div",{className:"flex items-center justify-between px-6 py-4 border-b border-emerald-950/40 bg-[#04080f]",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"h-8 w-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center",children:e.jsx(Q,{className:"h-4 w-4 text-emerald-400"})}),e.jsxs("div",{children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("span",{className:"text-[10px] font-mono uppercase text-emerald-400 tracking-widest",children:"CAEOS v4.0 — Quality Law Engine"}),e.jsx("span",{className:"text-[9px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 px-1.5 py-0.5 rounded font-mono",children:"≥85% COVERAGE TARGET"})]}),e.jsx("h2",{className:"text-sm font-bold text-white",children:s==="ar"?"قانون الجودة — هدف تغطية ≥85% + 8 أنواع اختبار":"Quality Law — ≥85% Coverage Target + 8 Test Types"})]})]}),e.jsx("button",{onClick:N,className:"text-gray-500 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition-colors",children:e.jsx("svg",{className:"h-5 w-5",fill:"none",viewBox:"0 0 24 24",stroke:"currentColor",children:e.jsx("path",{strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:2,d:"M6 18L18 6M6 6l12 12"})})})]}),e.jsxs("div",{className:"p-6 space-y-5",children:[e.jsxs("div",{className:"bg-[#050810] border border-emerald-900/20 rounded-xl p-4",children:[e.jsxs("div",{className:"flex items-center justify-between mb-4",children:[e.jsxs("div",{children:[e.jsx("div",{className:"text-[9px] font-mono uppercase text-gray-500 tracking-widest",children:s==="ar"?"مقاييس التغطية (مُقدَّرة من البلوبرنت)":"Coverage Metrics (estimated from blueprint)"}),e.jsx("div",{className:"text-[10px] text-gray-600 mt-0.5",children:s==="ar"?"الهدف: 85% كحد أدنى — قانون CAEOS v4.0":"Target: ≥85% minimum — CAEOS v4.0 Quality Law"})]}),e.jsxs("div",{className:`flex items-center gap-1.5 text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border ${m?"border-emerald-500/30 text-emerald-400 bg-emerald-500/8":"border-amber-500/30 text-amber-400 bg-amber-500/8"}`,children:[m?e.jsx(C,{className:"h-3.5 w-3.5"}):e.jsx(w,{className:"h-3.5 w-3.5"}),m?s==="ar"?"يتجاوز الحد":"ABOVE THRESHOLD":s==="ar"?"دون الحد":"BELOW THRESHOLD"]})]}),e.jsx("div",{className:"grid grid-cols-2 sm:grid-cols-4 gap-3",children:g.map(t=>{const r=t.current,a=r!=="UNKNOWN"&&r>=t.target;return e.jsxs("div",{className:"space-y-2",children:[e.jsxs("div",{className:"flex items-center justify-between text-[10px] font-mono",children:[e.jsx("span",{className:"text-gray-400",children:t.label}),e.jsx("span",{className:a?"text-emerald-400":"text-amber-400",style:{color:r==="UNKNOWN"?"#6b7280":void 0},children:r==="UNKNOWN"?"—":`${r}%`})]}),e.jsx("div",{className:"h-1.5 rounded-full bg-white/5 overflow-hidden",children:r!=="UNKNOWN"&&e.jsx(p.div,{initial:{width:0},animate:{width:`${Math.min(100,r)}%`},transition:{duration:.8,delay:.1},className:"h-full rounded-full",style:{background:a?t.color:"#f59e0b"}})}),e.jsxs("div",{className:"text-[8px] font-mono text-gray-700",children:["Target: ≥",t.target,"%"]})]},t.id)})})]}),e.jsxs("div",{className:"grid grid-cols-3 gap-3",children:[e.jsxs("div",{className:"bg-[#050810] border border-emerald-900/20 rounded-xl p-3 text-center",children:[e.jsx("div",{className:"text-2xl font-black font-mono text-white",children:n.length}),e.jsx("div",{className:"text-[8px] font-mono uppercase text-gray-600 mt-1",children:s==="ar"?"أنواع اختبار":"TEST TYPES"})]}),e.jsxs("div",{className:"bg-[#050810] border border-emerald-900/20 rounded-xl p-3 text-center",children:[e.jsx("div",{className:"text-2xl font-black font-mono text-emerald-400",children:A}),e.jsx("div",{className:"text-[8px] font-mono uppercase text-gray-600 mt-1",children:s==="ar"?"إلزامي بالقانون":"LAW-MANDATORY"})]}),e.jsxs("div",{className:"bg-[#050810] border border-emerald-900/20 rounded-xl p-3 text-center",children:[e.jsx("div",{className:"text-2xl font-black font-mono text-amber-400",children:"85%"}),e.jsx("div",{className:"text-[8px] font-mono uppercase text-gray-600 mt-1",children:s==="ar"?"حد التغطية":"COVERAGE FLOOR"})]})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("button",{onClick:()=>h(!1),className:`text-[9px] px-3 py-1 rounded font-mono uppercase transition-all cursor-pointer border ${d?"border-gray-800 text-gray-500 hover:text-gray-300":"bg-emerald-500/10 border-emerald-500/25 text-emerald-400"}`,children:s==="ar"?"الكل":"All Tests"}),e.jsx("button",{onClick:()=>h(!0),className:`text-[9px] px-3 py-1 rounded font-mono uppercase transition-all cursor-pointer border ${d?"bg-emerald-500/10 border-emerald-500/25 text-emerald-400":"border-gray-800 text-gray-500 hover:text-gray-300"}`,children:s==="ar"?"الإلزامي فقط":"Mandatory Only"})]}),e.jsx("div",{className:"space-y-2 max-h-[50vh] overflow-y-auto pr-1",children:T.map(t=>{const r=j===t.id;return e.jsxs(p.div,{layout:!0,className:"border border-emerald-900/20 rounded-xl overflow-hidden bg-[#050810]",children:[e.jsxs("button",{onClick:()=>E(r?null:t.id),className:"w-full flex items-center gap-3 p-3.5 text-left cursor-pointer hover:bg-white/2 transition-colors",children:[e.jsx("div",{className:"h-7 w-7 rounded-lg flex items-center justify-center flex-shrink-0",style:{background:t.color+"15",border:`1px solid ${t.color}30`,color:t.color},children:t.icon}),e.jsxs("div",{className:"flex-1",children:[e.jsxs("div",{className:"flex items-center gap-2 flex-wrap",children:[e.jsx("span",{className:"text-[11px] font-bold text-white",children:s==="ar"?t.nameAr:t.nameEn}),t.requiredForLaw&&e.jsx("span",{className:"text-[8px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded",children:"LAW REQUIRED"}),e.jsx("span",{className:"text-[8px] font-mono text-gray-600 bg-black/40 border border-gray-800 px-1.5 py-0.5 rounded",children:t.mandatoryBy})]}),e.jsxs("div",{className:"text-[9px] text-gray-500 mt-0.5",children:["Target: ≥",t.coverageTarget,"%"]})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("div",{className:"h-7 w-7 rounded-full flex items-center justify-center text-[9px] font-black font-mono",style:{background:t.color+"15",color:t.color},children:t.coverageTarget}),r?e.jsx(L,{className:"h-3.5 w-3.5 text-gray-500"}):e.jsx(O,{className:"h-3.5 w-3.5 text-gray-500"})]})]}),e.jsx(S,{children:r&&e.jsxs(p.div,{initial:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:{height:0,opacity:0},transition:{duration:.2},className:"border-t border-white/5 px-4 pb-4 pt-3 space-y-3",children:[e.jsx("p",{className:"text-[11px] text-gray-400 leading-relaxed",children:s==="ar"?t.descriptionAr:t.descriptionEn}),e.jsxs("div",{className:"relative rounded-lg border border-emerald-900/20 bg-black/50 overflow-hidden",children:[e.jsxs("div",{className:"flex items-center justify-between px-3 py-1.5 border-b border-white/5",children:[e.jsx("span",{className:"text-[9px] font-mono text-gray-600 uppercase",children:"TEMPLATE CODE"}),e.jsxs("button",{onClick:()=>k(t.id,t.templateCode),className:"flex items-center gap-1 text-[9px] font-mono text-gray-500 hover:text-emerald-400 transition-colors cursor-pointer",children:[u===t.id?e.jsx(U,{className:"h-3 w-3 text-emerald-400"}):e.jsx(R,{className:"h-3 w-3"}),u===t.id?"Copied!":"Copy"]})]}),e.jsx("pre",{className:"p-3 text-[9px] font-mono text-gray-300 overflow-x-auto leading-relaxed max-h-[300px]",children:t.templateCode})]})]})})]},t.id)})}),e.jsxs("div",{className:"p-3.5 rounded-xl border border-emerald-500/20 bg-emerald-500/5",children:[e.jsx("div",{className:"text-[9px] font-mono text-emerald-400 uppercase mb-1.5",children:"VITEST COVERAGE ENFORCEMENT"}),e.jsx("pre",{className:"text-[9px] font-mono text-gray-400",children:`// vitest.config.ts — Enforce 85% coverage thresholds
coverage: {
  thresholds: { lines: 85, functions: 85, branches: 85, statements: 85 }
}`})]})]})]})})};export{K as QualityLawPanel};
