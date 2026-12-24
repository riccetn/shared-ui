export type Theme = 'system' | 'light' | 'dark';
export const themeColors: Record<'light' | 'dark', string>;
export function installTheme(key: string): {
	savedTheme(): Theme;
	applyTheme(theme: Theme): void;
	setTheme(theme: Theme): void;
};
