import "@earendil-works/pi-coding-agent";
// src/runtime/context.ts
let currentRuntime = null;
/**
* Set the current runtime for the session manager tool.
* Call this after creating the runtime (e.g., in main.ts).
*/
function setCurrentRuntime(runtime) {
	currentRuntime = runtime;
}
/**
* Get the current runtime. Throws if not set.
*/
function getCurrentRuntime() {
	if (currentRuntime === null) throw new Error("Runtime not set. This tool requires an active runtime context. Make sure to call setCurrentRuntime() after creating the runtime.");
	return currentRuntime;
}
/**
* Get the current services from the runtime.
*/
function getCurrentServices() {
	return getCurrentRuntime().services;
}
/**
* Get the resource loader from the current runtime's services.
*/
function getCurrentResourceLoader() {
	return getCurrentServices().resourceLoader;
}
export { getCurrentRuntime as n, setCurrentRuntime as r, getCurrentResourceLoader as t };
