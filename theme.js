export const themeColors = {light: '#ffffff', dark: '#0f0f11'};

/** Bind once, after the sidebar is in the document. System mode follows CSS color-scheme. */
export function installTheme(key) {
	function savedTheme() {
		try {
			const theme = localStorage.getItem(key);
			return theme === 'light' || theme === 'dark' ? theme : 'system';
		} catch {
			return 'system';
		}
	}

	const buttons = document.querySelectorAll('.themeSwitch button');
	function applyTheme(theme) {
		const root = document.documentElement;
		if (theme === 'system') root.removeAttribute('data-theme');
		else root.setAttribute('data-theme', theme);
		for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
			const scheme = /dark/.test(meta.getAttribute('media')) ? 'dark' : 'light';
			meta.setAttribute('content', themeColors[theme === 'system' ? scheme : theme]);
		}
		for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.pick === theme));
	}

	function setTheme(theme) {
		try {
			if (theme === 'system') localStorage.removeItem(key);
			else localStorage.setItem(key, theme);
		} catch {
			// A choice still works for the open page when storage is disabled.
		}
		applyTheme(theme);
	}

	applyTheme(savedTheme());
	for (const button of buttons) button.addEventListener('click', () => setTheme(button.dataset.pick));
	addEventListener('storage', event => {
		if (event.key === key || event.key === null) applyTheme(savedTheme());
	});
	return {savedTheme, applyTheme, setTheme};
}
