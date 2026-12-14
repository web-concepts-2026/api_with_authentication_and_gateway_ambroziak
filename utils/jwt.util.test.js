import { createPayload, signToken, verifyToken, TOKEN_LIFETIME } from "./jwt.util";

describe('Token utils', () => {

    // Arrange
    const secret = 'random67';
    const now = 1234567890;
                
    describe('createPayload', () => {

        it('should create payload for 15 minutes', () => {
            // Act
            const result = createPayload("zakhar", now);

            // Assert
            expect(result).toEqual({
                login: "zakhar",
                iat: now,
                exp: now + 15 * 60
            });
            expect(TOKEN_LIFETIME).toBe(900);
        });
    });

    describe('signToken', () => {

        it('should return a token', () => {
            // Act
            const token = signToken(createPayload("zakhar", now), secret);

            // Assert
            expect(typeof token).toBe('string');
            expect(token.split('.')).toHaveLength(3);
        });

        it('should return same token for same input', () => {
            // Arrange
            const payload = createPayload("zakhar", now);

            // Act
            // Assert
            expect(signToken(payload, secret)).toEqual(signToken(payload, secret));
        });
    });

    describe('verifyToken', () => {

        // Arrange
        const payload = createPayload("zakhar", now);
        const token = signToken(payload, secret);

        it('should return payload for a valid token', () => {
            // Act
            const result = verifyToken(token, secret, now + 60);

            // Assert
            expect(result).toEqual(payload);
        });

        it('should throw when the token is expired', () => {
            expect(
                () => verifyToken(token, secret, now + TOKEN_LIFETIME)
            ).toThrow('jwt expired');
        });

        it('should throw when the secret is wrong', () => {
            expect(
                () => verifyToken(token, 'wrong-secret', now)
            ).toThrow('invalid signature');
        });

        it('should throw when the payload was changed', () => {
            // Arrange
            const [header, , signature] = token.split('.');
            const fakePayload = Buffer.from(JSON.stringify({ ...payload, login: 'Kubiuk' })).toString('base64url');
            const fakeToken = `${header}.${fakePayload}.${signature}`;

            // Act 
            // Assert
            expect(
                () => verifyToken(fakeToken, secret, now)
            ).toThrow('invalid signature');
        });

        it('should throw on malformed token', () => {
            expect(
                () => verifyToken('hacker-jwt', secret, now)
            ).toThrow('jwt malformed');
        });
    });
});