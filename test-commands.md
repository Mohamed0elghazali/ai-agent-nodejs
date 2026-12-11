```cmd
npm run start:dev
```

```cmd
curl -X POST http://localhost:3000/agent/chat-tools -H "Content-Type: application/json" -d "{\"message\": \"Can you get details for ticket 42?\"}"
```

```cmd
npx nest g module memory
npx nest g service memory --no-spec
```

```cmd
curl -X POST http://localhost:3000/agent/ChatAgentSkills -H "Content-Type: application/json" -d "{\"message\": \"what is my name \", \"session_id\": \"123\"}"
```