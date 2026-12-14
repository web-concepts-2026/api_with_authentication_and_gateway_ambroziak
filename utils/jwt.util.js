import jwt from 'jsonwebtoken';

export const TOKEN_LIFETIME = 15 * 60;

export function getNowInSeconds() {
    return Math.floor(Date.now() / 1000);
}

export function createPayload(login, nowInSeconds) {
    return {
        login,
        iat: nowInSeconds,
        exp: nowInSeconds + TOKEN_LIFETIME
    };
}

export function signToken(payload, secret) {
    return jwt.sign(payload, secret);
}

export function verifyToken(token, secret, nowInSeconds) {
    return jwt.verify(token, secret, { clockTimestamp: nowInSeconds});
}