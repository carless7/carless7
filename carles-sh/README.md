# Astro Starter Kit: Minimal

```sh
npm create astro@latest -- --template minimal
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
├── src/
│   └── pages/
│       └── index.astro
└── package.json
```

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

There's nothing special about `src/components/`, but that's where we like to put any Astro/React/Vue/Svelte/Preact components.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run spotify:login`   | Renew the Spotify refresh token (see below)      |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## 🎵 Renewing the Spotify token

Spotify refresh tokens stop working 180 days after you sign in, and using them does not extend that. When it happens, the Music page says "Spotify isn't answering". To renew:

1. Once only: in the [Spotify dashboard](https://developer.spotify.com/dashboard), open the app's settings and add `http://127.0.0.1:8888/callback` as a redirect URI.
2. Run `npm run spotify:login` and accept in the browser. It saves the new `SPOTIFY_REFRESH_TOKEN` in `.env`.
3. Copy that value to the `carles-sh` Worker in Cloudflare, under **Settings > Variables and Secrets**, and select **Deploy**.

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).
