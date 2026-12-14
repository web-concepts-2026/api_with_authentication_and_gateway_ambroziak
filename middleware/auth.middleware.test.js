import { validateJwt } from "./auth.middleware";
import { createPayload, getNowInSeconds, signToken } from "../utils/jwt.util";

describe('validateJwt', () => {

    let originalEnv;
    let replyMock;
    let nextMock;

    beforeAll(() => {
        originalEnv = process.env;
        process.env = { ...originalEnv, JWT_SECRET: 'victoria-secret' };
    });

    afterAll(() => {
        process.env = originalEnv;
    });

    beforeEach(() => {
        replyMock = { status: jest.fn() };
        nextMock = jest.fn();
    });

    it('should call next for a valid token', () => {
        // Arrange
        const token = signToken(createPayload('zakhar', getNowInSeconds()), 'victoria-secret');
        const requestMock = { headers: { authorization: `Bearer ${token}` } };

        // Act
        validateJwt(requestMock, replyMock, nextMock);

        // Assert
        expect(nextMock).toHaveBeenCalledTimes(1);
        expect(requestMock.user.login).toEqual('zakhar');
        expect(replyMock.status).not.toHaveBeenCalled();
    });

    it('should throw when the header is missing', () => {
        // Arrange
        const requestMock = { headers: {} };

        // Act
        // Assert
        expect(
            () => validateJwt(requestMock, replyMock, nextMock)
        ).toThrow('Token is missing');
        expect(replyMock.status).toHaveBeenCalledWith(401);
        expect(nextMock).not.toHaveBeenCalled();
    });

    it('should throw when the scheme is not Bearer', () => {
        // Arrange
        const requestMock = { headers: { authorization: 'Token 123' } };

        // Act
        // Assert
        expect(
            () => validateJwt(requestMock, replyMock, nextMock)
        ).toThrow('Token is missing');
        expect(replyMock.status).toHaveBeenCalledWith(401);
    });

    it('should throw on wrong secret', () => {
        // Arrange
        const token = signToken(createPayload('zakhar', getNowInSeconds()), 'wrong-secret');
        const requestMock = { headers: { authorization: `Bearer ${token}` } };

        // Act
        // Assert
        expect(
            () => validateJwt(requestMock, replyMock, nextMock)
        ).toThrow('invalid signature');
        expect(replyMock.status).toHaveBeenCalledWith(401);
        expect(nextMock).not.toHaveBeenCalled();
    });
});