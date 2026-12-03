// Täielik Cloudflare Worker (bus.aivarmae678.workers.dev).
// Asenda KOGU Workeri kood sellega ja vajuta "Deploy".
//
//   /?stopid=1566    -> järgmise ~1 h reaalaja väljumised (nagu varem)
//   /?file=routes    -> kogu sõiduplaan (routes.txt)
//   /?file=stops     -> peatuste nimekiri (stops.txt)

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS"
};

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: CORS });
    }

    const url = new URL(request.url);

    // --- kogu päeva sõiduplaani failid ---
    const file = url.searchParams.get("file");
    if (file === "routes" || file === "stops") {
      const upstream = await fetch(`https://transport.tallinn.ee/data/${file}.txt`, {
        cf: { cacheTtl: 3600, cacheEverything: true }
      });
      return new Response(upstream.body, {
        status: upstream.status,
        headers: {
          ...CORS,
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "public, max-age=3600"
        }
      });
    }

    // --- reaalaja väljumised ---
    const stopid = url.searchParams.get("stopid");
    if (!stopid || !/^[0-9]+$/.test(stopid)) {
      return new Response("Missing stopid", { status: 400, headers: CORS });
    }

    const upstream = await fetch(
      `https://transport.tallinn.ee/siri-stop-departures.php?stopid=${stopid}`,
      { cf: { cacheTtl: 0 } }
    );
    return new Response(upstream.body, {
      status: upstream.status,
      headers: { ...CORS, "Content-Type": "text/plain", "Cache-Control": "no-store" }
    });
  }
};
