# Ahammed Favaz — Portfolio

Personal portfolio built with **Next.js 16, React 19, TypeScript, Framer Motion and Lenis**.
Warm editorial design with a Dubai-inspired skyline, smooth scrolling and scroll-driven animations.

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000

## Edit the content

All text (projects, experience, skills, links) lives in **`data/content.ts`**.
Change it there; you don't need to touch the components.
Replace `public/Ahammed_Favaz_K_M_CV.pdf` to update the downloadable CV.

## Deploy on Vercel

1. Push this folder to GitHub.
2. On vercel.com, click **Add New → Project** and import the repo (framework: Next.js, no settings needed).
3. Under **Settings → Domains**, add `ahmdfavaz.online` and follow the DNS steps.

## Static build (optional)

```bash
STATIC_EXPORT=1 npm run build   # plain HTML in /out
```

## Structure

```
app/            layout, page, global styles
components/     one file per section + animation helpers
data/content.ts all portfolio text
public/         CV and static files
```

Animations respect the visitor's "reduce motion" setting.
