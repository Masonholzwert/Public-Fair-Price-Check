// Where people get the Preisotter phone app. Premium is sold ONLY in the app,
// so every Premium note on the website points here.
//
// Set these in Vercel (Project → Settings → Environment Variables) once the
// app is live in the stores. While a link is empty, its store button is hidden
// and the site says the app is coming soon.
export const APP_STORE_URL = process.env.NEXT_PUBLIC_APP_STORE_URL ?? "";
export const PLAY_STORE_URL = process.env.NEXT_PUBLIC_PLAY_STORE_URL ?? "";
