import 'dotenv/config'
import path from 'path';
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import { authRoutes } from './routes/auth.route.js';
import { moviesRoutes } from './routes/movies.route.js';

const fastify = Fastify({
    logger: true
});

fastify.register(fastifyStatic, {
    root: path.join(import.meta.dirname, 'public')
});

fastify.register(authRoutes);
fastify.register(moviesRoutes, { prefix: '/api' });

fastify.listen({ port: process.env.PORT }, function (err, address) {
    if (err) {
        fastify.log.error(err);
        process.exit(1);
    }
});
