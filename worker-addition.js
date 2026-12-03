// Lisa see oma Cloudflare Workeri (bus.aivarmae678.workers.dev) fetch-funktsiooni
// ALGUSESSE, enne "Missing stopid" kontrolli. Annab lehele ligipääsu Tallinna
// kogu päeva sõiduplaanile: /?file=routes ja /?file=stops

const url = new URL(request.url);
const file = url.searchParams.get("file");

if (file === "routes" || file === "stops") {
  const upstream = await fetch(`https://transport.tallinn.ee/data/${file}.txt`, {
    cf: { cacheTtl: 3600, cacheEverything: true }
  });
  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=3600"
    }
  });
}
