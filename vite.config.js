import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'

export default defineConfig({
  plugins: [svelte()],
  // Esta línea es para GitHub Pages: el sitio queda en una subcarpeta
  // (/pokedex-svelte/), así que hay que indicarla. Debe llamarse
  // igual que el repositorio.
  base: '/pokedex-svelte/'
})
