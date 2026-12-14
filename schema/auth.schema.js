export const loginSchema = {
    body: {
        type: 'object',
        properties: {
            login: {
                type: 'string'
            },
            password: {
                type: 'string'
            }
        }
    }
}