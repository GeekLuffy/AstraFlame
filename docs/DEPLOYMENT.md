# Vercel Deployment & Build Configuration Guide
**Project:** AstraFlame Web Platform  
**Target Platform:** Vercel (Edge & Node.js Serverless)

---

## 1. Monorepo Project Settings on Vercel

When importing the repository into Vercel:

| Setting | Value |
|---|---|
| **Framework Preset** | Next.js |
| **Root Directory** | `apps/web` (or root with workspace build) |
| **Build Command** | `npm run build` |
| **Output Directory** | `.next` |
| **Install Command** | `npm install` |

---

## 2. Monorepo Workspace Dependency Resolution

AstraFlame uses npm workspaces (`apps/*`, `packages/*`). For seamless resolution in monorepo CI/CD pipelines:
- Local workspace packages (`@astraflame/shared`, `@astraflame/science`, `@astraflame/game-core`) are pre-linked via root `package.json`.
- Root package hoisting ensures devDependencies like `@types/three` and `@types/pg` are accessible across workspace packages.

---

## 3. Production Build Validation

To verify builds locally prior to deploying:

```bash
# 1. Clean build of the Next.js web application
npm run build --workspace @astraflame/web

# 2. Run unit tests
npm test

# 3. Start local production preview
npm run start --workspace @astraflame/web
```

---

## 4. Performance & Caching

- Static Site Generation (SSG): All 110 core content pages are prerendered at build time.
- 3D Assets: Static 3D GLTF models located in `apps/web/public/models` are served with aggressive immutable cache headers via Next.js static asset routing.
