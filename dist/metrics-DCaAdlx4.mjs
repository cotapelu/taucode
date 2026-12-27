const HTTP_DURATION_BUCKETS = [
	.005,
	.01,
	.025,
	.05,
	.1,
	.25,
	.5,
	1,
	2.5,
	5,
	10
];
/** The bounded placeholder used when a URL cannot be parsed. */
const METRIC_PATH_UNKNOWN = "unknown";
/**
* Reduce a URL to a metric-safe path label.
*
* A raw URL is the worst possible metric label value. `?token=`, `?session=`,
* `#fragment` and `user:password@` all carry unbounded, high-cardinality, and
* frequently secret values, so passing a URL straight through makes the
* registry grow without limit *and* copies credentials into whatever consumes
* the metrics output.
*
* So the query string, the fragment and the userinfo are dropped and only
* `origin + pathname` survives. That does not collapse the remaining
* cardinality from ids embedded in a pathname (`/users/123`), which only the
* owning route template can express — a documented residual, not a hidden one.
*/
function sanitizeMetricPath(raw) {
	let parsed;
	try {
		parsed = new URL(raw);
	} catch {
		return METRIC_PATH_UNKNOWN;
	}
	const path = `${parsed.origin}${parsed.pathname}`;
	return path === parsed.origin ? `${parsed.origin}/` : path;
}
/**
* Counter metric - monotonic counter with labels.
*/
var Counter = class {
	name;
	labelNames;
	values = /* @__PURE__ */ new Map();
	constructor(name, labelNames) {
		this.name = name;
		this.labelNames = labelNames;
	}
	inc(labels, value = 1) {
		const key = this.labelKey(labels);
		const current = this.values.get(key) ?? 0;
		this.values.set(key, current + value);
	}
	/** Current value for the given label set (0 when never incremented). */
	get(labels) {
		return this.values.get(this.labelKey(labels)) ?? 0;
	}
	labelKey(labels) {
		return this.labelNames.map((ln) => labels[ln] ?? "unknown").join("|");
	}
	format() {
		const lines = [];
		lines.push(`# HELP ${this.name} Total count of ${this.name}`);
		lines.push(`# TYPE ${this.name} counter`);
		for (const [key, value] of this.values.entries()) {
			const labelStr = key.split("|").map((v, i) => `${this.labelNames[i]}="${v}"`).join(",");
			lines.push(`${this.name}{${labelStr}} ${value}`);
		}
		lines.push("");
		return lines;
	}
};
/**
* Histogram metric - counts observations into buckets.
*/
var Histogram = class {
	name;
	labelNames;
	buckets;
	counts = /* @__PURE__ */ new Map();
	sums = /* @__PURE__ */ new Map();
	constructor(name, labelNames, buckets) {
		this.name = name;
		this.labelNames = labelNames;
		this.buckets = [...buckets].sort((a, b) => a - b);
	}
	observe(labels, value) {
		const key = this.labelKey(labels);
		const currentCount = this.counts.get(key) ?? 0;
		const currentSum = this.sums.get(key) ?? 0;
		this.counts.set(key, currentCount + 1);
		this.sums.set(key, currentSum + value);
		for (const bucket of this.buckets) {
			if (value > bucket) continue;
			const leKey = this.labelKey(labels, String(bucket));
			const bucketCount = this.counts.get(leKey) ?? 0;
			this.counts.set(leKey, bucketCount + 1);
		}
	}
	/** Series key without `le`; bucket key with it. */
	labelKey(labels, le) {
		const base = this.labelNames.map((ln) => labels[ln] ?? "unknown").join("|");
		return le === void 0 ? base : `${base}|${le}`;
	}
	format() {
		const lines = [];
		lines.push(`# HELP ${this.name} ${this.name}`);
		lines.push(`# TYPE ${this.name} histogram`);
		for (const key of this.sums.keys()) this.pushSeries(lines, key);
		lines.push("");
		return lines;
	}
	/** One label series: its buckets, its +Inf, its sum and count. */
	pushSeries(lines, key) {
		const count = this.counts.get(key) ?? 0;
		const sum = this.sums.get(key) ?? 0;
		const labelStr = this.labelKeyToStr(key);
		const labels = this.labelsFromKey(key);
		for (const bucket of this.buckets) {
			const bucketCount = this.counts.get(this.labelKey(labels, String(bucket))) ?? 0;
			lines.push(`${this.name}_bucket{${labelStr},le="${bucket}"} ${bucketCount}`);
		}
		lines.push(`${this.name}_bucket{${labelStr},le="+Inf"} ${count}`);
		lines.push(`${this.name}_sum{${labelStr}} ${sum}`);
		lines.push(`${this.name}_count{${labelStr}} ${count}`);
	}
	/** `name="value"` pairs for one label key. */
	labelKeyToStr(key) {
		const values = key.split("|");
		return this.labelNames.map((ln, i) => `${ln}="${values[i]}"`).join(",");
	}
	labelsFromKey(key) {
		const result = {};
		const values = key.split("|");
		for (let i = 0; i < this.labelNames.length; i++) {
			const labelName = this.labelNames[i];
			if (labelName !== void 0) result[labelName] = values[i] ?? "unknown";
		}
		return result;
	}
};
/**
* MetricsRegistry manages counters and histograms and renders them in Prometheus text format.
*/
var MetricsRegistry = class {
	counters = /* @__PURE__ */ new Map();
	histograms = /* @__PURE__ */ new Map();
	registerCounter(name, labelNames) {
		const existing = this.counters.get(name);
		if (existing !== void 0) return existing;
		const counter = new Counter(name, labelNames);
		this.counters.set(name, counter);
		return counter;
	}
	registerHistogram(name, labelNames, buckets) {
		const existing = this.histograms.get(name);
		if (existing !== void 0) return existing;
		const histogram = new Histogram(name, labelNames, buckets);
		this.histograms.set(name, histogram);
		return histogram;
	}
	format() {
		const lines = [];
		for (const counter of this.counters.values()) lines.push(...counter.format());
		for (const histogram of this.histograms.values()) lines.push(...histogram.format());
		return lines.join("\n");
	}
};
/**
* Global metrics registry instance.
*/
const metricsRegistry = new MetricsRegistry();
/**
* Counter for total HTTP requests.
*/
const httpRequestsTotal = metricsRegistry.registerCounter("http_requests_total", [
	"method",
	"path",
	"status"
]);
/**
* Histogram for HTTP request duration.
*/
const httpRequestDurationSeconds = metricsRegistry.registerHistogram("http_request_duration_seconds", [
	"method",
	"path",
	"status"
], HTTP_DURATION_BUCKETS);
/**
* Counter for errors.
*/
const errorsTotal = metricsRegistry.registerCounter("errors_total", ["type", "component"]);
/**
* Record an HTTP request for metrics.
*/
function recordHttpRequest(params) {
	const path = sanitizeMetricPath(params.path);
	httpRequestsTotal.inc({
		method: params.method,
		path,
		status: String(params.status)
	});
	httpRequestDurationSeconds.observe({
		method: params.method,
		path,
		status: String(params.status)
	}, params.durationMs / 1e3);
}
/**
* Record an error for metrics.
*/
function recordError(params) {
	errorsTotal.inc({
		type: params.type,
		component: params.component
	});
}
/**
* Format all metrics in Prometheus text format.
*/
function formatMetrics() {
	return metricsRegistry.format();
}
export { formatMetrics as a, metricsRegistry as c, sanitizeMetricPath as d, errorsTotal as i, recordError as l, METRIC_PATH_UNKNOWN as n, httpRequestDurationSeconds as o, MetricsRegistry as r, httpRequestsTotal as s, HTTP_DURATION_BUCKETS as t, recordHttpRequest as u };
