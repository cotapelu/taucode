import { d as INTERFACE_DECL_REGEX, f as TYPE_DECL_REGEX, i as FUNCTION_DECL_REGEX, n as ENUM_DECL_REGEX, p as VAR_DECL_REGEX, r as EXPORT_DECL_REGEX, t as CLASS_DECL_REGEX, u as IMPORT_DECL_REGEX } from "./analyze-core-BTEM5yeb.mjs";
// src/extensions/capability-system/plugins/codebase/capabilities/analyze-parsing.ts
/**
* codebase.analyze parsing helpers.
*
* Extracted from analyze.ts to satisfy quality gate
* (max-lines-per-function: 20).
*/
function processNamedGroup(namedGroup) {
	const namedStr = namedGroup.slice(1, -1).trim();
	if (namedStr) {
		const namedImports = namedStr.split(",").map((p) => p.trim()).map((p) => {
			const [name, alias] = p.split(/\s+as\s+/);
			return alias ?? name ?? "";
		});
		return {
			importClause: `{ ${namedStr} }`,
			namedImports
		};
	}
	return {
		importClause: "",
		namedImports: []
	};
}
function tryParseImport(_lineNum, line, imports) {
	const importMatch = line.match(IMPORT_DECL_REGEX);
	if (!importMatch) return false;
	const { importClause, namedImports } = buildImportInfo(importMatch);
	imports.push({
		moduleSpecifier: importMatch[5] ?? "",
		importClause,
		namedImports
	});
	return true;
}
function buildImportInfo(m) {
	if (m[1]) return { importClause: `* as ${m[2]}` };
	if (m[3]) return processNamedGroup(m[3]);
	if (m[4]) return {
		importClause: m[4],
		namedImports: []
	};
	return {
		importClause: "",
		namedImports: []
	};
}
function handleDefaultClassExport(_lineNum, line, exports, symbols) {
	const m = line.match(/^\s*export\s+default\s+class\s+(\w+)/);
	if (m) {
		symbols.push({
			name: m[1] ?? "",
			kind: "class",
			line: _lineNum
		});
		exports.push({
			type: "default",
			name: m[1] ?? ""
		});
		return true;
	}
	return false;
}
function handleDefaultInterfaceExport(_lineNum, line, exports, symbols) {
	const m = line.match(/^\s*export\s+default\s+interface\s+(\w+)/);
	if (m) {
		symbols.push({
			name: m[1] ?? "",
			kind: "interface",
			line: _lineNum
		});
		exports.push({
			type: "default",
			name: m[1] ?? ""
		});
		return true;
	}
	return false;
}
function handleDefaultTypeExport(_lineNum, line, exports, symbols) {
	const m = line.match(/^\s*export\s+default\s+type\s+(\w+)\s*=/);
	if (m) {
		symbols.push({
			name: m[1] ?? "",
			kind: "type",
			line: _lineNum
		});
		exports.push({
			type: "default",
			name: m[1] ?? ""
		});
		return true;
	}
	return false;
}
function handleDefaultFunctionExport(_lineNum, line, exports, symbols) {
	const m = line.match(/^\s*export\s+default\s+function\s+(\w+)\s*\(/);
	if (m) {
		symbols.push({
			name: m[1] ?? "",
			kind: "function",
			line: _lineNum
		});
		exports.push({
			type: "default",
			name: m[1] ?? ""
		});
		return true;
	}
	return false;
}
function handleDefaultVarExport(_lineNum, line, exports, symbols) {
	const m = line.match(/^\s*export\s+default\s+(const|let|var)\s+(\w+)/);
	if (m) {
		symbols.push({
			name: m[2] ?? "",
			kind: "variable",
			line: _lineNum
		});
		exports.push({
			type: "default",
			name: m[2] ?? ""
		});
		return true;
	}
	return false;
}
function handleNamedTypeExport(_lineNum, line, exports, symbols) {
	const m = line.match(/^\s*export\s+type\s+(\w+)\s*=/);
	if (m) {
		symbols.push({
			name: m[1] ?? "",
			kind: "type",
			line: _lineNum
		});
		exports.push({
			type: "named",
			name: m[1] ?? ""
		});
		return true;
	}
	return false;
}
function handleNamedInterfaceExport(_lineNum, line, exports, symbols) {
	const m = line.match(/^\s*export\s+interface\s+(\w+)/);
	if (m) {
		symbols.push({
			name: m[1] ?? "",
			kind: "interface",
			line: _lineNum
		});
		exports.push({
			type: "named",
			name: m[1] ?? ""
		});
		return true;
	}
	return false;
}
function handleOtherExports(_lineNum, line, exports, _symbols) {
	const exportMatch = line.match(EXPORT_DECL_REGEX);
	if (!exportMatch) return false;
	const [, starFrom, namedGroup, exportName, asAlias1, aliasName, defaultName] = exportMatch;
	if (starFrom) exports.push({
		type: "named",
		name: "*"
	});
	else if (namedGroup) addNamedGroupExports(namedGroup, exports);
	else if (exportName) exports.push({
		type: "named",
		name: exportName,
		...asAlias1 && aliasName ? { aliases: [aliasName] } : {}
	});
	else if (defaultName) exports.push({
		type: "default",
		name: defaultName
	});
	return true;
}
function addNamedGroupExports(namedGroup, exports) {
	const namedStr = namedGroup.slice(1, -1).trim();
	if (!namedStr) return;
	for (const p of namedStr.split(",").map((p) => p.trim())) {
		const parts = p.split(/\s+as\s+/);
		if (parts.length > 1) exports.push({
			type: "named",
			name: parts[0] ?? "",
			aliases: [parts[1] ?? ""]
		});
		else exports.push({
			type: "named",
			name: parts[0] ?? ""
		});
	}
}
function handleFunctionSymbol(_lineNum, line, symbols) {
	const m = line.match(FUNCTION_DECL_REGEX);
	if (m) {
		symbols.push({
			name: m[1] ?? "",
			kind: "function",
			line: _lineNum
		});
		return true;
	}
	return false;
}
function handleClassSymbol(_lineNum, line, symbols) {
	const m = line.match(CLASS_DECL_REGEX);
	if (m) {
		symbols.push({
			name: m[1] ?? "",
			kind: "class",
			line: _lineNum
		});
		return true;
	}
	return false;
}
function handleInterfaceSymbol(_lineNum, line, symbols) {
	const m = line.match(INTERFACE_DECL_REGEX);
	if (m) {
		symbols.push({
			name: m[1] ?? "",
			kind: "interface",
			line: _lineNum
		});
		return true;
	}
	return false;
}
function handleTypeSymbol(_lineNum, line, symbols) {
	const m = line.match(TYPE_DECL_REGEX);
	if (m) {
		symbols.push({
			name: m[1] ?? "",
			kind: "type",
			line: _lineNum
		});
		return true;
	}
	return false;
}
function handleVariableSymbol(_lineNum, line, symbols) {
	const m = line.match(VAR_DECL_REGEX);
	if (m) {
		symbols.push({
			name: m[1] ?? "",
			kind: "variable",
			line: _lineNum
		});
		return true;
	}
	return false;
}
function handleEnumSymbol(_lineNum, line, symbols) {
	const m = line.match(ENUM_DECL_REGEX);
	if (m) {
		symbols.push({
			name: m[1] ?? "",
			kind: "enum",
			line: _lineNum
		});
		return true;
	}
	return false;
}
function tryParseExport(_lineNum, line, exports, symbols) {
	if (handleDefaultClassExport(_lineNum, line, exports, symbols)) return true;
	if (handleDefaultInterfaceExport(_lineNum, line, exports, symbols)) return true;
	if (handleDefaultTypeExport(_lineNum, line, exports, symbols)) return true;
	if (handleDefaultFunctionExport(_lineNum, line, exports, symbols)) return true;
	if (handleDefaultVarExport(_lineNum, line, exports, symbols)) return true;
	if (handleNamedTypeExport(_lineNum, line, exports, symbols)) return true;
	if (handleNamedInterfaceExport(_lineNum, line, exports, symbols)) return true;
	if (handleOtherExports(_lineNum, line, exports, symbols)) return true;
	return false;
}
function tryParseSymbol(_lineNum, line, symbols) {
	if (handleFunctionSymbol(_lineNum, line, symbols)) return true;
	if (handleClassSymbol(_lineNum, line, symbols)) return true;
	if (handleInterfaceSymbol(_lineNum, line, symbols)) return true;
	if (handleTypeSymbol(_lineNum, line, symbols)) return true;
	if (handleVariableSymbol(_lineNum, line, symbols)) return true;
	if (handleEnumSymbol(_lineNum, line, symbols)) return true;
	return false;
}
export { tryParseImport as _, handleDefaultTypeExport as a, handleFunctionSymbol as c, handleNamedTypeExport as d, handleOtherExports as f, tryParseExport as g, processNamedGroup as h, handleDefaultInterfaceExport as i, handleInterfaceSymbol as l, handleVariableSymbol as m, handleDefaultClassExport as n, handleDefaultVarExport as o, handleTypeSymbol as p, handleDefaultFunctionExport as r, handleEnumSymbol as s, handleClassSymbol as t, handleNamedInterfaceExport as u, tryParseSymbol as v };
