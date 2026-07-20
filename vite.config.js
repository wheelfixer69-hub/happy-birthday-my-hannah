import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
// https://vitejs.dev/config/
// NOTE: For GitHub Pages, set base to '/<your-repo-name>/'.
// Left as '/' for local testing.
export default defineConfig({
    plugins: [react()],
    base: '/happy-birthday-my-hannah/',
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)),
        },
    },
});
