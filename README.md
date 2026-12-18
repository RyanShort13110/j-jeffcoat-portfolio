# Jennifer Jordan Jeffcoat — Portfolio

An Astro static portfolio with GSAP motion and a Git-based Pages CMS content layer.

## Local development

Use Node.js 22.12+ (22 LTS recommended).

```sh
npm install
npm run dev
npm run build
npm run preview
```

## Pages CMS

Connect this repository in https://app.pagescms.org/ once pushed. The root `.pages.yml` exposes profile, work, expertise, experience, recommendations and uploads. All four JSON files in `src/data/` are the content source of truth. Do not overwrite them with stale copies after Jennifer starts editing.

Portraits, project images and the approved public résumé can be uploaded in Pages CMS; set their fields in the relevant entry. Empty optional fields are intentionally hidden or use decorative artwork. Only add approved recommendation text, attributed accurately.

## Netlify

Import the GitHub repository. `netlify.toml` configures Node 22, `npm run build`, and `dist`. After a production domain is assigned, add canonical URL, social sharing image and sitemap.

## Before publishing

- Review all draft copy and quantitative claims with Jennifer, particularly the agency account value and client-retention scope.
- Confirm the LinkedIn URL and approved contact method. The supplied résumé is published as-is, including the contact details it contains; confirm future replacements are intended for public download. No LinkedIn screenshot is bundled.
- Review the headshot and résumé, and add approved project assets and recommendation text.
- Review keyboard/mobile behavior, Pages CMS save/rebuild and production build.
- The initial palette uses her written preferences; Pinterest links could not be inspected.
- Fonts are loaded from Google Fonts with system fallbacks; self-host if preferred.
