const swaggerJSDoc = require("swagger-jsdoc");

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Event Management API",
            version: "1.0.0",
            description: "REST API for Event Management: Auth, Events, Bookings"
        },
        servers: [
            {
                url: process.env.SERVER_URL || "http://localhost:" + (process.env.PORT || 3000)
            }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT"
                }
            },
            schemas: {
                User: {
                    type: "object",
                    properties: {
                        id: { type: "string" },
                        name: { type: "string" },
                        email: { type: "string" },
                        role: { type: "string", enum: ["user", "admin"] }
                    }
                },
                Event: {
                    type: "object",
                    properties: {
                        id: { type: "string" },
                        title: { type: "string" },
                        description: { type: "string" },
                        date: { type: "string", format: "date-time" },
                        location: { type: "string" },
                        capacity: { type: "integer" },
                        seatsAvailable: { type: "integer" },
                        owner: { type: "string" }
                    }
                },
                Booking: {
                    type: "object",
                    properties: {
                        id: { type: "string" },
                        user: { type: "string" },
                        event: { type: "string" },
                        quantity: { type: "integer" },
                        status: { type: "string", enum: ["confirmed", "cancelled"] }
                    }
                },
                RegisterRequest: {
                    type: "object",
                    required: ["name", "email", "password"],
                    properties: {
                        name: { type: "string" },
                        email: { type: "string" },
                        password: { type: "string" }
                    }
                },
                LoginRequest: {
                    type: "object",
                    required: ["email", "password"],
                    properties: {
                        email: { type: "string" },
                        password: { type: "string" }
                    }
                },
                EventCreateRequest: {
                    type: "object",
                    required: ["title", "date", "location", "capacity"],
                    properties: {
                        title: { type: "string" },
                        description: { type: "string" },
                        date: { type: "string", format: "date-time" },
                        location: { type: "string" },
                        capacity: { type: "integer", minimum: 1 }
                    }
                },
                BookingCreateRequest: {
                    type: "object",
                    required: ["eventId", "quantity"],
                    properties: {
                        eventId: { type: "string" },
                        quantity: { type: "integer", minimum: 1 }
                    }
                },
                ErrorResponse: {
                    type: "object",
                    properties: {
                        message: { type: "string" }
                    }
                }
            }
        },
        security: [{ bearerAuth: [] }]
    },
    apis: []
};

// Programmatically define paths
const paths = {
    "/api/auth/register": {
        post: {
            summary: "Register a new user",
            requestBody: {
                required: true,
                content: { "application/json": { schema: { $ref: "#/components/schemas/RegisterRequest" } } }
            },
            responses: {
                201: { description: "Created", content: { "application/json": { schema: { $ref: "#/components/schemas/User" } } } },
                409: { description: "Conflict", content: { "application/json": { schema: { $ref: "#/components/schemas/ErrorResponse" } } } }
            },
            security: []
        }
    },
    "/api/auth/login": {
        post: {
            summary: "Login",
            requestBody: {
                required: true,
                content: { "application/json": { schema: { $ref: "#/components/schemas/LoginRequest" } } }
            },
            responses: { 200: { description: "OK" } },
            security: []
        }
    },
    "/api/auth/me": { get: { summary: "Current user", responses: { 200: { description: "OK" } } } },
    "/api/auth/forgot-password": {
        post: {
            summary: "Request password reset",
            requestBody: { required: true, content: { "application/json": { schema: { type: "object", properties: { email: { type: "string" } }, required: ["email"] } } } },
            responses: { 200: { description: "OK" } },
            security: []
        }
    },
    "/api/auth/reset-password": {
        post: {
            summary: "Reset password with token",
            requestBody: { required: true, content: { "application/json": { schema: { type: "object", properties: { token: { type: "string" }, password: { type: "string" } }, required: ["token", "password"] } } } },
            responses: { 200: { description: "OK" } },
            security: []
        }
    },
    "/api/auth/change-password": {
        post: {
            summary: "Change password (authenticated)",
            requestBody: { required: true, content: { "application/json": { schema: { type: "object", properties: { currentPassword: { type: "string" }, newPassword: { type: "string" } }, required: ["currentPassword", "newPassword"] } } } },
            responses: { 200: { description: "OK" } }
        }
    },
    "/api/events": {
        get: { summary: "List events", responses: { 200: { description: "OK" } } },
        post: {
            summary: "Create event",
            requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/EventCreateRequest" } } } },
            responses: { 201: { description: "Created" } }
        }
    },
    "/api/events/{id}": {
        get: { summary: "Get event by id", parameters: [{ in: "path", name: "id", required: true }], responses: { 200: { description: "OK" }, 404: { description: "Not found" } } },
        put: { summary: "Update event", parameters: [{ in: "path", name: "id", required: true }], responses: { 200: { description: "OK" } } },
        delete: { summary: "Delete event", parameters: [{ in: "path", name: "id", required: true }], responses: { 204: { description: "No Content" } } }
    },
    "/api/bookings": {
        post: {
            summary: "Create booking",
            requestBody: { required: true, content: { "application/json": { schema: { $ref: "#/components/schemas/BookingCreateRequest" } } } },
            responses: { 201: { description: "Created" } }
        }
    },
    "/api/bookings/{id}/cancel": {
        post: { summary: "Cancel booking", parameters: [{ in: "path", name: "id", required: true }], responses: { 200: { description: "OK" } } }
    },
    "/api/bookings/me": { get: { summary: "My bookings", responses: { 200: { description: "OK" } } } },
    "/api/bookings/event/{eventId}": {
        get: { summary: "Bookings for event (owner/admin)", parameters: [{ in: "path", name: "eventId", required: true }], responses: { 200: { description: "OK" } } }
    }
};

const spec = swaggerJSDoc(options);
spec.paths = paths;

module.exports = { swaggerSpec: spec };


