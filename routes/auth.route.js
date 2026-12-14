import { loginHandler } from "../controllers/auth.controller.js";
import { loginSchema } from "../schema/auth.schema.js";

export async function authRoutes(fastify) {
    fastify.post('/auth', { schema: loginSchema}, loginHandler);
}