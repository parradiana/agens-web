import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { schemaTypes } from './schemas';
import { apiVersion, dataset, projectId } from './lib/sanity/env';

// La consola de consultas (Vision) es una herramienta de desarrollo: no se publica en el panel de producción
const devOnlyPlugins = process.env.NODE_ENV === 'development' ? [visionTool({ defaultApiVersion: apiVersion })] : [];

export default defineConfig({
  basePath: '/es/studio',
  projectId: projectId!,
  dataset,
  schema: { types: schemaTypes },
  plugins: [structureTool(), ...devOnlyPlugins],
});
