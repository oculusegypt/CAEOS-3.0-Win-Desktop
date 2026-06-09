import{ab as c,a9 as e,B as p,o as A,a4 as $,w as _,f as S,e as L,l as O}from"./index-87RHZevW.js";import{C as q}from"./chevron-right-D8_EMqA_.js";const E=({constitution:m,blueprint:h,decisions:u,projectName:i,locale:t,onClose:N,addToast:r})=>{const[b,f]=c.useState(!1),[x,y]=c.useState([]),[v,k]=c.useState(null),[w,g]=c.useState(null),C=c.useCallback(async()=>{f(!0),y([]);try{const a=await(await fetch("/api/ai/adr",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({constitution:m,blueprint:h,decisions:u,projectName:i,locale:t})})).json();y(a.adrs||[])}catch(s){r("error",s.message)}finally{f(!1)}},[m,h,u,i,t,r]),D=c.useCallback(s=>{const a=`# ${s.id}: ${s.title}

**Status:** ${s.status}

## Context
${s.context}

## Decision
${s.decision}

## Consequences
${s.consequences}

## Related Constitutional Laws
${s.related_laws.map(o=>`- ${o}`).join(`
`)}`;navigator.clipboard.writeText(a),g(s.id),setTimeout(()=>g(null),2e3),r("success",t==="ar"?"تم نسخ ADR!":"ADR copied!")},[r,t]),R=c.useCallback(()=>{const s=x.map(n=>`# ${n.id}: ${n.title}

**Status:** ${n.status}

## Context
${n.context}

## Decision
${n.decision}

## Consequences
${n.consequences}

## Related Constitutional Laws
${n.related_laws.map(d=>`- ${d}`).join(`
`)}

---
`).join(`
`),a=new Blob([s],{type:"text/markdown"}),o=URL.createObjectURL(a),l=document.createElement("a");l.href=o,l.download=`${i.replace(/\s+/g,"-")}-ADRs.md`,l.click(),URL.revokeObjectURL(o),r("success",t==="ar"?"تم تحميل ملف ADRs.md":"ADRs.md downloaded!")},[x,i,r,t]),j={accepted:{color:"#10b981",label:"✅ Accepted"},proposed:{color:"#f59e0b",label:"🔄 Proposed"},deprecated:{color:"#ef4444",label:"❌ Deprecated"}};return e.jsx("div",{className:"fixed inset-0 z-[260] flex items-center justify-center bg-black/85 backdrop-blur-md p-4",children:e.jsxs("div",{className:"bg-[#05080f] border border-cyan-900/40 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-[0_0_60px_rgba(6,182,212,0.08)] overflow-hidden",children:[e.jsxs("div",{className:"flex items-center justify-between px-5 py-4 border-b border-cyan-950/40 shrink-0",children:[e.jsxs("div",{className:"flex items-center gap-3",children:[e.jsx("div",{className:"h-8 w-8 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center",children:e.jsx(p,{className:"h-4 w-4 text-cyan-400"})}),e.jsxs("div",{children:[e.jsx("h3",{className:"text-sm font-black text-white font-mono",children:t==="ar"?"📖 سجلات القرارات المعمارية (ADR)":"📖 Architectural Decision Records (ADR)"}),e.jsx("p",{className:"text-[10px] text-cyan-500/50 font-mono",children:i})]})]}),e.jsxs("div",{className:"flex items-center gap-2",children:[x.length>0&&e.jsxs("button",{onClick:R,className:"flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 border border-cyan-500/25 text-cyan-300 text-[10px] font-mono hover:bg-cyan-500/25 transition-all cursor-pointer",children:[e.jsx(A,{className:"h-3 w-3"}),t==="ar"?"تحميل MD":"Download MD"]}),e.jsx("button",{onClick:N,className:"h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-gray-500 hover:text-white transition-all cursor-pointer",children:e.jsx($,{className:"h-3.5 w-3.5"})})]})]}),e.jsxs("div",{className:"flex-1 overflow-auto p-5 space-y-3",children:[!x.length&&!b&&e.jsxs("div",{className:"text-center py-8 space-y-4",children:[e.jsx(p,{className:"h-12 w-12 text-cyan-400/30 mx-auto"}),e.jsx("p",{className:"text-xs font-mono text-gray-600",children:t==="ar"?"سيولّد الذكاء الاصطناعي سجلات القرارات المعمارية بناءً على الدستور الهندسي والقرارات":"AI will generate ADRs based on your engineering constitution and architectural decisions"}),e.jsxs("button",{onClick:C,className:"mx-auto flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 text-black font-black text-sm hover:opacity-90 transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)] cursor-pointer",children:[e.jsx(p,{className:"h-4 w-4"}),t==="ar"?"📖 ولّد ADRs":"📖 Generate ADRs"]})]}),b&&e.jsxs("div",{className:"text-center py-8 space-y-3",children:[e.jsx(_,{className:"h-10 w-10 text-cyan-500 animate-spin mx-auto"}),e.jsx("p",{className:"text-sm font-mono text-cyan-400/70 animate-pulse",children:t==="ar"?"يكتب سجلات القرارات...":"Writing architectural decision records..."})]}),x.map(s=>{var l;const a=v===s.id,o=j[s.status]||j.proposed;return e.jsxs("div",{className:"bg-black/30 border border-cyan-900/20 rounded-xl overflow-hidden",children:[e.jsxs("button",{onClick:()=>k(a?null:s.id),className:"w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white/3 transition-all cursor-pointer",children:[a?e.jsx(S,{className:"h-3.5 w-3.5 text-gray-600 shrink-0"}):e.jsx(q,{className:"h-3.5 w-3.5 text-gray-600 shrink-0"}),e.jsx("span",{className:"text-[9px] font-bold font-mono text-cyan-500/70 shrink-0",children:s.id}),e.jsx("span",{className:"text-[11px] font-bold text-white flex-1 truncate",children:s.title}),e.jsx("span",{className:"text-[8px] font-mono shrink-0",style:{color:o.color},children:o.label})]}),a&&e.jsxs("div",{className:"px-4 pb-4 space-y-3 border-t border-cyan-900/15",children:[[{label:t==="ar"?"السياق":"Context",value:s.context},{label:t==="ar"?"القرار":"Decision",value:s.decision},{label:t==="ar"?"العواقب":"Consequences",value:s.consequences}].map((n,d)=>e.jsxs("div",{className:"pt-2",children:[e.jsx("p",{className:"text-[8px] font-mono text-cyan-500/50 uppercase tracking-widest mb-1",children:n.label}),e.jsx("p",{className:"text-[10px] font-mono text-gray-400 leading-relaxed",children:n.value})]},d)),((l=s.related_laws)==null?void 0:l.length)>0&&e.jsxs("div",{children:[e.jsx("p",{className:"text-[8px] font-mono text-cyan-500/50 uppercase tracking-widest mb-1",children:t==="ar"?"القوانين الدستورية المرتبطة":"Related Constitutional Laws"}),e.jsx("div",{className:"flex flex-wrap gap-1",children:s.related_laws.map((n,d)=>e.jsx("span",{className:"text-[8px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400/70",children:n},d))})]}),e.jsxs("button",{onClick:()=>D(s),className:"flex items-center gap-1.5 text-[9px] font-mono text-gray-700 hover:text-gray-400 transition-all cursor-pointer",children:[w===s.id?e.jsx(L,{className:"h-2.5 w-2.5 text-emerald-500"}):e.jsx(O,{className:"h-2.5 w-2.5"}),w===s.id?t==="ar"?"تم النسخ":"Copied":t==="ar"?"نسخ كـ Markdown":"Copy as Markdown"]})]})]},s.id)})]})]})})};export{E as ADRModal};
