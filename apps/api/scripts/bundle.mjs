import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const apiRoot = path.resolve(__dirname, '..');

await build({
  entryPoints: [path.join(apiRoot, 'dist/main.js')],
  bundle: true,
  platform: 'node',
  target: 'node22',
  format: 'cjs',
  outfile: path.join(apiRoot, 'dist/server.cjs'),
  sourcemap: false,
  minify: false,
  external: [
    '@node-rs/argon2',
    '@nestjs/microservices',
    '@nestjs/microservices/*',
    '@nestjs/websockets',
    '@nestjs/websockets/*',
    'cache-manager',
    'class-transformer/storage',
    '@fastify/static',
    'fastify',
    'swagger-ui-dist',
  ],
});
