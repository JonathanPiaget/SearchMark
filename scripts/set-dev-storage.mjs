// Writes a JSON object into the extension's local storage, in the Chrome that `just chrome` launched.
const DEVTOOLS = 'http://127.0.0.1:9222';

const values = JSON.parse(process.argv[2] ?? '');

const targets = await fetch(`${DEVTOOLS}/json`)
	.then((response) => response.json())
	.catch(() => {
		throw new Error(`No Chrome on ${DEVTOOLS}: start it with "just chrome"`);
	});
const worker = targets.find(
	(target) =>
		target.type === 'service_worker' &&
		target.url.startsWith('chrome-extension://'),
);
if (!worker) {
	throw new Error(
		'The extension has no running service worker: open its popup once, then retry',
	);
}

const socket = new WebSocket(worker.webSocketDebuggerUrl);
socket.onopen = () =>
	socket.send(
		JSON.stringify({
			id: 1,
			method: 'Runtime.evaluate',
			params: {
				awaitPromise: true,
				expression: `chrome.storage.local.set(${JSON.stringify(values)})`,
			},
		}),
	);
socket.onmessage = ({ data }) => {
	const answer = JSON.parse(data);
	if (answer.id !== 1) return;
	socket.close();
	const failure = answer.error ?? answer.result.exceptionDetails;
	if (failure) throw new Error(JSON.stringify(failure));
	console.log('Stored', values);
};
