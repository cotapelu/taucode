// src/extensions/capability-system/plugins/git/capabilities/git-command.ts
/** The message of a thrown value. */
function errorMessage(error) {
	return error instanceof Error ? error.message : String(error);
}
/**
* Reject an identifier that git would parse as an option.
* Throws an `Error` that the capability turns into an error result.
*/
function assertGitIdentifier(label, value) {
	if (value === "") throw new Error(`Invalid ${label}: the value must not be empty`);
	if (value.startsWith("-")) throw new Error(`Invalid ${label}: '${value}' must not start with '-'`);
}
/** Run a git command in the working directory of the context. */
async function runGit(ctx, args) {
	const cwd = ctx.cwd ?? process.cwd();
	const execResult = await ctx.exec?.("git", args, { cwd }) ?? {
		code: 1,
		stdout: "",
		stderr: "exec not available"
	};
	return {
		code: execResult.code,
		stdout: execResult.stdout,
		stderr: execResult.stderr,
		content: [{
			type: "text",
			text: execResult.stdout || execResult.stderr
		}],
		isError: execResult.code !== 0
	};
}
/** The result of a git command that failed. */
function gitFailure(command, stderr, exitCode) {
	return {
		code: exitCode,
		stdout: "",
		stderr,
		content: [{
			type: "text",
			text: `❌ git ${command} failed:\n${stderr}`
		}],
		isError: true,
		details: {
			error: stderr,
			exitCode
		}
	};
}
/** The result of a git command that could not be run at all. */
function gitError(message) {
	return {
		code: 1,
		stdout: "",
		stderr: message,
		content: [{
			type: "text",
			text: `❌ Error: ${message}`
		}],
		isError: true,
		details: { error: message }
	};
}
/** The result of a git command that succeeded. */
function gitSuccess(text, details) {
	return {
		code: 0,
		stdout: text,
		stderr: "",
		content: [{
			type: "text",
			text
		}],
		details,
		isError: false
	};
}
export { gitSuccess as a, gitFailure as i, errorMessage as n, runGit as o, gitError as r, assertGitIdentifier as t };
