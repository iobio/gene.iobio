// Runs before every vitest spec (see vite.config.mjs). Puts the same library
// globals on window that the app installs at startup.
import '../app/globals/installGlobals.js'
