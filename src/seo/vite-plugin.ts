import type { Plugin } from 'vite';
import { resolve } from 'node:path';
import { writeSeoOutput } from './prerender.ts';

export function cougarSeoPlugin(): Plugin {
	let outDir = 'dist';
	return {
		name: 'cougarcalc-seo',
		apply: 'build',
		configResolved(config) {
			outDir = resolve(config.root, config.build.outDir);
		},
		closeBundle: {
			sequential: true,
			order: 'post',
			handler() {
				writeSeoOutput(outDir);
			},
		},
	};
}
