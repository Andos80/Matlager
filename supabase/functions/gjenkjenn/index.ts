// Supabase Edge Function: bildegjenkjenning med Claude
// Deploy:  supabase functions deploy gjenkjenn
// Secret:  supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    // Bare medlemmer (tabellen members) får bruke funksjonen
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    });
    const { data: ok } = await sb.rpc("is_member");
    if (!ok) return json({ error: "Ingen tilgang" }, 403);

    const { mode, image, names = [], cats = [] } = await req.json();
    if (!image || typeof image !== "string" || image.length > 3_000_000) return json({ error: "Mangler bilde" }, 400);

    const prompt = mode === "shelf"
      ? `Bildet viser en hylle, et skap, kjøleskap eller fryser i et norsk hjem. List opp alle matvarer, krydder og drikkevarer du kan se eller lese på etiketten. Bruk korte generiske norske navn (f.eks. "Kanel", "Tacokrydder", "Spaghetti", "Kokosmelk"), UTEN merkenavn, én vare per linje, ingen duplikater.
Kategorier: ${JSON.stringify(cats)}
Svar KUN med JSON: {"varer":[{"navn":"...","kategori":"en av kategoriene"}]}`
      : `Du hjelper en norsk familie å sjekke om de har en matvare hjemme. Bildet er tatt i butikken.
1) Finn ut hvilken vare bildet viser (generisk norsk navn uten merke, f.eks. "Tacokrydder", "Basmatiris", "Hakkede tomater"; merke/variant i "detalj").
2) Sammenlign med lageret og velg navnene som er SAMME type vare, uansett merke eller skrivemåte (ikke bare lignende kategori). Bruk navnene nøyaktig som de står.
Lageret (${names.length} varer): ${JSON.stringify(names)}
Kategorier: ${JSON.stringify(cats)}
Svar KUN med JSON: {"vare":"generisk navn","detalj":"merke/variant eller tom streng","kategori":"en av kategoriene","treff":["navn fra lageret"],"usikker":false}`;

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": Deno.env.get("ANTHROPIC_API_KEY")!,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: Deno.env.get("CLAUDE_MODEL") ?? "claude-sonnet-5-5",
        max_tokens: 2000,
        messages: [{ role: "user", content: [
          { type: "image", source: { type: "base64", media_type: "image/jpeg", data: image } },
          { type: "text", text: prompt },
        ] }],
      }),
    });
    if (!r.ok) return json({ error: "Claude svarte " + r.status }, 502);
    const out = await r.json();
    const text: string = out.content?.find((c: { type: string }) => c.type === "text")?.text ?? "";
    const m = text.match(/\{[\s\S]*\}/);
    if (!m) return json({ error: "Uventet svar" }, 502);
    return json(JSON.parse(m[0]));
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});
