# Jhoremil Cabrillos — React Portfolio

The portfolio uses React functional components and Vite. All portfolio content and interface copy
are stored in JSON files and loaded by the UI. You can update portfolio information without editing
React components.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To create and preview a production build:

```bash
npm run build
npm run preview
```

## Use the portfolio CMS

Start the development server and open `http://localhost:5173/cms.html`. Import the current
`portfolio.json` and `projectDetails.json` from `src/data/`. The CMS lets you add/remove
certifications, edit each certificate’s name, issuer, and image path, and manage projects or
experiences from a visible list. Selecting a project loads its card and detail fields for editing;
you can also add or remove entries. Reorder certificates and project cards by dragging them or
using the up/down buttons; project cards can be reordered within their current page. Both complete
JSON documents remain directly editable.

Download both JSON files after editing and replace the matching files under `src/data/`. Then run
`npm run build` to update the portfolio. The CMS runs entirely in the browser and cannot write
directly into the source folder.
Certificates with an `image` path appear in the Certificates page and open at full size when
selected. Copy certificate images into `public/assets/` and use paths such as
`assets/images/certificates/my-certificate.jpg`.

## Update portfolio content

- **Add or edit project cards:** update `src/data/portfolio.json`. Add the card to the appropriate
  page’s `projects` array and include the matching detail `id`.
- **Add or edit project detail pages:** update `src/data/projectDetails.json`. Each `id` is used by
  the card’s project link. Set `backPath` to `/mechanical`, `/software`, or `/academic`.
- **Add a certificate:** add `{ name, issuer, image }` to the `certificates` array in
  `src/data/portfolio.json`.
- **Update your profile and skills:** edit the `profile` object in `src/data/portfolio.json`.
- **Update homepage and page text:** edit the `home`, `pageContent`, or `ui` objects in
  `src/data/portfolio.json`.
- **Add images or downloadable files:** place them under `public/assets/` and use paths such as
  `assets/images/my-project.png` in the JSON files.
- **Change the design:** edit the CSS variables and styles in `src/styles.css`.

The app uses hash-based routes, so it can be deployed to static hosting without configuring
server-side route fallbacks.
