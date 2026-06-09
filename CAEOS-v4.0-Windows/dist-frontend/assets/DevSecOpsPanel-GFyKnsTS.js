import{a7 as R,ab as l,a9 as e,u as g,aa as b,g as $,f as O,a as T,e as f,l as y,L as w,p as C,h as I,Q as M,N as G}from"./index-87RHZevW.js";import{C as u}from"./cloud-DTfcGlq9.js";import{P as U}from"./package-BVmPJuLU.js";/**
 * @license lucide-react v0.546.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const B=[["path",{d:"M22 7.7c0-.6-.4-1.2-.8-1.5l-6.3-3.9a1.72 1.72 0 0 0-1.7 0l-10.3 6c-.5.2-.9.8-.9 1.4v6.6c0 .5.4 1.2.8 1.5l6.3 3.9a1.72 1.72 0 0 0 1.7 0l10.3-6c.5-.3.9-1 .9-1.5Z",key:"1t2lqe"}],["path",{d:"M10 21.9V14L2.1 9.1",key:"o7czzq"}],["path",{d:"m10 14 11.9-6.9",key:"zm5e20"}],["path",{d:"M14 19.8v-8.1",key:"159ecu"}],["path",{d:"M18 17.5V9.4",key:"11uown"}]],V=R("container",B),E=[{id:"source",nameEn:"Source Control & Branching",nameAr:"التحكم في المصدر والتفرع",icon:e.jsx(g,{className:"h-3.5 w-3.5"}),color:"#06b6d4",lawRef:"DEVOPS-001",steps:[{nameEn:"Feature branch from develop",nameAr:"فرع المميزات من develop"},{nameEn:"Conventional commits enforced",nameAr:"Conventional commits مُطبَّق"},{nameEn:"PR review required (≥1 approver)",nameAr:"مراجعة PR مطلوبة (مُعتمد ≥1)"},{nameEn:"Branch protection on main/develop",nameAr:"حماية الفروع على main/develop"}]},{id:"lint",nameEn:"Lint & Static Analysis",nameAr:"Lint والتحليل الساكن",icon:e.jsx(C,{className:"h-3.5 w-3.5"}),color:"#f59e0b",lawRef:"QUAL-001",steps:[{nameEn:"ESLint + TypeScript strict mode",nameAr:"ESLint + TypeScript وضع صارم",command:"npm run lint && npm run typecheck"},{nameEn:"Prettier formatting check",nameAr:"فحص تنسيق Prettier",command:"npm run format:check"},{nameEn:"CodeQL SAST scan",nameAr:"فحص SAST بـ CodeQL"},{nameEn:"Secrets scanning (Gitleaks)",nameAr:"فحص الأسرار (Gitleaks)",command:"gitleaks detect --source ."}]},{id:"test",nameEn:"Automated Testing (≥85%)",nameAr:"الاختبار التلقائي (≥85%)",icon:e.jsx(I,{className:"h-3.5 w-3.5"}),color:"#10b981",lawRef:"QUAL-002",steps:[{nameEn:"Unit tests",nameAr:"اختبارات الوحدة",command:"npm run test:unit"},{nameEn:"Integration tests",nameAr:"اختبارات التكامل",command:"npm run test:integration"},{nameEn:"Coverage threshold enforcement (85%)",nameAr:"إجبار حد التغطية (85%)"},{nameEn:"Contract tests",nameAr:"اختبارات العقد"}]},{id:"security",nameEn:"Security Gates",nameAr:"بوابات الأمان",icon:e.jsx(M,{className:"h-3.5 w-3.5"}),color:"#ef4444",lawRef:"SEC-001",steps:[{nameEn:"npm audit --audit-level=high",nameAr:"فحص ثغرات NPM",command:"npm audit --audit-level=high"},{nameEn:"Container image scanning (Trivy)",nameAr:"فحص صورة الحاوية (Trivy)",command:"trivy image app:latest"},{nameEn:"DAST scan against staging",nameAr:"فحص DAST على Staging"},{nameEn:"SBOM generation",nameAr:"توليد SBOM",command:"npm run sbom:generate"}]},{id:"build",nameEn:"Build & Package",nameAr:"البناء والتعبئة",icon:e.jsx(U,{className:"h-3.5 w-3.5"}),color:"#8b5cf6",lawRef:"DEVOPS-002",steps:[{nameEn:"Multi-stage Docker build",nameAr:"بناء Docker متعدد المراحل",command:"docker build -t app:${{ github.sha }} ."},{nameEn:"Push to container registry",nameAr:"رفع إلى سجل الحاويات"},{nameEn:"Image signing (cosign)",nameAr:"توقيع الصورة (cosign)",command:"cosign sign app:${{ github.sha }}"},{nameEn:"Cache layers for speed",nameAr:"تخزين الطبقات مؤقتاً للسرعة"}]},{id:"deploy-staging",nameEn:"Deploy to Staging",nameAr:"النشر على Staging",icon:e.jsx(G,{className:"h-3.5 w-3.5"}),color:"#f97316",lawRef:"DEVOPS-003",steps:[{nameEn:"Kubernetes rolling deployment",nameAr:"نشر متدحرج على Kubernetes"},{nameEn:"Smoke tests post-deploy",nameAr:"اختبارات دخان بعد النشر"},{nameEn:"E2E tests on staging",nameAr:"اختبارات E2E على Staging"},{nameEn:"Performance baseline check",nameAr:"فحص خط الأساس للأداء"}]},{id:"deploy-prod",nameEn:"Deploy to Production",nameAr:"النشر على الإنتاج",icon:e.jsx(u,{className:"h-3.5 w-3.5"}),color:"#22c55e",lawRef:"DEVOPS-004",steps:[{nameEn:"Manual approval gate required",nameAr:"بوابة موافقة يدوية مطلوبة"},{nameEn:"Blue/green deployment",nameAr:"نشر أزرق/أخضر"},{nameEn:"Automated rollback on error rate > 1%",nameAr:"استرجاع تلقائي عند معدل خطأ > 1%"},{nameEn:"Post-deploy health checks",nameAr:"فحوصات صحة ما بعد النشر"}]},{id:"observe",nameEn:"Monitoring & Observability",nameAr:"المراقبة والمرصودية",icon:e.jsx(C,{className:"h-3.5 w-3.5"}),color:"#a855f7",lawRef:"GOV-001",steps:[{nameEn:"Prometheus metrics collection",nameAr:"جمع مقاييس Prometheus"},{nameEn:"Grafana dashboards",nameAr:"لوحات Grafana"},{nameEn:"Distributed tracing (Jaeger)",nameAr:"تتبع موزع (Jaeger)"},{nameEn:"Alert rules + PagerDuty integration",nameAr:"قواعد التنبيه + تكامل PagerDuty"}]}],S=[{id:"dockerfile",nameEn:"Dockerfile (Multi-stage)",nameAr:"Dockerfile (متعدد المراحل)",lang:"dockerfile",color:"#06b6d4",icon:e.jsx(V,{className:"h-3.5 w-3.5"}),description:"Production-ready multi-stage Docker build with non-root user",generateContent:(a,n)=>`# CAEOS v4.0 DevSecOps Law
# Multi-stage build — minimal attack surface
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder --chown=appuser:appgroup /app/dist ./dist
COPY --chown=appuser:appgroup package.json .

USER appuser
ENV NODE_ENV=production
EXPOSE ${n}
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \\
  CMD wget -qO- http://localhost:${n}/health || exit 1
CMD ["node", "dist/server.js"]
`},{id:"docker-compose",nameEn:"Docker Compose (Dev)",nameAr:"Docker Compose (تطوير)",lang:"yaml",color:"#3b82f6",icon:e.jsx(w,{className:"h-3.5 w-3.5"}),description:"Full local development stack with database and monitoring",generateContent:(a,n)=>`# CAEOS v4.0 DevSecOps Law — Development Stack
version: '3.9'
services:
  app:
    build: { context: ., target: runner }
    ports: ["${n}:${n}"]
    environment:
      NODE_ENV: development
      DATABASE_URL: postgresql://postgres:postgres@db:5432/${a.toLowerCase().replace(/\s+/g,"_")}
      REDIS_URL: redis://redis:6379
    volumes:
      - .:/app
      - /app/node_modules
    depends_on:
      db: { condition: service_healthy }
      redis: { condition: service_healthy }
    networks: [app-network]

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: ${a.toLowerCase().replace(/\s+/g,"_")}
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    volumes:
      - db-data:/var/lib/postgresql/data
      - ./db/schema.sql:/docker-entrypoint-initdb.d/schema.sql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
    networks: [app-network]

  redis:
    image: redis:7-alpine
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
    networks: [app-network]

  prometheus:
    image: prom/prometheus:latest
    volumes: ["./monitoring/prometheus.yml:/etc/prometheus/prometheus.yml"]
    ports: ["9090:9090"]
    networks: [app-network]

  grafana:
    image: grafana/grafana:latest
    ports: ["3000:3000"]
    environment:
      GF_SECURITY_ADMIN_PASSWORD: admin
    networks: [app-network]

volumes:
  db-data:
networks:
  app-network:
    driver: bridge
`},{id:"github-ci",nameEn:"GitHub Actions CI",nameAr:"GitHub Actions CI",lang:"yaml",color:"#6366f1",icon:e.jsx(g,{className:"h-3.5 w-3.5"}),description:"Complete CI pipeline with lint, test, security, and build",generateContent:(a,n)=>`# CAEOS v4.0 DevSecOps Law — CI Pipeline
name: CI

on:
  push:
    branches: [main, develop, 'feature/**']
  pull_request:
    branches: [main, develop]

concurrency:
  group: ci-\${{ github.ref }}
  cancel-in-progress: true

jobs:
  lint:
    name: Lint & Typecheck
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm' }
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm run format:check

  test:
    name: Test (≥85% coverage)
    runs-on: ubuntu-latest
    needs: lint
    services:
      postgres:
        image: postgres:16-alpine
        env: { POSTGRES_PASSWORD: postgres, POSTGRES_DB: test_db }
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm' }
      - run: npm ci
      - run: npm run test:coverage
        env:
          DATABASE_URL: postgresql://postgres:postgres@localhost:5432/test_db
      - name: Enforce 85% coverage
        run: |
          LINES=$(cat coverage/coverage-summary.json | jq '.total.lines.pct')
          [ "$(echo "$LINES >= 85" | bc)" -eq 1 ] || (echo "Coverage $LINES% < 85%" && exit 1)

  security:
    name: Security Gates
    runs-on: ubuntu-latest
    needs: lint
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'npm' }
      - run: npm ci
      - run: npm audit --audit-level=high
      - name: Gitleaks secret scan
        uses: gitleaks/gitleaks-action@v2
      - name: CodeQL analysis
        uses: github/codeql-action/analyze@v3
        with: { languages: javascript }

  build:
    name: Build & Push Image
    runs-on: ubuntu-latest
    needs: [test, security]
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
      - name: Build Docker image
        run: docker build -t ${a.toLowerCase().replace(/\s+/g,"-")}:\${{ github.sha }} .
      - name: Trivy container scan
        uses: aquasecurity/trivy-action@master
        with:
          image-ref: ${a.toLowerCase().replace(/\s+/g,"-")}:\${{ github.sha }}
          severity: CRITICAL,HIGH
          exit-code: '1'
`},{id:"github-deploy",nameEn:"GitHub Actions Deploy",nameAr:"GitHub Actions Deploy",lang:"yaml",color:"#22c55e",icon:e.jsx(u,{className:"h-3.5 w-3.5"}),description:"Production deployment with manual approval gate",generateContent:(a,n)=>`# CAEOS v4.0 DevSecOps Law — Deploy Pipeline
name: Deploy

on:
  workflow_run:
    workflows: [CI]
    branches: [main]
    types: [completed]

jobs:
  deploy-staging:
    name: Deploy Staging
    runs-on: ubuntu-latest
    if: \${{ github.event.workflow_run.conclusion == 'success' }}
    environment: staging
    steps:
      - uses: actions/checkout@v4
      - name: Deploy to staging
        run: |
          kubectl set image deployment/${a.toLowerCase().replace(/\s+/g,"-")} \\
            app=\${{ env.IMAGE_REGISTRY }}/${a.toLowerCase().replace(/\s+/g,"-")}:\${{ github.sha }} \\
            -n staging
      - name: Wait for rollout
        run: kubectl rollout status deployment/${a.toLowerCase().replace(/\s+/g,"-")} -n staging --timeout=5m
      - name: Smoke tests
        run: npm run test:smoke -- --env staging

  deploy-production:
    name: Deploy Production (Manual Approval)
    runs-on: ubuntu-latest
    needs: deploy-staging
    environment:
      name: production
      url: https://app.${a.toLowerCase().replace(/\s+/g,"-")}.com
    steps:
      - uses: actions/checkout@v4
      - name: Blue/green deployment
        run: |
          kubectl set image deployment/${a.toLowerCase().replace(/\s+/g,"-")} \\
            app=\${{ env.IMAGE_REGISTRY }}/${a.toLowerCase().replace(/\s+/g,"-")}:\${{ github.sha }} \\
            -n production
      - name: Wait for rollout
        run: kubectl rollout status deployment/${a.toLowerCase().replace(/\s+/g,"-")} -n production --timeout=10m
      - name: Post-deploy health check
        run: |
          for i in 1 2 3 4 5; do
            STATUS=$(curl -s -o /dev/null -w "%{http_code}" https://app.${a.toLowerCase().replace(/\s+/g,"-")}.com/health)
            [ "$STATUS" = "200" ] && echo "Health check passed" && exit 0
            sleep 10
          done
          echo "Health checks failed — triggering rollback"
          kubectl rollout undo deployment/${a.toLowerCase().replace(/\s+/g,"-")} -n production
          exit 1
`},{id:"terraform",nameEn:"Terraform (AWS)",nameAr:"Terraform (AWS)",lang:"hcl",color:"#f97316",icon:e.jsx(u,{className:"h-3.5 w-3.5"}),description:"Complete AWS infrastructure with VPC, ECS, RDS, and ALB",generateContent:(a,n)=>`# CAEOS v4.0 DevSecOps Law — Infrastructure as Code
terraform {
  required_version = ">= 1.5.0"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 5.0" }
  }
  backend "s3" {
    bucket  = "${a.toLowerCase().replace(/\s+/g,"-")}-tf-state"
    key     = "infra/terraform.tfstate"
    region  = "us-east-1"
    encrypt = true
    dynamodb_table = "${a.toLowerCase().replace(/\s+/g,"-")}-tf-locks"
  }
}

provider "aws" { region = var.aws_region }

# VPC
module "vpc" {
  source  = "terraform-aws-modules/vpc/aws"
  version = "~> 5.0"
  name = "${a.toLowerCase().replace(/\s+/g,"-")}-vpc"
  cidr = "10.0.0.0/16"
  azs              = ["us-east-1a", "us-east-1b", "us-east-1c"]
  private_subnets  = ["10.0.1.0/24", "10.0.2.0/24", "10.0.3.0/24"]
  public_subnets   = ["10.0.101.0/24", "10.0.102.0/24", "10.0.103.0/24"]
  enable_nat_gateway = true
  single_nat_gateway = false
  tags = { Environment = var.environment, ManagedBy = "terraform", Constitution = "CAEOS-v4.0" }
}

# ECS Cluster
resource "aws_ecs_cluster" "main" {
  name = "${a.toLowerCase().replace(/\s+/g,"-")}-cluster"
  setting { name = "containerInsights", value = "enabled" }
}

# RDS PostgreSQL
resource "aws_db_instance" "main" {
  identifier           = "${a.toLowerCase().replace(/\s+/g,"-")}-db"
  engine               = "postgres"
  engine_version       = "16"
  instance_class       = "db.t3.micro"
  allocated_storage    = 20
  max_allocated_storage = 100
  db_name              = "${a.toLowerCase().replace(/\s+/g,"_")}"
  username             = "dbadmin"
  manage_master_user_password = true
  skip_final_snapshot  = false
  deletion_protection  = var.environment == "production"
  storage_encrypted    = true
  multi_az             = var.environment == "production"
  backup_retention_period = 7
  tags = { Environment = var.environment }
}
`},{id:"k8s-manifests",nameEn:"Kubernetes Manifests",nameAr:"Kubernetes Manifests",lang:"yaml",color:"#3b82f6",icon:e.jsx(w,{className:"h-3.5 w-3.5"}),description:"Complete K8s setup with HPA, PDB, NetworkPolicy",generateContent:(a,n)=>`# CAEOS v4.0 DevSecOps Law — Kubernetes Manifests
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${a.toLowerCase().replace(/\s+/g,"-")}
  namespace: production
  labels:
    app: ${a.toLowerCase().replace(/\s+/g,"-")}
    caeos-version: "4.0"
spec:
  replicas: 3
  revisionHistoryLimit: 5
  selector:
    matchLabels:
      app: ${a.toLowerCase().replace(/\s+/g,"-")}
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  template:
    metadata:
      labels:
        app: ${a.toLowerCase().replace(/\s+/g,"-")}
      annotations:
        prometheus.io/scrape: "true"
        prometheus.io/path: "/metrics"
        prometheus.io/port: "${n}"
    spec:
      securityContext:
        runAsNonRoot: true
        runAsUser: 1000
        fsGroup: 2000
      containers:
        - name: app
          image: REGISTRY/${a.toLowerCase().replace(/\s+/g,"-")}:VERSION
          ports: [{containerPort: ${n}, name: http}]
          env:
            - name: NODE_ENV
              value: production
            - name: JWT_SECRET
              valueFrom:
                secretKeyRef: {name: app-secrets, key: jwt-secret}
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef: {name: app-secrets, key: database-url}
          resources:
            requests: {cpu: "250m", memory: "256Mi"}
            limits: {cpu: "500m", memory: "512Mi"}
          livenessProbe:
            httpGet: {path: /health, port: ${n}}
            initialDelaySeconds: 15
            periodSeconds: 20
          readinessProbe:
            httpGet: {path: /health, port: ${n}}
            initialDelaySeconds: 5
            periodSeconds: 10
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities: {drop: [ALL]}
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: ${a.toLowerCase().replace(/\s+/g,"-")}-hpa
  namespace: production
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: ${a.toLowerCase().replace(/\s+/g,"-")}
  minReplicas: 3
  maxReplicas: 20
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: {type: Utilization, averageUtilization: 70}
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: ${a.toLowerCase().replace(/\s+/g,"-")}-pdb
  namespace: production
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: ${a.toLowerCase().replace(/\s+/g,"-")}
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: ${a.toLowerCase().replace(/\s+/g,"-")}-netpol
  namespace: production
spec:
  podSelector:
    matchLabels:
      app: ${a.toLowerCase().replace(/\s+/g,"-")}
  policyTypes: [Ingress, Egress]
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              name: ingress-nginx
      ports: [{protocol: TCP, port: ${n}}]
  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              name: database
      ports: [{protocol: TCP, port: 5432}]
`}],W=({constitution:a,blueprint:n,locale:s,onClose:k})=>{const[p,A]=l.useState("pipeline"),[j,N]=l.useState(null),[o,L]=l.useState(null),[m,h]=l.useState(null),D=(n==null?void 0:n.projectName)||"my-project",_=(n==null?void 0:n.port)||3001,x=(t,c)=>{navigator.clipboard.writeText(c),h(t),setTimeout(()=>h(null),2e3)},i=S.find(t=>t.id===o),v=i?i.generateContent(D,_):"";return e.jsx("div",{className:"fixed inset-0 z-50 flex items-start justify-center overflow-y-auto",style:{background:"rgba(2,4,10,0.95)",backdropFilter:"blur(12px)"},children:e.jsxs("div",{className:"w-full max-w-5xl m-4 bg-[#07101f] border border-orange-900/40 rounded-2xl shadow-2xl overflow-hidden",children:[e.jsxs("div",{className:"flex items-center justify-between px-6 py-4 border-b border-orange-950/40 bg-[#04080f]",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"h-8 w-8 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center",children:e.jsx(g,{className:"h-4 w-4 text-orange-400"})}),e.jsxs("div",{children:[e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("span",{className:"text-[10px] font-mono uppercase text-orange-400 tracking-widest",children:"CAEOS v4.0 — DevSecOps Law Engine"}),e.jsx("span",{className:"text-[9px] bg-orange-500/15 text-orange-400 border border-orange-500/25 px-1.5 py-0.5 rounded font-mono",children:"8-STAGE PIPELINE"})]}),e.jsx("h2",{className:"text-sm font-bold text-white",children:s==="ar"?"قانون DevSecOps — Docker + CI/CD + Terraform + K8s":"DevSecOps Law — Docker + CI/CD + Terraform + Kubernetes"})]})]}),e.jsx("button",{onClick:k,className:"text-gray-500 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition-colors",children:e.jsx("svg",{className:"h-5 w-5",fill:"none",viewBox:"0 0 24 24",stroke:"currentColor",children:e.jsx("path",{strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:2,d:"M6 18L18 6M6 6l12 12"})})})]}),e.jsx("div",{className:"flex border-b border-orange-950/30 bg-[#04080f]",children:[{id:"pipeline",label:s==="ar"?"خط أنابيب CI/CD":"CI/CD Pipeline"},{id:"artifacts",label:s==="ar"?"القوالب والأدوات":"Artifacts & Templates"}].map(t=>e.jsx("button",{onClick:()=>A(t.id),className:`px-5 py-3 text-xs font-mono font-bold transition-all cursor-pointer border-b-2 ${p===t.id?"border-orange-500 text-orange-400":"border-transparent text-gray-500 hover:text-gray-300"}`,children:t.label},t.id))}),e.jsxs("div",{className:"p-6 max-h-[75vh] overflow-y-auto",children:[p==="pipeline"&&e.jsxs("div",{className:"space-y-3",children:[e.jsx("p",{className:"text-[10px] font-mono text-gray-500 mb-4",children:s==="ar"?"خط أنابيب DevSecOps من 8 مراحل — من الكود إلى الإنتاج بأمان كامل":"8-stage DevSecOps pipeline — from code commit to production with full security enforcement"}),E.map((t,c)=>{const d=j===t.id;return e.jsxs("div",{className:"relative",children:[c<E.length-1&&e.jsx("div",{className:"absolute left-[18px] top-[44px] bottom-[-12px] w-px bg-gradient-to-b from-orange-500/30 to-transparent z-0"}),e.jsxs(b.div,{layout:!0,className:"relative z-10 border border-orange-900/20 rounded-xl overflow-hidden bg-[#050810]",children:[e.jsxs("button",{onClick:()=>N(d?null:t.id),className:"w-full flex items-center gap-3 p-3.5 text-left cursor-pointer hover:bg-white/2 transition-colors",children:[e.jsx("div",{className:"h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 text-[10px] font-black font-mono",style:{background:t.color+"15",border:`1.5px solid ${t.color}40`,color:t.color},children:c+1}),e.jsx("div",{className:"flex-1 text-left",children:e.jsxs("div",{className:"flex items-center gap-2",children:[e.jsx("span",{style:{color:t.color},children:t.icon}),e.jsx("span",{className:"text-[11px] font-bold text-white",children:s==="ar"?t.nameAr:t.nameEn}),e.jsx("span",{className:"text-[8px] font-mono text-gray-600 bg-black/40 px-1.5 py-0.5 rounded border border-gray-800",children:t.lawRef})]})}),d?e.jsx($,{className:"h-3.5 w-3.5 text-gray-500"}):e.jsx(O,{className:"h-3.5 w-3.5 text-gray-500"})]}),e.jsx(T,{children:d&&e.jsx(b.div,{initial:{height:0,opacity:0},animate:{height:"auto",opacity:1},exit:{height:0,opacity:0},transition:{duration:.2},className:"border-t border-white/5 px-4 pb-4 pt-3 space-y-2",children:t.steps.map((r,P)=>e.jsxs("div",{className:"flex items-start gap-3 py-1.5 px-3 rounded-lg bg-black/30",children:[e.jsx("div",{className:"h-1.5 w-1.5 rounded-full mt-1.5 flex-shrink-0",style:{background:t.color}}),e.jsxs("div",{className:"flex-1",children:[e.jsx("span",{className:"text-[11px] text-gray-300",children:s==="ar"?r.nameAr:r.nameEn}),r.command&&e.jsxs("div",{className:"flex items-center gap-2 mt-1",children:[e.jsx("code",{className:"text-[9px] font-mono text-emerald-400 bg-black/40 px-2 py-0.5 rounded",children:r.command}),e.jsx("button",{onClick:()=>x(r.command,r.command),className:"text-gray-600 hover:text-emerald-400 transition-colors cursor-pointer",children:m===r.command?e.jsx(f,{className:"h-2.5 w-2.5 text-emerald-400"}):e.jsx(y,{className:"h-2.5 w-2.5"})})]})]})]},P))})})]})]},t.id)})]}),p==="artifacts"&&e.jsxs("div",{className:"grid grid-cols-1 lg:grid-cols-5 gap-4 h-full",children:[e.jsx("div",{className:"lg:col-span-2 space-y-2",children:S.map(t=>e.jsxs("button",{onClick:()=>L(t.id),className:`w-full p-3 rounded-xl border text-left transition-all cursor-pointer ${o===t.id?"border-orange-500/40 bg-orange-500/8":"border-orange-900/20 bg-[#050810] hover:border-orange-800/30"}`,children:[e.jsxs("div",{className:"flex items-center gap-2 mb-1",children:[e.jsx("span",{style:{color:t.color},children:t.icon}),e.jsx("span",{className:"text-[11px] font-bold text-white",children:s==="ar"?t.nameAr:t.nameEn})]}),e.jsx("p",{className:"text-[9px] text-gray-500",children:t.description})]},t.id))}),e.jsx("div",{className:"lg:col-span-3 bg-[#050810] border border-orange-900/20 rounded-xl overflow-hidden flex flex-col",children:o?e.jsxs(e.Fragment,{children:[e.jsxs("div",{className:"flex items-center justify-between px-4 py-2.5 border-b border-white/5",children:[e.jsx("span",{className:"text-[10px] font-mono text-gray-500 uppercase",children:i==null?void 0:i.lang}),e.jsxs("button",{onClick:()=>x(o,v),className:"flex items-center gap-1.5 text-[9px] font-mono text-gray-500 hover:text-emerald-400 transition-colors cursor-pointer",children:[m===o?e.jsx(f,{className:"h-3 w-3 text-emerald-400"}):e.jsx(y,{className:"h-3 w-3"}),m===o?"Copied!":"Copy"]})]}),e.jsx("pre",{className:"p-4 text-[9px] font-mono text-gray-300 overflow-auto flex-1 leading-relaxed",children:v})]}):e.jsx("div",{className:"flex-1 flex items-center justify-center",children:e.jsx("p",{className:"text-[10px] text-gray-600 font-mono",children:s==="ar"?"اختر قالباً لمعاينة الكود":"Select a template to preview code"})})})]})]})]})})};export{W as DevSecOpsPanel};
