import {copyFileSync, mkdirSync, readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {themeColors} from './theme.js';

const source = path => new URL(path, import.meta.url);
const read = path => readFileSync(source(path), 'utf8').trimEnd();

/** Place this before app-specific CSS. All URLs are relative to the site's root stylesheet. */
export const stylesheet = readdirSync(source('styles/'))
	.filter(file => file.endsWith('.css'))
	.sort()
	.map(file => `/* @riccetn/shared-ui/styles/${file} */\n${read('styles/' + file)}\n`)
	.join('\n');

export const themeSwitch = read('theme-switch.html');

/** Apply the saved choice before paint, even if the main module is still loading. */
export function themeHead(key) {
	if (!/^[\w.-]+$/.test(key)) throw new Error('Invalid theme storage key');
	return `<meta name="theme-color" content="${themeColors.light}" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="${themeColors.dark}" media="(prefers-color-scheme: dark)">
<script>
	try {
		const theme = localStorage.getItem('${key}');
		if (theme === 'light' || theme === 'dark') {
			document.documentElement.setAttribute('data-theme', theme);
			for (const meta of document.querySelectorAll('meta[name="theme-color"]'))
				meta.setAttribute('content', theme === 'dark' ? '${themeColors.dark}' : '${themeColors.light}');
		}
	} catch {}
</script>`;
}

/** Keep scripts and fonts on the app's origin, including when hosted under a subpath. */
export function copyAssets(site) {
	const fonts = join(site, 'fonts');
	mkdirSync(fonts, {recursive: true});
	for (const file of readdirSync(source('fonts/'))) {
		if (file.endsWith('.woff2') || file.endsWith('-OFL.txt'))
			copyFileSync(source('fonts/' + file), join(fonts, file));
	}
	copyFileSync(source('theme.js'), join(site, 'shared-ui.js'));
}
