// src/extensions/utils/validate-context.ts
/**
* Validates ExtensionContext has required methods.
* Throws descriptive error if invalid.
*/
function validateContext(ctx) {
	if (ctx === null || ctx === void 0) throw new Error("ExtensionContext is required but was not provided");
	if (typeof ctx !== "object") throw new Error("ExtensionContext must be an object");
	if (typeof ctx["exec"] !== "function") throw new Error("ExtensionContext.exec is required but not a function");
}
export { validateContext as t };
