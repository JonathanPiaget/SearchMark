import { createInMemoryBrowser } from './inMemoryBrowser';
import { startPrototypeScope } from './prototypeScope';

type PopupWindow = Window & typeof globalThis;

const POPUP_PATH = '/demo';
const POPUP_URL = `${POPUP_PATH}/popup.html`;
// the popup's own width plus the gap the stylesheet leaves on each side
const POPUP_SPACE = 450 + 2 * 8;
const NOTIFICATION_MS = 4000;

export const need = <T extends HTMLElement>(
	root: ParentNode,
	selector: string,
): T => {
	const element = root.querySelector<T>(selector);
	if (!element) throw new Error(`No ${selector} in the fake browser`);
	return element;
};

// the popup mirrors its theme and flags in localStorage for its first paint: they must not outlive the sample state
const forgetPopupCache = () => {
	for (const key of Object.keys(localStorage)) {
		if (key.startsWith('searchmark_')) localStorage.removeItem(key);
	}
};

const createNotification = (element: HTMLElement) => {
	let timer: number | undefined;
	const clear = () => {
		window.clearTimeout(timer);
		element.textContent = '';
	};
	const show = (message: string) => {
		clear();
		element.textContent = message;
		timer = window.setTimeout(clear, NOTIFICATION_MS);
	};
	return { show, clear };
};

const popupElementUnder = (frame: HTMLIFrameElement, event: MouseEvent) => {
	const box = frame.getBoundingClientRect();
	const scale = box.width / frame.offsetWidth;
	return frame.contentDocument?.elementFromPoint(
		(event.clientX - box.left) / scale,
		(event.clientY - box.top) / scale,
	);
};

// Chrome lets a script in an inert iframe take the focus, and the popup focuses its
// folder field. Taking the focus back afterwards leaves that field half-edited.
const silenceWhileInert = (frame: HTMLIFrameElement, popup: PopupWindow) => {
	const { focus } = popup.HTMLElement.prototype;
	popup.HTMLElement.prototype.focus = function (options) {
		if (!frame.inert) focus.call(this, options);
	};
};

export function startFakeBrowser(root: HTMLElement) {
	const frame = need<HTMLIFrameElement>(root, 'iframe');
	const icon = need<HTMLButtonElement>(root, '.extension');
	const viewport = need(root, '.viewport');
	const notification = createNotification(need(root, '.notification'));

	// a new document each time, as a real popup; replace() keeps it out of the page's history
	const loadPopup = () => frame.contentWindow?.location.replace(POPUP_URL);

	const close = () => {
		const hadFocus = document.activeElement === frame;
		frame.hidden = true;
		icon.setAttribute('aria-expanded', 'false');
		if (hadFocus) icon.focus();
	};

	const open = () => {
		frame.inert = false;
		frame.hidden = false;
		icon.setAttribute('aria-expanded', 'true');
		loadPopup();
	};

	// The popup is shown at page load but inert, so it does not take the keyboard
	// from the page. The click that wakes it is passed on to what it landed on.
	const wake = (event: MouseEvent) => {
		if (!frame.inert || frame.hidden) return;
		frame.inert = false;
		const target = popupElementUnder(frame, event);
		if (!target) return;
		frame.contentWindow?.focus();
		target.closest<HTMLElement>('a, button, input, [tabindex]')?.focus();
		target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
	};

	const closeOnEscape = (event: KeyboardEvent) => {
		if (event.key === 'Escape' && !event.defaultPrevented) close();
	};

	const fitPopup = () => {
		const scale = Math.min(1, viewport.clientWidth / POPUP_SPACE);
		root.style.setProperty('--popup-scale', String(scale));
	};

	const demo = createInMemoryBrowser({
		language: document.documentElement.lang,
		popupPath: POPUP_PATH,
		onNotify: notification.show,
		onClose: close,
	});
	// PROTOTYPE (plan step 3b): the ?scheme= switch also sets the popup's theme
	const applyPrototypeScheme = () => {
		const { scheme } = document.documentElement.dataset;
		if (scheme === 'light' || scheme === 'dark')
			demo.browser.storage.local.set({ searchmark_theme: scheme });
	};
	// the popup document reaches it through `parent.searchmarkDemo`
	const attach = (popup: PopupWindow) => {
		demo.attach(popup);
		silenceWhileInert(frame, popup);
	};
	Object.assign(window, { searchmarkDemo: { attach } });

	const reset = () => {
		demo.reset();
		forgetPopupCache();
		applyPrototypeScheme();
		notification.clear();
		open();
	};

	icon.addEventListener('click', () =>
		frame.hidden || frame.inert ? open() : close(),
	);
	need(root, '.reset').addEventListener('click', reset);
	viewport.addEventListener('click', wake);
	frame.addEventListener('load', () =>
		frame.contentWindow?.addEventListener('keydown', closeOnEscape),
	);
	// the toolbar is as wide as the viewport, and its height does not follow the scale
	new ResizeObserver(fitPopup).observe(need(root, '.toolbar'));

	forgetPopupCache();
	applyPrototypeScheme();
	// PROTOTYPE (plan step 3d)
	startPrototypeScope({ root, frame, icon, demo, close });
	loadPopup();
}
