# Junubone Kitchenware

A responsive kitchenware storefront for Juba, South Sudan. Built with TanStack Start, React, TypeScript, Tailwind CSS, Shopify Storefront API, and Zustand. Product prices automatically use the store's configured currency and are confirmed at checkout.

## Local development

```sh
bun install
bun run dev
```

The storefront uses the connected Shopify development store for its real product catalog, cart, and checkout. The Storefront access token in `src/lib/shopify.ts` is a public browser token, not an admin secret.

## Send to GitHub

In Lovable, open **Project Settings → Git**, choose GitHub, and connect the project. Lovable creates a private repository and keeps it synchronized in both directions. You can then clone it normally:

Connecting GitHub is an owner/admin action in Lovable, not a command in this app. If already connected, check the sync status in **Project Settings → Git**; saved changes sync to the selected branch automatically.

```sh
git clone <your-repository-url>
cd <repository-name>
bun install
bun run dev
```

### Push from your own computer

If you would rather create the repository yourself on github.com (an empty one, with no README), run these from the downloaded folder:

```sh
git init
git add .
git commit -m "Junubone Kitchenware storefront"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repository>.git
git push -u origin main
```

This uploads the code once. It does not create the two-way sync that Lovable's Git settings provide, so later edits made in Lovable will not appear in the repository until you connect the project there.

Do not commit private Shopify admin credentials. No admin credentials are needed for this storefront.

## Deploy to Vercel

The included `vercel.json` explicitly selects the `tanstack-start` framework. TanStack Start's Nitro integration supplies the production output.

1. Push or sync this project to GitHub.
2. In Vercel, choose **Add New → Project** and import that repository.
3. Keep the detected **TanStack Start** framework settings and deploy. The build command is `bun run build` (or `npm run build`).
4. Add any future private environment variables in Vercel under **Settings → Environment Variables**. Do not give private values a `VITE_` prefix.

See the [TanStack Start hosting guide](https://tanstack.com/start/latest/docs/framework/react/guide/hosting) and [Vercel's TanStack Start guide](https://vercel.com/docs/frameworks/tanstack-start) for custom domains, previews, and deployment details.

### Push to Vercel from the code

The code includes commands for deploying directly from your own computer, without installing the Vercel CLI globally. Run these from the cloned repository:

```sh
bun install
bun run vercel:login
bun run vercel:link
bun run vercel:deploy
```

The login and link commands let you choose your Vercel account and project. `vercel:deploy` uploads the current local code and creates a preview deployment; it does not update the production site. After checking that preview, push to production explicitly:

```sh
bun run vercel:deploy:prod
```

These commands require your Vercel account access and an internet connection. Keep the generated `.vercel` folder and private tokens out of Git; never put deployment credentials in storefront code. No deployment is triggered merely by opening the store.

Alternatively, import the connected GitHub repository into Vercel once. Vercel's Git integration can then deploy subsequent pushes automatically, according to the production branch configured in Vercel. Lovable publishing and Vercel deployment are separate.

Command reference: [Vercel CLI deployment](https://vercel.com/docs/cli/deploy), [linking a project](https://vercel.com/docs/projects/deploy-from-cli), and [login](https://vercel.com/docs/cli/login).

## Checks

```sh
bun run test
```

## Store operations

Products are Active and published to the Lovable sales channel. New products added directly in Shopify must also be Active and published to that channel to appear here.

The new South Sudan development store currently uses SSP. The storefront automatically follows Shopify's currency setting; USD can be selected in Shopify after the store is claimed.
