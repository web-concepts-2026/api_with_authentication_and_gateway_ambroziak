import { getMoviesHandler } from "../controllers/movies.controller.js";
import { validateJwt } from "../middleware/auth.middleware.js";

export async function moviesRoutes(fastify) {
    fastify.addHook('onRequest', validateJwt);

    fastify.get("/movies", getMoviesHandler);
}