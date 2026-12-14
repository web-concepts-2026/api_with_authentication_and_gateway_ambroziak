import { getMoviesHandler } from "./movies.controller";

describe('Movies Controller', () => {

    describe('getMoviesHandler', () => {

        const moviesMock = {
            data: [{ id: 1, title: 'The Amazing Digital Circus' }],
            pagination: { page: '67', limit: '2', totalPages: 5, hasNext: true }
        };

        let fetchSpy;
        let replyMock;
        let originalEnv;

        beforeAll(() => {
            originalEnv = process.env;
            process.env = { ...originalEnv, API_BASE_URL: 'https://kubiuk.api.test' };
        });

        afterAll(() => {
            process.env = originalEnv;
        });

        beforeEach(() => {
            fetchSpy = jest.spyOn(global, 'fetch');
            replyMock = { status: jest.fn() };
        });

        afterEach(() => {
            jest.restoreAllMocks();
        });

        it('should return movies', async () => {
            // Arrange
            const requestMock = { query: { page: '67', limit: '2', search: 'termend', sort: 'rating' } };
            fetchSpy.mockResolvedValueOnce({
                ok: true,
                status: 200,
                json: async () => moviesMock
            });

            // Act
            const result = await getMoviesHandler(requestMock, replyMock);

            // Assert
            expect(result).toEqual(moviesMock);
            expect(fetchSpy).toHaveBeenCalledTimes(1);
            expect(fetchSpy.mock.calls[0][0]).toEqual('https://kubiuk.api.test/api/movies?page=67&limit=2&search=termend');
            expect(replyMock.status).toHaveBeenCalledWith(200);
        });

        it('should throw 502 on API error', async () => {
            // Arrange
            const requestMock = { query: {} };
            fetchSpy.mockResolvedValueOnce({ ok: false, status: 500 });

            // Act
            // Assert
            await expect(
                getMoviesHandler(requestMock, replyMock)
            ).rejects.toThrow('API responded with 500');
            expect(replyMock.status).toHaveBeenCalledWith(502);
        });

        it('should throw 502 when API is down', async () => {
            // Arrange
            const requestMock = { query: {} };
            fetchSpy.mockRejectedValueOnce(new TypeError('fetch failed'));

            // Act
            // Assert
            await expect(
                getMoviesHandler(requestMock, replyMock)
            ).rejects.toThrow('fetch failed');
            expect(replyMock.status).toHaveBeenCalledWith(502);
        });
    });
});