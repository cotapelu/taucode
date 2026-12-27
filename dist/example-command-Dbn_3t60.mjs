import { G as _Object_, y as String } from "./script-Dbj0kW9v.mjs";
import "./build-DJtVkVyB.mjs";
// src/extensions/tools/tool-template/example-command.ts
const schema = _Object_({ input: String({ description: "Đường dẫn file đầu vào" }) });
async function execute(args, _cwd, _signal, _ctx) {
	await Promise.resolve();
	return {
		stdout: `Example command executed with input: ${args.input}`,
		stderr: "",
		code: 0
	};
}
var example_command_default = {
	schema,
	execute
};
export { execute as n, schema as r, example_command_default as t };
