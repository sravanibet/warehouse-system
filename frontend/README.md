# Warehouse Frontend

This is a Create React App frontend for a warehouse system dashboard. If you want the app to be accessible from any device on any network, the correct approach is deployment, not sharing your laptop's local IP address.

## Local Development

In the `frontend` directory, run:

```bash
npm install
npm start
```

This starts the local dev server for testing on your own machine or on the same Wi-Fi network.

## Public Access Recommendation

Use Vercel for a free public deployment. It gives you a hosted URL that works from different Wi-Fi networks, mobile data, and multiple devices.

The project includes [vercel.json](vercel.json) so React Router routes like `/inventory` and `/analytics` work correctly after deployment.

## Deploy To Vercel

1. Push the `frontend` project to GitHub.
2. Create a free account at Vercel.
3. Import the GitHub repository into Vercel.
4. Set the project root to `frontend` if the repo contains other folders.
5. Deploy with these defaults:

```text
Framework Preset: Create React App
Build Command: npm run build
Output Directory: build
```

After deployment, Vercel gives you a public HTTPS URL that anyone can open from any network.

## Scripts

```bash
npm start
npm run build
npm test
```

## Important Limitation

This current app stores data in React state only. That means deployed users can open the site from anywhere, but data is not shared permanently between users or refreshes. If you want all devices to see the same live inventory data, you will also need a backend and database.
