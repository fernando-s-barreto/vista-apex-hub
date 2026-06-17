// Synthetic demo dataset for the Reports page. Calibrated so the
// unfiltered aggregates roughly match the numbers already shown in the UI.

export type RStatus = "Concluído" | "Aberto" | "Em Andamento" | "Em Atraso";

export interface RChamado {
  id: string;
  protocol: string;
  title: string;
  sector: string;
  category: string;
  responsavel: string;
  status: RStatus;
  createdAt: string; // ISO
  resolvedAt?: string;
  slaOk: boolean;
  durationHours: number;
  priority: "Baixa" | "Média" | "Alta" | "Crítica";
}

export const SECTORS = [
  "Tecnologia da Informação",
  "Recursos Humanos",
  "Marketing",
  "Compras",
  "Infraestrutura",
  "Administrativo",
];

export const CATEGORIES_BY_SECTOR: Record<string, string[]> = {
  "Tecnologia da Informação": ["Sistemas", "Acessos", "Equipamentos", "Impressoras"],
  "Recursos Humanos": ["Férias", "Benefícios", "Documentação"],
  Marketing: ["Vídeos", "Artes", "Campanhas"],
  Compras: ["Solicitações", "Cotações"],
  Infraestrutura: ["Rede", "Servidores", "Energia"],
  Administrativo: ["Documentos", "Processos"],
};

export const RESPONSAVEIS = [
  "Carlos Lima",
  "Carla Mendes",
  "Roberto Dias",
  "Patricia Souza",
  "João Santos",
  "Fernando Barreto",
  "Ana Paula",
  "Lucas Almeida",
  "Marcos Rocha",
  "Juliana Reis",
];

export const STATUSES: RStatus[] = ["Concluído", "Aberto", "Em Andamento", "Em Atraso"];

// Per-sector target totals (sum ≈ 3947)
const SECTOR_TOTAL: Record<string, number> = {
  "Tecnologia da Informação": 1452,
  "Recursos Humanos": 892,
  Marketing: 781,
  Compras: 498,
  Infraestrutura: 698,
  Administrativo: 324,
};

// Per-sector status weights — calibrated so totals match the table
const SECTOR_STATUS: Record<string, Record<RStatus, number>> = {
  "Tecnologia da Informação": { Concluído: 812, Aberto: 200, "Em Andamento": 342, "Em Atraso": 98 },
  "Recursos Humanos": { Concluído: 512, Aberto: 78, "Em Andamento": 248, "Em Atraso": 54 },
  Marketing: { Concluído: 452, Aberto: 59, "Em Andamento": 210, "Em Atraso": 60 },
  Compras: { Concluído: 289, Aberto: 0, "Em Andamento": 156, "Em Atraso": 53 },
  Infraestrutura: { Concluído: 398, Aberto: 0, "Em Andamento": 230, "Em Atraso": 70 },
  Administrativo: { Concluído: 186, Aberto: 2, "Em Andamento": 102, "Em Atraso": 34 },
};

// Deterministic PRNG so the dataset is stable across renders/SSR.
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(arr: T[], r: number): T {
  return arr[Math.floor(r * arr.length) % arr.length];
}

function generate(): RChamado[] {
  const rand = mulberry32(42);
  const out: RChamado[] = [];
  let seq = 10000;
  // Use 31 May 2025 as anchor date to align with the UI label
  const anchor = new Date(2025, 4, 31, 23, 59).getTime();
  // 180-day window (Dec 2024 -> May 2025) to align with the line chart
  const windowMs = 182 * 24 * 3600 * 1000;

  for (const sector of SECTORS) {
    const dist = SECTOR_STATUS[sector];
    const cats = CATEGORIES_BY_SECTOR[sector];
    for (const status of STATUSES) {
      const n = dist[status];
      for (let i = 0; i < n; i++) {
        seq++;
        const r1 = rand();
        const r2 = rand();
        const r3 = rand();
        const r4 = rand();
        const createdMs = anchor - r1 * windowMs;
        const created = new Date(createdMs);
        const slaOk = status === "Em Atraso" ? false : r4 > 0.06;
        const duration =
          status === "Concluído"
            ? 2 + r2 * 70
            : status === "Em Atraso"
              ? 80 + r2 * 60
              : 4 + r2 * 40;
        out.push({
          id: `r-${seq}`,
          protocol: `DM-2025-${String(seq).padStart(7, "0")}`,
          title: `${pick(cats, r3)} — ocorrência ${i + 1}`,
          sector,
          category: pick(cats, r3),
          responsavel: pick(RESPONSAVEIS, r2),
          status,
          createdAt: created.toISOString(),
          resolvedAt:
            status === "Concluído"
              ? new Date(createdMs + duration * 3600 * 1000).toISOString()
              : undefined,
          slaOk,
          durationHours: Math.round(duration * 10) / 10,
          priority: pick(["Baixa", "Média", "Alta", "Crítica"] as const, r1),
        });
      }
    }
    // pad to hit target total
    const target = SECTOR_TOTAL[sector];
    const current = out.filter((x) => x.sector === sector).length;
    for (let i = current; i < target; i++) {
      seq++;
      const r1 = rand();
      const r2 = rand();
      const r3 = rand();
      out.push({
        id: `r-${seq}`,
        protocol: `DM-2025-${String(seq).padStart(7, "0")}`,
        title: `${pick(cats, r3)} — registro ${i + 1}`,
        sector,
        category: pick(cats, r3),
        responsavel: pick(RESPONSAVEIS, r2),
        status: "Concluído",
        createdAt: new Date(anchor - r1 * windowMs).toISOString(),
        slaOk: true,
        durationHours: 12 + r2 * 24,
        priority: pick(["Baixa", "Média", "Alta", "Crítica"] as const, r1),
      });
    }
  }
  return out;
}

let _dataset: RChamado[] | null = null;
export function dataset(): RChamado[] {
  if (!_dataset) _dataset = generate();
  return _dataset;
}

export interface ReportFilters {
  from?: string; // yyyy-mm-dd
  to?: string;
  sector?: string;
  category?: string;
  responsavel?: string;
  status?: RStatus | "all";
}

export function applyFilters(data: RChamado[], f: ReportFilters): RChamado[] {
  return data.filter((d) => {
    if (f.sector && f.sector !== "all" && d.sector !== f.sector) return false;
    if (f.category && f.category !== "all" && d.category !== f.category) return false;
    if (f.responsavel && f.responsavel !== "all" && d.responsavel !== f.responsavel) return false;
    if (f.status && f.status !== "all" && d.status !== f.status) return false;
    const t = new Date(d.createdAt).getTime();
    if (f.from) {
      if (t < new Date(f.from + "T00:00:00").getTime()) return false;
    }
    if (f.to) {
      if (t > new Date(f.to + "T23:59:59").getTime()) return false;
    }
    return true;
  });
}

export const MONTH_LABELS = ["Dez", "Jan", "Fev", "Mar", "Abr", "Mai"];
// Dec 2024 .. May 2025
const MONTH_KEYS: Array<[number, number]> = [
  [2024, 11],
  [2025, 0],
  [2025, 1],
  [2025, 2],
  [2025, 3],
  [2025, 4],
];

export function evolutionSeries(data: RChamado[]) {
  const buckets = MONTH_KEYS.map(([y, m]) => ({
    m: MONTH_LABELS[MONTH_KEYS.findIndex(([yy, mm]) => yy === y && mm === m)],
    ab: 0,
    co: 0,
    an: 0,
    at: 0,
    y,
    mo: m,
  }));
  for (const d of data) {
    const dt = new Date(d.createdAt);
    const y = dt.getFullYear();
    const mo = dt.getMonth();
    const b = buckets.find((x) => x.y === y && x.mo === mo);
    if (!b) continue;
    if (d.status === "Aberto") b.ab++;
    else if (d.status === "Concluído") b.co++;
    else if (d.status === "Em Andamento") b.an++;
    else if (d.status === "Em Atraso") b.at++;
  }
  // ensure increasing cumulative-ish for "ab" so the chart looks like the original
  let abAcc = 0;
  for (const b of buckets) {
    abAcc += b.ab;
    b.ab = abAcc;
  }
  return buckets;
}

export function summarize(data: RChamado[]) {
  const total = data.length;
  const concluidos = data.filter((d) => d.status === "Concluído").length;
  const andamento = data.filter((d) => d.status === "Em Andamento").length;
  const atraso = data.filter((d) => d.status === "Em Atraso").length;
  const aberto = data.filter((d) => d.status === "Aberto").length;
  const slaOk = data.filter((d) => d.slaOk).length;
  const slaPct = total === 0 ? 0 : (slaOk / total) * 100;
  return { total, concluidos, andamento, atraso, aberto, slaPct };
}

export function statusBreakdown(data: RChamado[]) {
  const s = summarize(data);
  const total = s.total || 1;
  return [
    { n: "Concluído" as const, v: s.concluidos, p: (s.concluidos / total) * 100, c: "var(--success)" },
    { n: "Aberto" as const, v: s.aberto, p: (s.aberto / total) * 100, c: "var(--info)" },
    { n: "Em Andamento" as const, v: s.andamento, p: (s.andamento / total) * 100, c: "var(--warning)" },
    { n: "Em Atraso" as const, v: s.atraso, p: (s.atraso / total) * 100, c: "var(--brand)" },
  ];
}

export function categoryBreakdown(data: RChamado[]) {
  const map = new Map<
    string,
    { total: number; co: number; an: number; at: number; ok: number; ko: number }
  >();
  for (const d of data) {
    const key = d.sector;
    const x = map.get(key) ?? { total: 0, co: 0, an: 0, at: 0, ok: 0, ko: 0 };
    x.total++;
    if (d.status === "Concluído") x.co++;
    else if (d.status === "Em Andamento") x.an++;
    else if (d.status === "Em Atraso") x.at++;
    if (d.slaOk) x.ok++;
    else x.ko++;
    map.set(key, x);
  }
  return Array.from(map.entries()).map(([sector, v]) => ({
    sector,
    total: v.total,
    concluidos: v.co,
    andamento: v.an,
    atraso: v.at,
    slaOk: v.total ? ((v.ok / v.total) * 100).toFixed(1) + "%" : "—",
    slaKo: v.total ? ((v.ko / v.total) * 100).toFixed(1) + "%" : "—",
  }));
}

export function toCSV(rows: Record<string, string | number>[]): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const escape = (s: unknown) => {
    const v = String(s ?? "");
    return /[",\n;]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
  };
  return [headers.join(";"), ...rows.map((r) => headers.map((h) => escape(r[h])).join(";"))].join("\n");
}

export function downloadBlob(name: string, mime: string, body: string) {
  const blob = new Blob(["\uFEFF" + body], { type: mime + ";charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}