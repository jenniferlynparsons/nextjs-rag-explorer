# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Purpose

RAG-powered documentation explorer that answers questions about Next.js docs using local Ollama LLM.

## Development Commands

```bash
npm install          # Install dependencies
npm run dev          # Start development server (http://localhost:3000)
npm run build        # Create production build
npm run start        # Start production server
npm run lint         # Run ESLint
```

## Tech Stack

- Next.js 15 (App Router)

- TypeScript

- Tailwind CSS

- Ollama (Mistral 7B + nomic-embed-text)

- Vercel AI SDK (for streaming)

## Architecture

1. **Ingestion**: Fetch Next.js docs → chunk → embed → store

2. **Retrieval**: User query → embed → find similar chunks

3. **Generation**: Chunks + query → Ollama → stream answer

### App Router Structure
- Uses Next.js 15 App Router with the `app/` directory
- Server components by default; client components are explicitly marked with `'use client'`
- Path aliases configured: `@/*` maps to the project root

### Key Files
- `app/layout.tsx` - Root layout with metadata and global styles
- `app/page.tsx` - Home page (server component)
- `components/ChatInterface.tsx` - Main chat UI component (client component with state management)

### Chat Interface Component
Located in `components/ChatInterface.tsx:12-103`, this is a client component that manages:
- Message state with `Message` interface (id, text, sender, timestamp)
- Form submission and input handling
- **Important**: Chat logic at `components/ChatInterface.tsx:38` is stubbed with a TODO comment - messages are added to state but no assistant response is generated yet

### Styling
- Tailwind CSS configured in `tailwind.config.ts`
- Global styles in `app/globals.css`
- Responsive design with mobile-first approach

## TypeScript Configuration

The `tsconfig.json` uses strict mode with all strict flags enabled. Path resolution is configured for `@/*` imports pointing to the project root.

## Coding Conventions

- Use TypeScript for all files

- Prefer Server Components unless interactivity needed

- API routes return streaming responses

- Keep components focused and small