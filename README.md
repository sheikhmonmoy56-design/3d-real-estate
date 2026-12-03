# ELITE ESTATES — 3D Architectural Real Estate Platform

A full-stack Next.js 16 App Router luxury real estate platform featuring interactive GLB 3D architectural tours, MongoDB + Mongoose persistence, Auth.js v5 authentication, Cloudinary media uploads, and dedicated Client & Admin dashboards.

## Technology Stack

- **Framework**: Next.js 16 (App Router, Cache Components, Proxy routing, Server Components & Server Actions)
- **Language & Styling**: TypeScript, Tailwind CSS v4 (`@tailwindcss/turbopack`), Framer Motion, Lucide React
- **3D Engine**: Three.js, `@react-three/fiber`, `@react-three/drei` (GLB loading, `OrbitControls`, procedural studio lighting, realistic shadows, `ssr: false` dynamic loading, mobile/WebGL fallbacks)
- **Database & Auth**: MongoDB + Mongoose, Auth.js v5 (`next-auth@beta`), `bcryptjs`, `zod`
- **Media Storage**: Cloudinary SDK (`cloudinary`) with validated local fallback for development

## Quick Start

1. Navigate into `my-app`:
   ```bash
   cd my-app
   ```
2. Configure environment variables by copying `.env.example` to `.env.local`:
   - `MONGODB_URI`: MongoDB Atlas or local `mongod` connection string (in local development without `MONGODB_URI`, an automatic local `MongoMemoryServer` instance initializes seamlessly).
   - `AUTH_SECRET`: Cryptographically secure random secret (`npx auth secret`).
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Optional for local dev; required for Cloudinary CDN image uploads in production.
3. Start development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   npm run start
   ```

## Regenerating 3D Architectural GLB Models

To rebuild the binary glTF 2.0 `.glb` files in `public/models/`:

```bash
node scripts/generate-models.mjs
```
