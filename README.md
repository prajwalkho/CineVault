# CineVault

CineVault is a responsive movie and web-series discovery site built with plain HTML, CSS, and browser JavaScript. It is a static website: there is no build step, server code, framework, or database. Open `index.html` with VS Code Live Server, or publish this folder to GitHub Pages or Vercel.

## What's included

- Cinematic featured-title area, trending shelf, recommendations catalogue, series shelf, latest additions, and a personal watchlist.
- Search by title, genre, or description; filter by movie/series, genre, and release year; sort by featured, rating, newest, or title.
- A details page for every catalogue entry, with backdrop, poster, description, rating, genres, runtime or season count, cast, and director.
- Watchlist saved in browser `localStorage` and retained after refresh.
- Responsive mobile navigation, keyboard `/` shortcut to search, empty states, loading indicator, notifications, and graceful artwork fallbacks.
- Newsletter form with front-end validation. It intentionally does not collect or transmit an email address.

## Run locally

1. Open this folder in VS Code.
2. Start **Live Server** from `index.html`.
3. Browse the site at the local address opened by VS Code.

You can also open `index.html` directly in a modern browser. Live Server is recommended for consistent static-file behavior.

## Publish

### GitHub Pages

Push the project folder to a repository, then select the branch and root folder under **Settings → Pages**. The site has no build command; publish the repository root.

### Vercel

Import the repository and use the **Other** framework preset. Leave the build command empty and set the output directory to `.` (the project root).

## Catalogue and artwork

The catalogue is in `js/movies.js` as `window.CINEVAULT_TITLES`. Most entries are fictional demonstration content. The Ramayana entry uses the poster provided with this project and the YouTube link supplied by the user. Other poster and backdrop URLs currently reference Unsplash-hosted photography, so a network connection is needed to see that sample artwork. Replace those URLs with your own licensed local images if you want an offline or fully self-contained deployment. Store local art in `images/posters/` and `images/backdrops/` and update the relevant `poster` and `backdrop` fields.

## Add an authorized YouTube video

Each sample `youtubeUrl` uses a clearly marked `PLACEHOLDER` ID and is not playable. Replace it with an official video link you are authorized to share, for example:

```js
youtubeUrl: "https://www.youtube.com/watch?v=YOUR_VIDEO_ID"
```

Use a public or unlisted video. Unlisted videos are viewable by people with the link; private videos are only available to invited accounts. CineVault validates the YouTube host and video ID and opens a valid link in a new tab. It does not scrape YouTube or work around its privacy settings. A placeholder or invalid link shows an explanatory message instead of opening a broken page.

To add a catalogue item, copy an object in `js/movies.js`, assign it a unique numeric `id`, and provide `title`, `type` (`movie` or `series`), `poster`, `backdrop`, `description`, `year`, `genre`, `rating`, `duration` (or a `seasons` count), `cast`, `director`, and `youtubeUrl`. Optional flags `featured` and `trending` control the home-page shelves. At least one item should have `featured: true`.

## Files

```text
CineVault/
├── index.html
├── movie.html
├── css/style.css
├── js/movies.js
├── js/app.js
├── js/movie-details.js
├── images/logo/cinevault.svg
├── images/posters/
├── images/backdrops/
├── images/icons/
└── README.md
```
