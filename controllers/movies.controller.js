const QUERY_PARAMS = ["page", "limit", "search"]

function buildMoviesUrl(query) {
    const params = new URLSearchParams();

    for (const param of QUERY_PARAMS) {
        if (query[param] !== undefined) {
            params.set(param, query[param]);
        }
    }
    
    const link = `${process.env.API_BASE_URL}/api/movies?${params}`;
    return link;
}

export async function getMoviesHandler(request, reply) {
    const url = buildMoviesUrl(request.query);

    try {
        const responce = await fetch(url, {signal: AbortSignal.timeout(3000) });

        if (!responce.ok) {
            throw new Error(`API responded with ${responce.status}`);
        }

        const data = await responce.json();

        reply.status(200);
        return data;
    } catch (error) { 
        reply.status(502);
        throw error;
    }
}