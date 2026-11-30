# Abdullah Ahmed Bhatti, portfolio

My personal portfolio, built as a small desktop you can poke around in.
Live at https://aab-69.github.io/AAB-portfolio/

Built with React, Vite and Tailwind. It is a static site, so there is no server and no API keys.

## Run it locally

```
npm install
npm run dev
```

Then open http://localhost:3000

## Files you will want to edit

- `src/data/portfolio.ts` has all the text: experience, projects, skills, education, contact.
- `images/new_img.jpeg` is the photo.
- `Abdullah Bhatti - CV.pdf` is the CV behind the download button.

## Deploy

Pushing to `main` builds the site and publishes it with GitHub Actions
(`.github/workflows/deploy.yml`). In the repo settings, under Pages,
the source has to be set to "GitHub Actions".
