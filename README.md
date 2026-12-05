# codeatlas

## 1. System & Frontend/Backend Architecture
```mermaid
flowchart LR
    subgraph Clients["Frontend Shells"]
        WEB["Web App<br/>(Vite + React)"]
        DESK["Desktop App<br/>(Go Wails + WebView)"]
        CLI["CLI Client<br/>(Terminal Stream)"]
    end

    subgraph SharedUI["Shared Frontend Package (packages/ui)"]
        UI["React + Tailwind Components<br/>(ChatStream, ToolCard, PromptBox)"]
        RED["SSE Event Reducer<br/>(In-Memory Messages)"]
        TRANS["AgentTransport Interface"]
    end

    subgraph Backend["Backend (Python + FastAPI)"]
        API["POST /agent/stream<br/>(SSE StreamingResponse)"]
        LOOP["Agent Loop<br/>(while step < max_steps)"]
        PROV["LLM Provider Adapter"]
        REG["Tool Registry & Guardrails"]
        TOOLS["Workspace Tools<br/>(read_file, write_file, list_dir, grep)"]
    end

    LLM[("External / Local LLM API")]
    FS[("Local Workspace Files")]

    WEB --> TRANS
    DESK --> TRANS
    UI <--> RED
    RED <--> TRANS

    TRANS -- "HTTP POST + SSE" --> API
    CLI -- "HTTP POST + SSE" --> API

    API --> LOOP
    LOOP <--> PROV
    PROV <--> LLM
    LOOP <--> REG
    REG --> TOOLS
    TOOLS <--> FS
```

## 2. Backend Data Flow (Single Agent Turn)
```mermaid
sequenceDiagram
    autonumber
    actor Client as Web / Desktop / CLI
    participant API as FastAPI (/agent/stream)
    participant AgentLoop as Agent Loop (loop.py)
    participant LLM as LLM Provider
    participant Tools as Workspace Tools

    Client->>API: POST { prompt, messages[], workspace_root }
    API->>AgentLoop: Start async generator (step = 0)
    AgentLoop->>AgentLoop: Append user prompt to messages[]

    loop while step < max_steps
        AgentLoop->>LLM: Stream chat(messages[], tool_schemas)
        loop Streaming chunks
            LLM-->>AgentLoop: Text delta
            AgentLoop-->>Client: SSE event: token { delta }
        end

        alt LLM returns final text (no tool_calls)
            AgentLoop->>AgentLoop: Append assistant reply to messages[]
            AgentLoop-->>Client: SSE event: done { messages[] }
        else LLM requests tool_calls
            AgentLoop-->>Client: SSE event: tool_start { call_id, name, args }
            AgentLoop->>Tools: Execute inside workspace_root (with timeout)
            Tools-->>AgentLoop: Tool output / error string
            AgentLoop->>AgentLoop: Append tool result to messages[]
            AgentLoop-->>Client: SSE event: tool_end { call_id, ok, output }
            Note over AgentLoop: step += 1 and loop back to LLM
        end
    end
```

## 3. Frontend Data Flow (React + Tailwind + Wails)
```mermaid
flowchart TD
    A["User submits prompt in PromptBox"] --> B["Read in-memory messages[] from React State"]
    B --> C["Call transport.streamTurn(req, onEvent)"]
    C --> D["Fetch/SSE Adapter parses 'data: {...}' frames"]

    D --> E{"Event Type?"}
    E -- "token" --> F["Reducer appends delta to active assistant bubble"]
    E -- "tool_start" --> G["Reducer adds running ToolCallCard"]
    E -- "tool_end" --> H["Reducer marks ToolCallCard complete + attaches output"]
    E -- "done" --> I["Reducer commits final messages[] to in-memory state"]
    E -- "error" --> J["Reducer renders inline error banner"]

    F & G & H & I & J --> K["Tailwind UI re-renders ChatStream"]
```
