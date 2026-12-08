// Contatore visite anonimo: niente cookie, niente IP, niente dati personali.
// POST /api/visite  corpo: {"p": "/pagina.html", "n": 1 se e' la prima pagina della visita}
// GET  /api/visite?k=CHIAVE  restituisce i conteggi degli ultimi 400 giorni (solo con la chiave giusta)
import { getStore } from "@netlify/blobs";

const PAGINE_OK = /^\/[a-z0-9\-]*(\.html)?$/;

function oggiRoma() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome" }).format(new Date());
}

export default async (req) => {
  const store = getStore({ name: "visite", consistency: "strong" });

  if (req.method === "POST") {
    let dati = {};
    try { dati = JSON.parse(await req.text()); } catch (e) {}
    let p = typeof dati.p === "string" ? dati.p : "/";
    if (p === "/" || p === "") p = "/index.html";
    if (!PAGINE_OK.test(p) || p.length > 60) return new Response(null, { status: 204 });
    const giorno = oggiRoma();
    const voce = (await store.get(giorno, { type: "json" })) || { pagine: 0, visite: 0, per: {} };
    voce.pagine += 1;
    if (dati.n === 1) voce.visite += 1;
    voce.per[p] = (voce.per[p] || 0) + 1;
    await store.setJSON(giorno, voce);
    return new Response(null, { status: 204 });
  }

  if (req.method === "GET") {
    const chiave = Netlify.env.get("STATS_KEY");
    const k = new URL(req.url).searchParams.get("k");
    if (!chiave || k !== chiave) return new Response("Chiave non valida", { status: 403 });
    const { blobs } = await store.list();
    const giorni = blobs.map((b) => b.key).sort().slice(-400);
    const out = {};
    for (const g of giorni) out[g] = await store.get(g, { type: "json" });
    return Response.json(out, { headers: { "Cache-Control": "no-store" } });
  }

  return new Response(null, { status: 405 });
};

export const config = { path: "/api/visite" };
