export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (
      url.pathname.startsWith("/.git/") ||
      url.pathname.startsWith("/.wrangler/") ||
      url.pathname.startsWith("/src/") ||
      ["/.assetsignore", "/.gitignore", "/wrangler.jsonc"].includes(url.pathname)
    ) {
      return new Response("Not Found", { status: 404 });
    }

    if (url.pathname === "/api/dados") {
      if (!env.PLANILHA_CSV_URL) {
        return new Response("Configuração da planilha ausente", {
          status: 500,
        });
      }

      let response;
      try {
        response = await fetch(env.PLANILHA_CSV_URL, {
          cf: {
            cacheTtl: 60,
          },
        });
      } catch {
        return new Response("Não foi possível conectar à URL da planilha", {
          status: 502,
        });
      }

      if (!response.ok) {
        return new Response(`A origem da planilha respondeu com HTTP ${response.status}`, {
          status: 502,
        });
      }

      const csv = await response.text();
      if (/^\s*<(?:!doctype html|html)\b/i.test(csv)) {
        return new Response("A origem retornou HTML em vez de CSV; confira a URL e o compartilhamento da planilha", {
          status: 502,
        });
      }

      return new Response(csv, {
        headers: {
          "content-type": "text/csv; charset=utf-8",
          "cache-control": "private, no-store",
        },
      });
    }

    return env.ASSETS.fetch(request);
  },
};
