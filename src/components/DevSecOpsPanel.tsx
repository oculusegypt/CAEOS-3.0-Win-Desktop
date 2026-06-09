import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  GitBranch, Server, Cloud, Container, Settings, CheckCircle,
  Copy, Check, ChevronDown, ChevronUp, Terminal, Package,
  Layers, RefreshCw, Shield, Database, Eye
} from "lucide-react";

interface PipelineStage {
  id: string;
  nameEn: string;
  nameAr: string;
  icon: React.ReactNode;
  color: string;
  steps: { nameEn: string; nameAr: string; command?: string }[];
  lawRef: string;
}

interface ArtifactTemplate {
  id: string;
  nameEn: string;
  nameAr: string;
  lang: string;
  color: string;
  icon: React.ReactNode;
  description: string;
  generateContent: (projectName: string, port: number) => string;
}

interface Props {
  constitution: any;
  blueprint: any;
  locale: "ar" | "en";
  onClose: () => void;
}

const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: "source",
    nameEn: "Source Control & Branching",
    nameAr: "التحكم في المصدر والتفرع",
    icon: <GitBranch className="h-3.5 w-3.5" />,
    color: "#06b6d4",
    lawRef: "DEVOPS-001",
    steps: [
      { nameEn: "Feature branch from develop", nameAr: "فرع المميزات من develop" },
      { nameEn: "Conventional commits enforced", nameAr: "Conventional commits مُطبَّق" },
      { nameEn: "PR review required (≥1 approver)", nameAr: "مراجعة PR مطلوبة (مُعتمد ≥1)" },
      { nameEn: "Branch protection on main/develop", nameAr: "حماية الفروع على main/develop" },
    ]
  },
  {
    id: "lint",
    nameEn: "Lint & Static Analysis",
    nameAr: "Lint والتحليل الساكن",
    icon: <Eye className="h-3.5 w-3.5" />,
    color: "#f59e0b",
    lawRef: "QUAL-001",
    steps: [
      { nameEn: "ESLint + TypeScript strict mode", nameAr: "ESLint + TypeScript وضع صارم", command: "npm run lint && npm run typecheck" },
      { nameEn: "Prettier formatting check", nameAr: "فحص تنسيق Prettier", command: "npm run format:check" },
      { nameEn: "CodeQL SAST scan", nameAr: "فحص SAST بـ CodeQL" },
      { nameEn: "Secrets scanning (Gitleaks)", nameAr: "فحص الأسرار (Gitleaks)", command: "gitleaks detect --source ." },
    ]
  },
  {
    id: "test",
    nameEn: "Automated Testing (≥85%)",
    nameAr: "الاختبار التلقائي (≥85%)",
    icon: <CheckCircle className="h-3.5 w-3.5" />,
    color: "#10b981",
    lawRef: "QUAL-002",
    steps: [
      { nameEn: "Unit tests", nameAr: "اختبارات الوحدة", command: "npm run test:unit" },
      { nameEn: "Integration tests", nameAr: "اختبارات التكامل", command: "npm run test:integration" },
      { nameEn: "Coverage threshold enforcement (85%)", nameAr: "إجبار حد التغطية (85%)" },
      { nameEn: "Contract tests", nameAr: "اختبارات العقد" },
    ]
  },
  {
    id: "security",
    nameEn: "Security Gates",
    nameAr: "بوابات الأمان",
    icon: <Shield className="h-3.5 w-3.5" />,
    color: "#ef4444",
    lawRef: "SEC-001",
    steps: [
      { nameEn: "npm audit --audit-level=high", nameAr: "فحص ثغرات NPM", command: "npm audit --audit-level=high" },
      { nameEn: "Container image scanning (Trivy)", nameAr: "فحص صورة الحاوية (Trivy)", command: "trivy image app:latest" },
      { nameEn: "DAST scan against staging", nameAr: "فحص DAST على Staging" },
      { nameEn: "SBOM generation", nameAr: "توليد SBOM", command: "npm run sbom:generate" },
    ]
  },
  {
    id: "build",
    nameEn: "Build & Package",
    nameAr: "البناء والتعبئة",
    icon: <Package className="h-3.5 w-3.5" />,
    color: "#8b5cf6",
    lawRef: "DEVOPS-002",
    steps: [
      { nameEn: "Multi-stage Docker build", nameAr: "بناء Docker متعدد المراحل", command: "docker build -t app:${{ github.sha }} ." },
      { nameEn: "Push to container registry", nameAr: "رفع إلى سجل الحاويات" },
      { nameEn: "Image signing (cosign)", nameAr: "توقيع الصورة (cosign)", command: "cosign sign app:${{ github.sha }}" },
      { nameEn: "Cache layers for speed", nameAr: "تخزين الطبقات مؤقتاً للسرعة" },
    ]
  },
  {
    id: "deploy-staging",
    nameEn: "Deploy to Staging",
    nameAr: "النشر على Staging",
    icon: <Server className="h-3.5 w-3.5" />,
    color: "#f97316",
    lawRef: "DEVOPS-003",
    steps: [
      { nameEn: "Kubernetes rolling deployment", nameAr: "نشر متدحرج على Kubernetes" },
      { nameEn: "Smoke tests post-deploy", nameAr: "اختبارات دخان بعد النشر" },
      { nameEn: "E2E tests on staging", nameAr: "اختبارات E2E على Staging" },
      { nameEn: "Performance baseline check", nameAr: "فحص خط الأساس للأداء" },
    ]
  },
  {
    id: "deploy-prod",
    nameEn: "Deploy to Production",
    nameAr: "النشر على الإنتاج",
    icon: <Cloud className="h-3.5 w-3.5" />,
    color: "#22c55e",
    lawRef: "DEVOPS-004",
    steps: [
      { nameEn: "Manual approval gate required", nameAr: "بوابة موافقة يدوية مطلوبة" },
      { nameEn: "Blue/green deployment", nameAr: "نشر أزرق/أخضر" },
      { nameEn: "Automated rollback on error rate > 1%", nameAr: "استرجاع تلقائي عند معدل خطأ > 1%" },
      { nameEn: "Post-deploy health checks", nameAr: "فحوصات صحة ما بعد النشر" },
    ]
  },
  {
    id: "observe",
    nameEn: "Monitoring & Observability",
    nameAr: "المراقبة والمرصودية",
    icon: <Eye className="h-3.5 w-3.5" />,
    color: "#a855f7",
    lawRef: "GOV-001",
    steps: [
      { nameEn: "Prometheus metrics collection", nameAr: "جمع مقاييس Prometheus" },
      { nameEn: "Grafana dashboards", nameAr: "لوحات Grafana" },
      { nameEn: "Distributed tracing (Jaeger)", nameAr: "تتبع موزع (Jaeger)" },
      { nameEn: "Alert rules + PagerDuty integration", nameAr: "قواعد التنبيه + تكامل PagerDuty" },
    ]
  },
];

const ARTIFACT_TEMPLATES: ArtifactTemplate[] = [
  {
    id: "dockerfile",
    nameEn: "Dockerfile (Multi-stage)",
    nameAr: "Dockerfile (متعدد المراحل)",
    lang: "dockerfile",
    color: "#06b6d4",
    icon: <Container className="h-3.5 w-3.5" />,
    description: "Production-ready multi-stage Docker build with non-root user",
    generateContent: (name, port) => `# CAEOS v4.0 DevSecOps Law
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
EXPOSE ${port}
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \\
  CMD wget -qO- http://localhost:${port}/health || exit 1
CMD ["node", "dist/server.js"]
`
  },
  {
    id: "docker-compose",
    nameEn: "Docker Compose (Dev)",
    nameAr: "Docker Compose (تطوير)",
    lang: "yaml",
    color: "#3b82f6",
    icon: <Layers className="h-3.5 w-3.5" />,
    description: "Full local development stack with database and monitoring",
    generateContent: (name, port) => `# CAEOS v4.0 DevSecOps Law — Development Stack
version: '3.9'
services:
  app:
    build: { context: ., target: runner }
    ports: ["${port}:${port}"]
    environment:
      NODE_ENV: development
      DATABASE_URL: postgresql://postgres:postgres@db:5432/${name.toLowerCase().replace(/\s+/g, "_")}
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
      POSTGRES_DB: ${name.toLowerCase().replace(/\s+/g, "_")}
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
`
  },
  {
    id: "github-ci",
    nameEn: "GitHub Actions CI",
    nameAr: "GitHub Actions CI",
    lang: "yaml",
    color: "#6366f1",
    icon: <GitBranch className="h-3.5 w-3.5" />,
    description: "Complete CI pipeline with lint, test, security, and build",
    generateContent: (name, port) => `# CAEOS v4.0 DevSecOps Law — CI Pipeline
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
          [ "\$(echo "$LINES >= 85" | bc)" -eq 1 ] || (echo "Coverage $LINES% < 85%" && exit 1)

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
        run: docker build -t ${name.toLowerCase().replace(/\s+/g, "-")}:\${{ github.sha }} .
      - name: Trivy container scan
        uses: aquasecurity/trivy-action@master
        with:
          image-ref: ${name.toLowerCase().replace(/\s+/g, "-")}:\${{ github.sha }}
          severity: CRITICAL,HIGH
          exit-code: '1'
`
  },
  {
    id: "github-deploy",
    nameEn: "GitHub Actions Deploy",
    nameAr: "GitHub Actions Deploy",
    lang: "yaml",
    color: "#22c55e",
    icon: <Cloud className="h-3.5 w-3.5" />,
    description: "Production deployment with manual approval gate",
    generateContent: (name, port) => `# CAEOS v4.0 DevSecOps Law — Deploy Pipeline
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
          kubectl set image deployment/${name.toLowerCase().replace(/\s+/g, "-")} \\
            app=\${{ env.IMAGE_REGISTRY }}/${name.toLowerCase().replace(/\s+/g, "-")}:\${{ github.sha }} \\
            -n staging
      - name: Wait for rollout
        run: kubectl rollout status deployment/${name.toLowerCase().replace(/\s+/g, "-")} -n staging --timeout=5m
      - name: Smoke tests
        run: npm run test:smoke -- --env staging

  deploy-production:
    name: Deploy Production (Manual Approval)
    runs-on: ubuntu-latest
    needs: deploy-staging
    environment:
      name: production
      url: https://app.${name.toLowerCase().replace(/\s+/g, "-")}.com
    steps:
      - uses: actions/checkout@v4
      - name: Blue/green deployment
        run: |
          kubectl set image deployment/${name.toLowerCase().replace(/\s+/g, "-")} \\
            app=\${{ env.IMAGE_REGISTRY }}/${name.toLowerCase().replace(/\s+/g, "-")}:\${{ github.sha }} \\
            -n production
      - name: Wait for rollout
        run: kubectl rollout status deployment/${name.toLowerCase().replace(/\s+/g, "-")} -n production --timeout=10m
      - name: Post-deploy health check
        run: |
          for i in 1 2 3 4 5; do
            STATUS=\$(curl -s -o /dev/null -w "%{http_code}" https://app.${name.toLowerCase().replace(/\s+/g, "-")}.com/health)
            [ "\$STATUS" = "200" ] && echo "Health check passed" && exit 0
            sleep 10
          done
          echo "Health checks failed — triggering rollback"
          kubectl rollout undo deployment/${name.toLowerCase().replace(/\s+/g, "-")} -n production
          exit 1
`
  },
  {
    id: "terraform",
    nameEn: "Terraform (AWS)",
    nameAr: "Terraform (AWS)",
    lang: "hcl",
    color: "#f97316",
    icon: <Cloud className="h-3.5 w-3.5" />,
    description: "Complete AWS infrastructure with VPC, ECS, RDS, and ALB",
    generateContent: (name, port) => `# CAEOS v4.0 DevSecOps Law — Infrastructure as Code
terraform {
  required_version = ">= 1.5.0"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 5.0" }
  }
  backend "s3" {
    bucket  = "${name.toLowerCase().replace(/\s+/g, "-")}-tf-state"
    key     = "infra/terraform.tfstate"
    region  = "us-east-1"
    encrypt = true
    dynamodb_table = "${name.toLowerCase().replace(/\s+/g, "-")}-tf-locks"
  }
}

provider "aws" { region = var.aws_region }

# VPC
module "vpc" {
  source  = "terraform-aws-modules/vpc/aws"
  version = "~> 5.0"
  name = "${name.toLowerCase().replace(/\s+/g, "-")}-vpc"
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
  name = "${name.toLowerCase().replace(/\s+/g, "-")}-cluster"
  setting { name = "containerInsights", value = "enabled" }
}

# RDS PostgreSQL
resource "aws_db_instance" "main" {
  identifier           = "${name.toLowerCase().replace(/\s+/g, "-")}-db"
  engine               = "postgres"
  engine_version       = "16"
  instance_class       = "db.t3.micro"
  allocated_storage    = 20
  max_allocated_storage = 100
  db_name              = "${name.toLowerCase().replace(/\s+/g, "_")}"
  username             = "dbadmin"
  manage_master_user_password = true
  skip_final_snapshot  = false
  deletion_protection  = var.environment == "production"
  storage_encrypted    = true
  multi_az             = var.environment == "production"
  backup_retention_period = 7
  tags = { Environment = var.environment }
}
`
  },
  {
    id: "k8s-manifests",
    nameEn: "Kubernetes Manifests",
    nameAr: "Kubernetes Manifests",
    lang: "yaml",
    color: "#3b82f6",
    icon: <Layers className="h-3.5 w-3.5" />,
    description: "Complete K8s setup with HPA, PDB, NetworkPolicy",
    generateContent: (name, port) => `# CAEOS v4.0 DevSecOps Law — Kubernetes Manifests
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${name.toLowerCase().replace(/\s+/g, "-")}
  namespace: production
  labels:
    app: ${name.toLowerCase().replace(/\s+/g, "-")}
    caeos-version: "4.0"
spec:
  replicas: 3
  revisionHistoryLimit: 5
  selector:
    matchLabels:
      app: ${name.toLowerCase().replace(/\s+/g, "-")}
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
  template:
    metadata:
      labels:
        app: ${name.toLowerCase().replace(/\s+/g, "-")}
      annotations:
        prometheus.io/scrape: "true"
        prometheus.io/path: "/metrics"
        prometheus.io/port: "${port}"
    spec:
      securityContext:
        runAsNonRoot: true
        runAsUser: 1000
        fsGroup: 2000
      containers:
        - name: app
          image: REGISTRY/${name.toLowerCase().replace(/\s+/g, "-")}:VERSION
          ports: [{containerPort: ${port}, name: http}]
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
            httpGet: {path: /health, port: ${port}}
            initialDelaySeconds: 15
            periodSeconds: 20
          readinessProbe:
            httpGet: {path: /health, port: ${port}}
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
  name: ${name.toLowerCase().replace(/\s+/g, "-")}-hpa
  namespace: production
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: ${name.toLowerCase().replace(/\s+/g, "-")}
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
  name: ${name.toLowerCase().replace(/\s+/g, "-")}-pdb
  namespace: production
spec:
  minAvailable: 2
  selector:
    matchLabels:
      app: ${name.toLowerCase().replace(/\s+/g, "-")}
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: ${name.toLowerCase().replace(/\s+/g, "-")}-netpol
  namespace: production
spec:
  podSelector:
    matchLabels:
      app: ${name.toLowerCase().replace(/\s+/g, "-")}
  policyTypes: [Ingress, Egress]
  ingress:
    - from:
        - namespaceSelector:
            matchLabels:
              name: ingress-nginx
      ports: [{protocol: TCP, port: ${port}}]
  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              name: database
      ports: [{protocol: TCP, port: 5432}]
`
  },
];

export const DevSecOpsPanel: React.FC<Props> = ({ constitution, blueprint, locale, onClose }) => {
  const [activeTab, setActiveTab] = useState<"pipeline" | "artifacts">("pipeline");
  const [expandedStage, setExpandedStage] = useState<string | null>(null);
  const [selectedArtifact, setSelectedArtifact] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const projectName = blueprint?.projectName || "my-project";
  const port = blueprint?.port || 3001;

  const copyContent = (id: string, content: string) => {
    navigator.clipboard.writeText(content);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const activeArtifact = ARTIFACT_TEMPLATES.find(a => a.id === selectedArtifact);
  const artifactContent = activeArtifact ? activeArtifact.generateContent(projectName, port) : "";

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto" style={{ background: "rgba(2,4,10,0.95)", backdropFilter: "blur(12px)" }}>
      <div className="w-full max-w-5xl m-4 bg-[#07101f] border border-orange-900/40 rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-orange-950/40 bg-[#04080f]">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
              <GitBranch className="h-4 w-4 text-orange-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase text-orange-400 tracking-widest">CAEOS v4.0 — DevSecOps Law Engine</span>
                <span className="text-[9px] bg-orange-500/15 text-orange-400 border border-orange-500/25 px-1.5 py-0.5 rounded font-mono">8-STAGE PIPELINE</span>
              </div>
              <h2 className="text-sm font-bold text-white">{locale === "ar" ? "قانون DevSecOps — Docker + CI/CD + Terraform + K8s" : "DevSecOps Law — Docker + CI/CD + Terraform + Kubernetes"}</h2>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition-colors">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-orange-950/30 bg-[#04080f]">
          {[
            { id: "pipeline", label: locale === "ar" ? "خط أنابيب CI/CD" : "CI/CD Pipeline" },
            { id: "artifacts", label: locale === "ar" ? "القوالب والأدوات" : "Artifacts & Templates" },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-5 py-3 text-xs font-mono font-bold transition-all cursor-pointer border-b-2 ${activeTab === tab.id ? "border-orange-500 text-orange-400" : "border-transparent text-gray-500 hover:text-gray-300"}`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6 max-h-[75vh] overflow-y-auto">
          {/* Pipeline tab */}
          {activeTab === "pipeline" && (
            <div className="space-y-3">
              <p className="text-[10px] font-mono text-gray-500 mb-4">
                {locale === "ar" ? "خط أنابيب DevSecOps من 8 مراحل — من الكود إلى الإنتاج بأمان كامل" : "8-stage DevSecOps pipeline — from code commit to production with full security enforcement"}
              </p>
              {PIPELINE_STAGES.map((stage, idx) => {
                const isExpanded = expandedStage === stage.id;
                return (
                  <div key={stage.id} className="relative">
                    {idx < PIPELINE_STAGES.length - 1 && (
                      <div className="absolute left-[18px] top-[44px] bottom-[-12px] w-px bg-gradient-to-b from-orange-500/30 to-transparent z-0" />
                    )}
                    <motion.div layout className="relative z-10 border border-orange-900/20 rounded-xl overflow-hidden bg-[#050810]">
                      <button
                        onClick={() => setExpandedStage(isExpanded ? null : stage.id)}
                        className="w-full flex items-center gap-3 p-3.5 text-left cursor-pointer hover:bg-white/2 transition-colors"
                      >
                        <div className="h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 text-[10px] font-black font-mono"
                          style={{ background: stage.color + "15", border: `1.5px solid ${stage.color}40`, color: stage.color }}>
                          {idx + 1}
                        </div>
                        <div className="flex-1 text-left">
                          <div className="flex items-center gap-2">
                            <span style={{ color: stage.color }}>{stage.icon}</span>
                            <span className="text-[11px] font-bold text-white">{locale === "ar" ? stage.nameAr : stage.nameEn}</span>
                            <span className="text-[8px] font-mono text-gray-600 bg-black/40 px-1.5 py-0.5 rounded border border-gray-800">{stage.lawRef}</span>
                          </div>
                        </div>
                        {isExpanded ? <ChevronUp className="h-3.5 w-3.5 text-gray-500" /> : <ChevronDown className="h-3.5 w-3.5 text-gray-500" />}
                      </button>
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}
                            className="border-t border-white/5 px-4 pb-4 pt-3 space-y-2">
                            {stage.steps.map((step, si) => (
                              <div key={si} className="flex items-start gap-3 py-1.5 px-3 rounded-lg bg-black/30">
                                <div className="h-1.5 w-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: stage.color }} />
                                <div className="flex-1">
                                  <span className="text-[11px] text-gray-300">{locale === "ar" ? step.nameAr : step.nameEn}</span>
                                  {step.command && (
                                    <div className="flex items-center gap-2 mt-1">
                                      <code className="text-[9px] font-mono text-emerald-400 bg-black/40 px-2 py-0.5 rounded">{step.command}</code>
                                      <button onClick={() => copyContent(step.command!, step.command!)} className="text-gray-600 hover:text-emerald-400 transition-colors cursor-pointer">
                                        {copied === step.command ? <Check className="h-2.5 w-2.5 text-emerald-400" /> : <Copy className="h-2.5 w-2.5" />}
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Artifacts tab */}
          {activeTab === "artifacts" && (
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 h-full">
              {/* Template list */}
              <div className="lg:col-span-2 space-y-2">
                {ARTIFACT_TEMPLATES.map(template => (
                  <button
                    key={template.id}
                    onClick={() => setSelectedArtifact(template.id)}
                    className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer ${selectedArtifact === template.id ? "border-orange-500/40 bg-orange-500/8" : "border-orange-900/20 bg-[#050810] hover:border-orange-800/30"}`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span style={{ color: template.color }}>{template.icon}</span>
                      <span className="text-[11px] font-bold text-white">{locale === "ar" ? template.nameAr : template.nameEn}</span>
                    </div>
                    <p className="text-[9px] text-gray-500">{template.description}</p>
                  </button>
                ))}
              </div>

              {/* Code preview */}
              <div className="lg:col-span-3 bg-[#050810] border border-orange-900/20 rounded-xl overflow-hidden flex flex-col">
                {selectedArtifact ? (
                  <>
                    <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5">
                      <span className="text-[10px] font-mono text-gray-500 uppercase">{activeArtifact?.lang}</span>
                      <button
                        onClick={() => copyContent(selectedArtifact, artifactContent)}
                        className="flex items-center gap-1.5 text-[9px] font-mono text-gray-500 hover:text-emerald-400 transition-colors cursor-pointer"
                      >
                        {copied === selectedArtifact ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                        {copied === selectedArtifact ? "Copied!" : "Copy"}
                      </button>
                    </div>
                    <pre className="p-4 text-[9px] font-mono text-gray-300 overflow-auto flex-1 leading-relaxed">{artifactContent}</pre>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center">
                    <p className="text-[10px] text-gray-600 font-mono">{locale === "ar" ? "اختر قالباً لمعاينة الكود" : "Select a template to preview code"}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
