# Docs Preview + Page Registry Architecture

## Goal
Introduce a live code preview system that renders executable preview code and a reliable, scalable page registry for docs pages without breaking existing docs content.

## Data Flow
1. Docs page data (docs-data/pages/*.ts) defines blocks, including code-preview blocks.
2. DocsPageContent renders blocks and passes code-preview configuration into DocsCodePreview.
3. DocsCodePreview resolves the preview source:
   - previewCode -> Live preview renderer
   - preview ReactNode -> direct render
   - fallback -> code block
4. DocsLivePreview resolves a named scope from the preview registry and renders with LiveCodeRenderer inside an error boundary.

## Dependencies
- Docs data types: apps/v1/components/docs/docs-data/types.ts
- Docs preview scope registry: apps/v1/components/docs/docs-preview-scopes.ts
- Live renderer: apps/v1/components/live-code-block.tsx
- Preview UI: apps/v1/components/docs/docs-code-preview.tsx

## Failure Points + Fallbacks
- Invalid preview code -> error boundary displays a safe fallback message.
- Missing scope id -> empty scope (preview still renders if code does not require external symbols).
- Runtime errors in preview component -> error boundary catches and renders fallback.
- SSR/CSR mismatch -> preview renderer is client-only and isolated.

## Design Decisions
- Live preview code must be valid JS that returns a component function (no JSX transform at runtime).
- Use a named scope registry for scale and safety; pages reference scope ids instead of importing components ad-hoc.
- Keep code display separate from preview execution to avoid parsing full example snippets.
- Add a page registry to validate uniqueness and provide stable ordering.

## Scalability Notes
- The scope registry is extendable per component category (e.g., ui, forms, data).
- Page registry enforces unique slugs/section ids for predictable routing and TOC generation.

## Manual Checklist
- Open `/docs/button` and toggle Preview/Code to confirm the live preview renders.
- Temporarily set an invalid preview code string to verify the error boundary fallback.
- Remove the scope id to confirm the preview still renders when no external symbols are required.
