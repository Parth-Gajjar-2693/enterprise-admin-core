# NSTACK SOFTECH Admin Demo

## Admin demo

The application opens on the NSTACK SOFTECH demo administrator sign-in. Use these UI-only credentials:

- Email: `admin@nstacksoftech.com`
- Password: `Nstack@123`

After signing in, use the branded workspace sidebar to explore the business modules. Select **Configuration Showcase** to open the reusable core-template showcase. The workspace uses local sample data and does not require an API.

Users, companies, departments, branches, roles, permissions, and notifications support create, edit, and delete actions in the demo. These changes remain in client-side state and reset when the page is reloaded. System roles, the signed-in administrator, and the primary company are protected from deletion.

## Workspace module registry

Workspace modules are declared in `src/modules/manifests.ts`. Each manifest defines an ID, version, route, navigation entry, dependencies, permissions, and optional setting definitions. The app shell builds the workspace sidebar and resolves `/workspace/...` paths from the registry.

Choose which modules a product enables in `src/config/app.config.ts` under `enabledModules`. Dependencies are enabled automatically. Module page renderers are registered in `src/modules/workspaceRegistry.tsx`; the current demo modules continue to use the existing `BusinessModulesShowcase`, while new modules can provide their own page component without changing the app shell or sidebar.

Module permissions currently control workspace navigation and route access in the UI. They are not a substitute for API-side authorization. Setting definitions are manifest metadata only; persistence and a settings editor are not implemented yet.

Start the development server with `npm run dev`.

Built with React, TypeScript, and Vite.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```
