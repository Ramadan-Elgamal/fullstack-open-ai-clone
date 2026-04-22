# ChatGPT Clone (Node.js + Express + OpenAI API)

A full-stack ChatGPT-style web app with a custom chat interface, model selection, multi-chat history, and persistent conversations using browser storage.

## What I Built

This project is a lightweight AI chat application that includes:

- A Node.js + Express backend that proxies requests to the OpenAI Chat Completions API
- A responsive frontend chat UI built with vanilla HTML, CSS, and JavaScript
- Multi-conversation chat history stored in `localStorage`
- Model selection support from the UI
- Error handling for invalid models, empty message arrays, and API/auth failures

## Features

- Real-time chat flow with user and assistant messages
- Multiple chat threads in a sidebar
- Create new chats and delete existing chats
- Automatically generated chat titles based on first message
- Persisted chat sessions across page refreshes
- Persisted selected model preference
- Keyboard UX:
  - `Enter` to send
  - `Shift + Enter` for new line
- Loading indicator while waiting for AI response
- Mobile-friendly sidebar toggle

## Tech Stack

- **Backend:** Node.js, Express, Axios, CORS, dotenv
- **Frontend:** HTML, CSS, JavaScript (no framework)
- **AI API:** OpenAI Chat Completions (`/v1/chat/completions`)

## Project Structure

```text
.
├── package.json
├── server.js
└── public
    ├── index.html
    ├── script.js
    └── style.css
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Create environment variables

Create a `.env` file in the project root:

```env
OPENAI_API_KEY=your_openai_api_key_here
PORT=3000
```

### 3. Run the app

```bash
npm start
```

### 4. Open in browser

```text
http://localhost:3000
```

## API Endpoint

### `POST /api/chat`

Sends conversation messages to OpenAI and returns the assistant reply.

Request body:

```json
{
  "model": "gpt-4o-mini",
  "messages": [{ "role": "user", "content": "Hello!" }]
}
```

Supported models in current implementation:

- `gpt-4o-mini`
- `gpt-4o`
- `gpt-4-turbo`
- `gpt-3.5-turbo`

Success response:

```json
{
  "message": "Assistant reply text"
}
```

## Notes

- Chat history is stored locally in the browser (`localStorage`), not in a database.
- The backend serves static frontend files from the `public` directory.
- This setup keeps your API key on the server side (not exposed in frontend code).

## Scripts

- `npm start` - start server
- `npm run dev` - run server (same as start in current setup)

## Future Improvements

- Stream AI responses token-by-token
- Add Markdown rendering for assistant output
- Add syntax highlighting for code blocks
- Add export/import for chat history
- Add backend database persistence and user authentication
