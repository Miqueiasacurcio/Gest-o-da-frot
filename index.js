export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/dados") {
      if (!env.PLANILHA_CSV_URL) {
        return new Response("Configuração da planilha ausente", {
          status: 500,
        });
      }

      const response = await fetch(env.PLANILHA_CSV_URL, {
        cf: {
          cacheTtl: 60,
        },
      });

      if (!response.ok) {
        return new Response("Erro ao ler planilha", {
          status: 502,
        });
      }

      return new Response(await response.text(), {
        headers: {
          "content-type": "text/csv; charset=utf-8",
          "cache-control": "private, no-store",
        },
      });
    }

    return env.ASSETS.fetch(request);
  },
};
