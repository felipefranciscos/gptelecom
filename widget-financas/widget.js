// Minhas Finanças: falta pagar, próximas contas, gasto de hoje. Dados chegam por data.json (tarefa agendada).
const APP = "https://claude.ai/artifact/GP9xmkVQtGtamuERJdTqEK";
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const P = (light, dark) => ({ light, dark });
// Verde PicPay (#11C76F): fundo no modo claro, destaque no modo escuro.
const GROUND = P("#11C76F", "#072A18"), WELL = P("#0FB664", "#0B3A22"), INK = P("#04220F", "#FFFFFF"), SOFT = P("#04220FC2", "#FFFFFFB8"), LIT = P("#04220F", "#11C76F"), DEEP = P("#FFFFFF", "#04220F"), LATE = P("#7A1206", "#FFB4A8");
const LEFT = { maxWidth: "infinity", frameAlign: "leading" }, MINE = { monospacedDigit: true, privacy: true };
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const daysUntil = (when, now, zone) => dayOf(when, zone) - dayOf(now, zone);
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const brl = v => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(+v || 0);
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const late = (ctx, b) => b.late || daysUntil(b.due, ctx.now, ctx.timeZone) < 0;
const when = (ctx, b) => {
  const n = daysUntil(b.due, ctx.now, ctx.timeZone);
  if (isNaN(n)) return "";
  if (late(ctx, b)) return "atrasada";
  if (n === 0) return "hoje";
  if (n === 1) return "amanhã";
  const p = b.due.split("-"), names = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  return +p[2] + " " + (names[+p[1] - 1] || "");
};

widget = {
  layout: 2,
  initialState: { d: null },
  refreshMinutes: 60,
  async load(ctx) {
    const d = storage.get("data", null);
    if (!d || typeof d !== "object") { ctx.state.d = null; return; }
    const bills = (Array.isArray(d.bills) ? d.bills : []).filter(b => b && typeof b.name === "string").slice(0, 20);
    ctx.state.d = { at: d.at, left: +d.left || 0, paid: +d.paid || 0, total: +d.total || 0, today: +d.today || 0, month: +d.month || 0,
      bills: bills.map(b => ({ name: b.name, amount: +b.amount || 0, due: String(b.due || ""), late: !!b.late })) };
  },
  timeline(ctx) {
    const at = Date.parse(ctx.state.d?.at ?? "");
    const old = isNaN(at) ? [] : [{ at: at + 2 * DAY + 3600000, state: {} }].filter(e => e.at > ctx.now);
    return [...midnights(ctx.now), ...old].sort((a, b) => a.at - b.at);
  },
  actions: {
    async refresh(ctx) { await widget.load(ctx); },
  },
  leftOut: { small: ["refresh"] },
  render(ctx) {
    const f = ctx.family, H = ctx.height, d = ctx.state.d;
    const root = { containerBackground: GROUND, tint: LIT, color: INK, ...FULL, align: "leading", spacing: 0, padding: { horizontal: 4 } };
    const at = Date.parse(d?.at ?? ""), stale = !isNaN(at) && ctx.now - at > 2 * DAY + 3600000;
    const add = (label, o = {}) => Link(APP, HStack({ spacing: 4, height: 36, maxWidth: "infinity", background: LIT, cornerRadius: 12, ...o },
      o.spacing === 0 ? null : Icon("plus", { font: 17, weight: "bold", color: DEEP }), t(label, 15, "semibold", { color: DEEP })));
    const refresh = Button({ action: "refresh" }, Icon("arrow-clockwise", { label: "Atualizar", font: 17, color: SOFT, width: 32, height: 32, frameAlign: "trailing" }));
    const meta = (font) => stale
      ? HStack({ spacing: 0, height: font * 1.3 }, t("há ", font, "regular", { color: SOFT }), Text({ date: at, style: "relative", font, color: SOFT, lineLimit: 1 }))
      : t("Hoje " + brl(d?.today ?? 0), font, "semibold", { color: LIT, height: font * 1.3, ...MINE });
    const hero = (font) => VStack({ align: "leading", spacing: 2 },
      t(f === "medium" ? "A pagar" : "Falta pagar", 15, "regular", { color: SOFT }),
      t(d ? brl(d.left) : "R$ 0,00", font, "bold", { contentTransition: "numericText", accentable: true, minScale: 0.7, privacy: true }));
    const verdict = d ? (d.left <= 0 ? "Tudo pago no mês" : d.paid + " de " + d.total + " pagas") : "Sem dados ainda";
    const whenT = (b, font) => t(when(ctx, b), font, late(ctx, b) ? "bold" : "regular", { color: late(ctx, b) ? LATE : SOFT });
    const row = (b, h, font) => VStack({ align: "leading", spacing: 6, height: h, maxWidth: "infinity", frameAlign: "leading" },
      HStack({ spacing: 8 }, t(b.name, font, "semibold", { ...LEFT, privacy: true }), t(brl(b.amount), font, "bold", { width: 96, frameAlign: "trailing", textAlign: "trailing", ...MINE })),
      whenT(b, font));
    const narrow = (b, h) => VStack({ align: "leading", spacing: 6, height: h, maxWidth: "infinity", frameAlign: "leading" },
      t(b.name, 13, "semibold", { ...LEFT, privacy: true }),
      HStack({ spacing: 0 }, t(brl(b.amount), 13, "bold", { fixedSize: true, ...MINE }), t(" · ", 13, "regular", { color: SOFT }), whenT(b, 13)));
    const tiny = (b, h) => Link(APP, VStack({ align: "leading", spacing: 5, height: h, maxWidth: "infinity", frameAlign: "topLeading" },
      t(b.name, 15, "semibold", { ...LEFT, lineLimit: 2, privacy: true }),
      t(brl(b.amount), 15, "bold", MINE), whenT(b, 15)));
    const empty = VStack({ spacing: 6, ...FULL }, Icon("check-circle", { font: 28, style: "duotone", color: INK, fill: LIT }), t(d ? "Nada a pagar" : "Sem dados", 15, "semibold"));
    const bills = (h, mk, head, corner = true) => (!d || !d.bills.length) ? empty
      : ZStack({ align: "topTrailing", ...FULL },
          List({ id: "bills", spacing: 0 }, Header({ height: 32, padding: { trailing: corner ? 32 : 0 } }, t(head, 17, "semibold", { ...LEFT, minScale: 0.8 })),
            d.bills.map(b => mk(b, h))),
          corner ? refresh : null);

    if (f === "small") return VStack({ ...root, spacing: 0 },
      hero(34), Spacer({ minLength: 4 }), meta(15), Spacer({ minLength: 6 }), add("Despesa", { maxWidth: undefined, width: 108, height: 32 }));

    if (f === "medium") return HStack({ ...root, spacing: 14, align: "top" },
      (!d || !d.bills.length) ? empty : List({ id: "bills", spacing: 0 }, d.bills.map(b => narrow(b, (H - 40 - 24) / 2))),
      ZStack({ align: "topTrailing", width: 132, maxHeight: "infinity" },
        VStack({ align: "leading", spacing: 0, ...FULL },
          hero(28), Spacer({ minLength: 2 }), meta(15), Spacer({ minLength: 6 }), add("Despesa", { spacing: 0 })),
        refresh));

    const xl = f === "extraLarge", top = 56, stats = xl ? 76 : 0;
    const head = HStack({ spacing: 12, height: top, align: "top", maxWidth: "infinity", padding: { top: 2 } },
      VStack({ align: "leading", spacing: 2, ...LEFT }, hero(28)),
      VStack({ align: "trailing", spacing: 4, width: 132 }, add("Despesa"), meta(13)));
    const room = H - 40 - top - 6 - stats - 32, n = Math.max(1, Math.floor(room / 56));
    const block = xl && d ? HStack({ spacing: 12, height: stats - 8, maxWidth: "infinity" },
      VStack({ align: "leading", spacing: 2, ...LEFT }, t("Gasto no mês", 15, "regular", { color: SOFT }), t(brl(d.month), 20, "bold", MINE)),
      VStack({ align: "leading", spacing: 2, ...LEFT }, t("Contas pagas", 15, "regular", { color: SOFT }), t(d.paid + " de " + d.total, 20, "bold", { monospacedDigit: true }))) : null;
    return VStack({ ...root, spacing: 6 }, head, block, bills(room / n, row, "Próximas contas"));
  },
};
