import { getNowInSeconds, verifyToken } from "../utils/jwt.util.js";

function extractToken(request) {
    const authHeader = request.headers.authorization;
    
    if (!authHeader) {
        return null;
    }

    const [scheme, token] = authHeader.split(" ");

    if (scheme !== 'Bearer') {
        return null;
    }

    return token ?? null;
}

export function validateJwt(request, reply, next) {
    const token = extractToken(request);

    if (!token) {
        reply.status(401);
        throw new Error("Token is missing");
    }

    try {
        const payload = verifyToken(token, process.env.JWT_SECRET, getNowInSeconds());
        request.user = payload;
    } catch (error) { 
        reply.status(401);

        throw error;
    }

    next();
}