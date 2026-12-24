import assert from 'node:assert/strict';
import {mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {runInNewContext} from 'node:vm';
import {copyAssets, stylesheet, themeHead, themeSwitch} from '../index.js';
import {installTheme, themeColors} from '../theme.js';

test('the stylesheet resolves locally and the browser colors match its palette', t => {
	const site = mkdtempSync(join(tmpdir(), 'shared-ui-'));
	t.after(() => rmSync(site, {recursive: true, force: true}));
	copyAssets(site);
	assert.ok(stylesheet.includes(`--bg: light-dark(${themeColors.light}, ${themeColors.dark})`));
	const urls = [...stylesheet.matchAll(/url\('([^']+)'\)/g)].map(match => match[1]);
	assert.equal(urls.length, 4);
	for (const url of urls) assert.equal(readFileSync(join(site, url)).toString('ascii', 0, 4), 'wOF2');
	for (const font of ['Archivo', 'Inter'])
		assert.match(readFileSync(join(site, 'fonts', font + '-OFL.txt'), 'utf8'), /SIL OPEN FONT LICENSE/i);
	assert.deepEqual(readFileSync(join(site, 'shared-ui.js')), readFileSync(new URL('../theme.js', import.meta.url)));
});

test('the head applies only valid preferences and tolerates blocked storage', () => {
	const script = themeHead('test-theme').match(/<script>([\s\S]*)<\/script>/)[1];
	for (const value of ['light', 'dark', 'invalid', null, undefined]) {
		const attrs = {};
		const document = {
			documentElement: {setAttribute: (key, value) => (attrs[key] = value)},
			querySelectorAll: () => [],
		};
		const localStorage = value === undefined ? undefined : {getItem: key => key === 'test-theme' && value};
		runInNewContext(script, {document, localStorage});
		assert.equal(attrs['data-theme'], value === 'light' || value === 'dark' ? value : undefined);
	}
});

test('the switch works without storage and keeps just one button pressed', () => {
	const buttons = [...themeSwitch.matchAll(/data-pick="(\w+)"/g)].map(([, pick]) => ({
		dataset: {pick},
		addEventListener(event, listener) {
			this[event] = listener;
		},
		setAttribute(name, value) {
			this[name] = value;
		},
	}));
	const root = {
		setAttribute(name, value) {
			this[name] = value;
		},
		removeAttribute(name) {
			delete this[name];
		},
	};
	const context = {
		document: {
			documentElement: root,
			querySelectorAll: selector => (selector === '.themeSwitch button' ? buttons : []),
		},
		addEventListener: () => {},
		themeColors,
	};
	runInNewContext(`(${installTheme})('test-theme')`, context);
	assert.deepEqual(
		buttons.map(b => b.dataset.pick),
		['system', 'light', 'dark'],
	);
	for (const button of buttons.reverse()) {
		button.click();
		assert.deepEqual(
			buttons.filter(b => b['aria-pressed'] === 'true'),
			[button],
		);
		assert.equal(root['data-theme'], button.dataset.pick === 'system' ? undefined : button.dataset.pick);
	}
});
