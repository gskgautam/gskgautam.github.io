# Gautam Siddharth Kashyap · Portfolio

Personal research website, served by GitHub Pages. Plain HTML, CSS and JavaScript with no build step.

Publications are not listed on the site. Visitors are sent to [Google Scholar](https://scholar.google.com/citations?user=p8cdsVoAAAAJ) for the up-to-date list.

## Files

| Path | What it is |
|---|---|
| `index.html` | All page content: education, experience, research interests, honours, reviewing, memberships, certification, contact |
| `styles.css` | Styles, including the day and night themes |
| `app.js` | Theme toggle, journey pins and tour, navigation highlighting |
| `assets/favicon.svg` | Browser tab icon |
| `cv.pdf` | *(add this)* PDF of the CV. The CV button in the bottom bar links here; until it exists, the button links to Google Scholar |

## Editing

Every section is plain HTML in `index.html`. Search for the section name (e.g. `id="honours"`) and edit the list items.

## Previewing locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.
