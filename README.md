# Flappy Bird

A tiny, responsive arcade game that runs in any modern browser—no build step or dependencies required.

## Play

Open [the live game](https://shuttlerocket.github.io/flappy-bird-game/) after GitHub Pages finishes its first deployment, or open `index.html` locally.

Press **Space**, **↑**, or click/tap the game to flap. Fly through the pipes to score; the best score is saved in your browser.

## Run locally

Open `index.html` directly, or serve this folder with any static file server, for example:

```sh
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy

For the first deployment, enable **Settings → Pages → Build and deployment → Source: GitHub Actions**. The workflow in `.github/workflows/pages.yml` then publishes the site on every push to `main`.
