import { createPayload, getNowInSeconds, signToken} from '../utils/jwt.util.js';

export function loginHandler(request, reply) {
    const { login, password } = request.body;

    const loginCorrect = login === process.env.AUTH_LOGIN;
    const passwordCorrect = password === process.env.AUTH_PASSWORD;

    if (!loginCorrect || !passwordCorrect) {
        reply.status(401);
        throw new Error("Wrong login or password!")
    }

    const payload = createPayload(login, getNowInSeconds());
    const token = signToken(payload, process.env.JWT_SECRET);

    return {token};
}