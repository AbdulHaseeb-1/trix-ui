# trix-ui

A small, registry-driven CLI that installs minimal, accessible UI components into your app.

## Install

Use it with npx or install as a dev dependency.

```bash
npx trix-ui init
```

```bash
npm install -D trix-ui
ui init
```

## Quickstart

```bash
npx trix-ui init
npx trix-ui add button card dialog
npx trix-ui add-section hero
npx trix-ui add-wrapper glow-wrapper
npx trix-ui remove button
npx trix-ui remove-section hero
npx trix-ui remove-wrapper glow-wrapper
npx trix-ui list
npx trix-ui list-sections
npx trix-ui list-wrappers
npx trix-ui doctor
```

## Commands

- `ui init` - Creates `components.json`, `components/ui`, `lib/utils.ts`, `styles/globals.css`, and `.ui/lock.json`.
- `ui add <component...>` - Copies templates into `components/ui` and updates `.ui/lock.json`.
- `ui add-section <section...>` - Copies section templates into `components/sections` and updates `.ui/lock.json`.
- `ui add-wrapper <wrapper...>` - Copies wrapper templates into `components/wrappers` and updates `.ui/lock.json`.
- `ui add-composite <composite...>` - Copies composite templates into `components/composites` and updates `.ui/lock.json`.
- `ui remove <component...>` - Removes only files tracked in `.ui/lock.json` (safe by default).
- `ui remove-section <section...>` - Removes only section files tracked in `.ui/lock.json` (safe by default).
- `ui remove-wrapper <wrapper...>` - Removes only wrapper files tracked in `.ui/lock.json` (safe by default).
- `ui list` - Lists registry components.
- `ui list-sections` - Lists registry sections.
- `ui list-wrappers` - Lists registry wrappers.
- `ui doctor` - Checks config, registry, and required files.

## Config (components.json)

```json
{
  "schemaVersion": 1,
  "registry": {
    "type": "bundled"
  },
  "paths": {
    "components": "components/ui",
    "sections": "components/sections",
    "wrappers": "components/wrappers",
    "composites": "components/composites",
    "lib": "lib",
    "utils": "lib/utils.ts",
    "styles": "styles/globals.css"
  },
  "barrel": false
}
```

Notes:
- `registry.type`:
  - `bundled` uses the registry packaged with the CLI (default).
- Set `barrel: true` and run `ui init --barrel` to create `components/ui/index.ts`.

## Registry format

`registry/index.json`:

```json
{
  "version": 1,
  "components": [
    {
      "name": "button",
      "description": "Button with variants and focus ring.",
      "files": [
        {
          "source": "components/ui/button.tsx",
          "target": "{{components}}/button.tsx"
        }
      ],
      "dependencies": {
        "npm": ["clsx", "tailwind-merge"]
      }
    }
  ],
  "sections": [
    {
      "name": "hero",
      "description": "Hero section with headline, bullets, and CTAs.",
      "files": [
        {
          "source": "sections/hero.tsx",
          "target": "{{sections}}/hero.tsx"
        }
      ],
      "dependencies": {
        "local": ["badge", "button"]
      }
    }
  ],
  "wrappers": [
    {
      "name": "glow-wrapper",
      "description": "Glow effect wrapper for highlighting key components.",
      "files": [
        {
          "source": "wrappers/glow-wrapper.tsx",
          "target": "{{wrappers}}/glow-wrapper.tsx"
        }
      ]
    }
  ],
  "composites": [
    {
      "name": "marketing-stack",
      "description": "Composite layout for stacked marketing sections.",
      "files": [
        {
          "source": "composites/marketing-stack.tsx",
          "target": "{{composites}}/marketing-stack.tsx"
        }
      ],
      "dependencies": {
        "local": ["button", "card"]
      }
    }
  ]
}
```

- `source` is relative to `templates/`.
- `target` supports tokens: `{{components}}`, `{{sections}}`, `{{wrappers}}`, `{{composites}}`, `{{lib}}`, `{{styles}}`.
- `dependencies.local` installs registry components before the section, wrapper, or composite.
- `dependencies.npm` are printed after install; you install them manually.

## Add a new component

1. Create a template in `templates/components/ui/<name>.tsx`.
2. Add a registry entry in `registry/index.json`.
3. Run `ui add <name>` in your app.

## Add a new section

1. Create a template in `templates/sections/<name>.tsx`.
2. Add a registry entry in `registry/index.json` under `sections`.
3. Run `ui add-section <name>` in your app.

## Add a new wrapper

1. Create a template in `templates/wrappers/<name>.tsx`.
2. Add a registry entry in `registry/index.json` under `wrappers`.
3. Run `ui add-wrapper <name>` in your app.

## Add a new composite

1. Create a template in `templates/composites/<name>.tsx`.
2. Add a registry entry in `registry/index.json` under `composites`.
3. Run `ui add-composite <name>` in your app.

## Tailwind setup

Add CSS variables in `styles/globals.css` (installed by `ui init`).
In your Tailwind config, map colors to CSS variables, for example:

```ts
export default {
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))"
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))"
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))"
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))"
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))"
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))"
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))"
        }
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)"
      }
    }
  }
}
```

## Troubleshooting

`ui doctor` reports common issues:
- missing `components.json`
- missing `components/ui` directory
- missing `lib/utils.ts` or `styles/globals.css`
- registry load failures
- missing `.ui/lock.json`

## Notes

- Requires Node 18+ for built-in `fetch`.
- Paths are stored in `.ui/lock.json` relative to the project root for Windows/Mac safety.
