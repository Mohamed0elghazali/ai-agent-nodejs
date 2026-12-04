export const getUserTool = {
    type: "function" as const,
    name: "get_user",
    description: "Get user information by user ID.",
    strict: true,
    parameters: {
        type: "object",
        properties: {
            "user_id": {
                type: "integer",
                description: "The user ID",
            }
        },
    },
    required: ["user_id"],
    addtionlProperties: false,
}