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

```cmd
docker run --name postgres -e POSTGRES_PASSWORD=password -e POSTGRES_USER=admin -e POSTGRES_DB=ai_agent -p 5432:5432 -d postgres:16-alpine
docker exec -it postgres psql -U admin -d ai_agent
```

```sql
CREATE TABLE conversations (
    id          SERIAL PRIMARY KEY,
    session_id  VARCHAR(255) NOT NULL,
    created_at  TIMESTAMP DEFAULT NOW()
);

CREATE TABLE conversations_messages (
    id                  SERIAL PRIMARY KEY,
    conversations_id    INTEGER NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    payload             JSONB,
    created_at          TIMESTAMP DEFAULT NOW()
);
ALTER TABLE conversations ADD CONSTRAINT unique_session_id UNIQUE (session_id);
```