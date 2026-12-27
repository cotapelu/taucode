import { G as _Object_, tt as _Array_, y as String } from "./script-Dbj0kW9v.mjs";
import "./build-DJtVkVyB.mjs";
// src/extensions/tools/tool-template/another-command.ts
const schema = _Object_({ files: _Array_(String(), { description: "Danh sách file" }) });
async function execute(args, _cwd, _signal, _ctx) {
	await Promise.resolve();
	return {
		stdout: `Another command executed with files: ${args.files.join(", ")}`,
		stderr: "",
		code: 0
	};
}
var another_command_default = {
	schema,
	execute
};
export { execute as n, schema as r, another_command_default as t };
