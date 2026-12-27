// src/extensions/providers/models/custom-models.generated.ts
const CUSTOM_MODELS = { "kilo": {
	"aion-labs/aion-2.0": {
		id: "aion-labs/aion-2.0",
		name: "AionLabs: Aion-2.0",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .8,
			output: 1.6,
			cacheRead: .2,
			cacheWrite: 0
		},
		contextWindow: 131072,
		maxTokens: 32768
	},
	"aion-labs/aion-3.0": {
		id: "aion-labs/aion-3.0",
		name: "AionLabs: Aion-3.0",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 3,
			output: 6,
			cacheRead: .75,
			cacheWrite: 0
		},
		contextWindow: 131072,
		maxTokens: 32768
	},
	"aion-labs/aion-3.0-mini": {
		id: "aion-labs/aion-3.0-mini",
		name: "AionLabs: Aion-3.0-Mini",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .7,
			output: 1.4,
			cacheRead: .18,
			cacheWrite: 0
		},
		contextWindow: 131072,
		maxTokens: 32768
	},
	"aion-labs/aion-3.5": {
		id: "aion-labs/aion-3.5",
		name: "AionLabs: Aion 3.5",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 3,
			output: 6,
			cacheRead: .75,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 32768
	},
	"aion-labs/aion-3.5-mini": {
		id: "aion-labs/aion-3.5-mini",
		name: "AionLabs: Aion 3.5 Mini",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .7,
			output: 1.4,
			cacheRead: .18,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 32768
	},
	"amazon/ergo-1.0": {
		id: "amazon/ergo-1.0",
		name: "Ergo 1.0",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 1,
			output: 3,
			cacheRead: .03,
			cacheWrite: 1.25
		},
		contextWindow: 1048576,
		maxTokens: 131072
	},
	"amazon/ergo-1.0:tee": {
		id: "amazon/ergo-1.0:tee",
		name: "Amazon Ergo (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 1.6,
			output: 5.05,
			cacheRead: .0544,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 131072
	},
	"amazon/nova-2-lite-v1": {
		id: "amazon/nova-2-lite-v1",
		name: "Amazon: Nova 2 Lite",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .33,
			output: 2.75,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 65535
	},
	"amazon/nova-lite": {
		id: "amazon/nova-lite",
		name: "Amazon: Nova Lite",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .06,
			output: .24,
			cacheRead: .015,
			cacheWrite: 0
		},
		contextWindow: 3e5,
		maxTokens: 8192
	},
	"amazon/nova-lite-v1": {
		id: "amazon/nova-lite-v1",
		name: "Amazon: Nova Lite 1.0",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .06,
			output: .24,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 3e5,
		maxTokens: 5120
	},
	"amazon/nova-micro": {
		id: "amazon/nova-micro",
		name: "Amazon: Nova Micro",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .035,
			output: .14,
			cacheRead: .0087,
			cacheWrite: 0
		},
		contextWindow: 128e3,
		maxTokens: 8192
	},
	"amazon/nova-micro-v1": {
		id: "amazon/nova-micro-v1",
		name: "Amazon: Nova Micro 1.0",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .035,
			output: .14,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 128e3,
		maxTokens: 5120
	},
	"amazon/nova-pro": {
		id: "amazon/nova-pro",
		name: "Amazon: Nova Pro",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .8,
			output: 3.2,
			cacheRead: .2,
			cacheWrite: 0
		},
		contextWindow: 3e5,
		maxTokens: 8192
	},
	"amazon/nova-pro-v1": {
		id: "amazon/nova-pro-v1",
		name: "Amazon: Nova Pro 1.0",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .8,
			output: 3.2,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 3e5,
		maxTokens: 5120
	},
	"anthropic/claude-fable-5": {
		id: "anthropic/claude-fable-5",
		name: "Claude Fable 5",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 10,
			output: 50,
			cacheRead: 1,
			cacheWrite: 12.5
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"anthropic/claude-fable-5.1": {
		id: "anthropic/claude-fable-5.1",
		name: "Claude Fable 5.1",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 10,
			output: 50,
			cacheRead: .25,
			cacheWrite: 12.5
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"anthropic/claude-fable-5.2": {
		id: "anthropic/claude-fable-5.2",
		name: "Anthropic: Claude Fable 5.2 ($$$$)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 8,
			output: 40,
			cacheRead: .2,
			cacheWrite: 10
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"anthropic/claude-haiku-4.5": {
		id: "anthropic/claude-haiku-4.5",
		name: "Claude Haiku 4.5 (latest)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1,
			output: 5,
			cacheRead: .1,
			cacheWrite: 1.25
		},
		contextWindow: 2e5,
		maxTokens: 64e3
	},
	"anthropic/claude-haiku-5.5": {
		id: "anthropic/claude-haiku-5.5",
		name: "Claude Haiku 5.5",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .1,
			output: .5,
			cacheRead: .01,
			cacheWrite: .125
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"anthropic/claude-opus-4.1": {
		id: "anthropic/claude-opus-4.1",
		name: "Claude Opus 4.1 (latest)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 15,
			output: 75,
			cacheRead: 1.5,
			cacheWrite: 18.75
		},
		contextWindow: 2e5,
		maxTokens: 32e3
	},
	"anthropic/claude-opus-4.5": {
		id: "anthropic/claude-opus-4.5",
		name: "Claude Opus 4.5 (latest)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 5,
			output: 25,
			cacheRead: .5,
			cacheWrite: 6.25
		},
		contextWindow: 2e5,
		maxTokens: 64e3
	},
	"anthropic/claude-opus-4.6": {
		id: "anthropic/claude-opus-4.6",
		name: "Claude Opus 4.6",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 5,
			output: 25,
			cacheRead: .5,
			cacheWrite: 6.25
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"anthropic/claude-opus-4.7": {
		id: "anthropic/claude-opus-4.7",
		name: "Claude Opus 4.7",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 5,
			output: 25,
			cacheRead: .5,
			cacheWrite: 6.25
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"anthropic/claude-opus-4.8": {
		id: "anthropic/claude-opus-4.8",
		name: "Claude Opus 4.8",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 5,
			output: 25,
			cacheRead: .5,
			cacheWrite: 6.25
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"anthropic/claude-opus-5": {
		id: "anthropic/claude-opus-5",
		name: "Claude Opus 5",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 5,
			output: 25,
			cacheRead: .5,
			cacheWrite: 6.25
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"anthropic/claude-opus-5.5": {
		id: "anthropic/claude-opus-5.5",
		name: "Claude Opus 5.5",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 4,
			output: 20,
			cacheRead: .2,
			cacheWrite: 5
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"anthropic/claude-opus-5.6": {
		id: "anthropic/claude-opus-5.6",
		name: "Anthropic: Claude Opus 5.6 (new)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 4,
			output: 20,
			cacheRead: .2,
			cacheWrite: 5
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"anthropic/claude-sonnet-4.5": {
		id: "anthropic/claude-sonnet-4.5",
		name: "Claude Sonnet 4.5 (latest)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 3,
			output: 15,
			cacheRead: .3,
			cacheWrite: 3.75
		},
		contextWindow: 1e6,
		maxTokens: 64e3
	},
	"anthropic/claude-sonnet-4.6": {
		id: "anthropic/claude-sonnet-4.6",
		name: "Claude Sonnet 4.6",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 3,
			output: 15,
			cacheRead: .3,
			cacheWrite: 3.75
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"anthropic/claude-sonnet-5": {
		id: "anthropic/claude-sonnet-5",
		name: "Claude Sonnet 5",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 10,
			cacheRead: .2,
			cacheWrite: 2.5
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"anthropic/claude-sonnet-5.5": {
		id: "anthropic/claude-sonnet-5.5",
		name: "Claude Sonnet 5.5",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 10,
			cacheRead: .1,
			cacheWrite: 2.5
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"anthropic/claude-sonnet-5.6": {
		id: "anthropic/claude-sonnet-5.6",
		name: "Anthropic: Claude Sonnet 5.6 (new)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 10,
			cacheRead: .1,
			cacheWrite: 2.5
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"baidu/ernie-5.5-flash-preview": {
		id: "baidu/ernie-5.5-flash-preview",
		name: "Baidu: ERNIE-5.5-Flash-Preview",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .28,
			output: 1.13,
			cacheRead: .028,
			cacheWrite: 0
		},
		contextWindow: 1024e3,
		maxTokens: 921600
	},
	"baidu/ernie-light-dt-1.0-intl": {
		id: "baidu/ernie-light-dt-1.0-intl",
		name: "Baidu: ERNIE-Light-DT-1.0",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 1.13,
			output: 3.94,
			cacheRead: .113,
			cacheWrite: 0
		},
		contextWindow: 1024e3,
		maxTokens: 131072
	},
	"bytedance-seed/seed-2-1-turbo": {
		id: "bytedance-seed/seed-2-1-turbo",
		name: "ByteDance Seed: Seed 2.1 Turbo",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .5,
			output: 2.5,
			cacheRead: .1,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 262144
	},
	"bytedance-seed/seed-2.0-lite": {
		id: "bytedance-seed/seed-2.0-lite",
		name: "Seed 2.0 Lite",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .25,
			output: 2,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 131072
	},
	"bytedance-seed/seed-2.0-mini": {
		id: "bytedance-seed/seed-2.0-mini",
		name: "Seed 2.0 Mini",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .1,
			output: .4,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 131072
	},
	"callstack/apex": {
		id: "callstack/apex",
		name: "Apex",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .5,
			output: 3,
			cacheRead: .2,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 131072
	},
	"cohere/command-a": {
		id: "cohere/command-a",
		name: "Command A",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: 2.5,
			output: 10,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 256e3,
		maxTokens: 8e3
	},
	"cohere/command-a-plus": {
		id: "cohere/command-a-plus",
		name: "Cohere: Command A+",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .3,
			output: 1.5,
			cacheRead: .15,
			cacheWrite: 0
		},
		contextWindow: 192e3,
		maxTokens: 64e3
	},
	"cohere/command-r-08-2024": {
		id: "cohere/command-r-08-2024",
		name: "Command R",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .15,
			output: .6,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 128e3,
		maxTokens: 4e3
	},
	"cohere/command-r-plus-08-2024": {
		id: "cohere/command-r-plus-08-2024",
		name: "Command R+",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: 2.5,
			output: 10,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 128e3,
		maxTokens: 4e3
	},
	"cohere/command-r7b-12-2024": {
		id: "cohere/command-r7b-12-2024",
		name: "Command R7B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .0375,
			output: .15,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 128e3,
		maxTokens: 4e3
	},
	"deepseek/deepseek-chat": {
		id: "deepseek/deepseek-chat",
		name: "DeepSeek Chat",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .2574,
			output: 1.0287,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 163840,
		maxTokens: 16384
	},
	"deepseek/deepseek-chat-v3-0324": {
		id: "deepseek/deepseek-chat-v3-0324",
		name: "DeepSeek V3 0324",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .25,
			output: 1,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 163840,
		maxTokens: 147456
	},
	"deepseek/deepseek-chat-v3.1": {
		id: "deepseek/deepseek-chat-v3.1",
		name: "DeepSeek V3.1",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .25,
			output: .95,
			cacheRead: .13,
			cacheWrite: 0
		},
		contextWindow: 163840,
		maxTokens: 32768
	},
	"deepseek/deepseek-r1": {
		id: "deepseek/deepseek-r1",
		name: "DeepSeek: DeepSeek-R1",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 1.35,
			output: 5.4,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 128e3,
		maxTokens: 8192
	},
	"deepseek/deepseek-r1-0528": {
		id: "deepseek/deepseek-r1-0528",
		name: "DeepSeek R1 0528",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .5,
			output: 2.15,
			cacheRead: .35,
			cacheWrite: 0
		},
		contextWindow: 163840,
		maxTokens: 32768
	},
	"deepseek/deepseek-v3.1-terminus": {
		id: "deepseek/deepseek-v3.1-terminus",
		name: "DeepSeek: DeepSeek V3.1 Terminus",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .27,
			output: 1,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 163840,
		maxTokens: 163840
	},
	"deepseek/deepseek-v3.2": {
		id: "deepseek/deepseek-v3.2",
		name: "DeepSeek V3.2",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .62,
			output: 1.85,
			cacheRead: .13,
			cacheWrite: 0
		},
		contextWindow: 163840,
		maxTokens: 8e3
	},
	"deepseek/deepseek-v3.2-exp": {
		id: "deepseek/deepseek-v3.2-exp",
		name: "DeepSeek: DeepSeek V3.2 Exp",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .27,
			output: .41,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 163840,
		maxTokens: 163840
	},
	"deepseek/deepseek-v3.2-thinking": {
		id: "deepseek/deepseek-v3.2-thinking",
		name: "DeepSeek: DeepSeek V3.2 Thinking",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .62,
			output: 1.85,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 163842,
		maxTokens: 8e3
	},
	"deepseek/deepseek-v3.2:tee": {
		id: "deepseek/deepseek-v3.2:tee",
		name: "DeepSeek: DeepSeek V3.2 (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 1.42,
			output: 4.7,
			cacheRead: .2982,
			cacheWrite: 0
		},
		contextWindow: 163840,
		maxTokens: 65536
	},
	"deepseek/deepseek-v4-flash": {
		id: "deepseek/deepseek-v4-flash",
		name: "DeepSeek V4 Flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .13,
			output: .26,
			cacheRead: .028,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 384e3
	},
	"deepseek/deepseek-v4-flash-0731": {
		id: "deepseek/deepseek-v4-flash-0731",
		name: "DeepSeek V4 Flash 0731",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .13,
			output: .26,
			cacheRead: .028,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 384e3
	},
	"deepseek/deepseek-v4-flash-vision-exp": {
		id: "deepseek/deepseek-v4-flash-vision-exp",
		name: "DeepSeek V4 Flash Vision Exp",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .2156,
			output: .6468,
			cacheRead: .0068,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 262144
	},
	"deepseek/deepseek-v4-pro": {
		id: "deepseek/deepseek-v4-pro",
		name: "DeepSeek V4 Pro",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 1.32,
			output: 3.96,
			cacheRead: .132,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 393216
	},
	"deepseek/deepseek-v4-pro-0813": {
		id: "deepseek/deepseek-v4-pro-0813",
		name: "DeepSeek V4 Pro 0813",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 1.32,
			output: 3.96,
			cacheRead: .132,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 384e3
	},
	"deepseek/deepseek-v4.1-flash": {
		id: "deepseek/deepseek-v4.1-flash",
		name: "DeepSeek V4.1 Flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .3,
			output: 1.2,
			cacheRead: .007,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 384e3
	},
	"deepseek/deepseek-v4.1-flash-1017": {
		id: "deepseek/deepseek-v4.1-flash-1017",
		name: "DeepSeek V4.1 Flash 1017",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .3,
			output: 1.2,
			cacheRead: .007,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 384e3
	},
	"deepseek/deepseek-v4.1-flash-1017-fast": {
		id: "deepseek/deepseek-v4.1-flash-1017-fast",
		name: "DeepSeek: DeepSeek V4.1 Flash 1017 Fast",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .6,
			output: 2.4,
			cacheRead: .014,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 262144
	},
	"deepseek/deepseek-v4.1-flash-1017-ultrafast": {
		id: "deepseek/deepseek-v4.1-flash-1017-ultrafast",
		name: "DeepSeek: DeepSeek V4.1 Flash 1017 Ultrafast",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.2,
			output: 4.8,
			cacheRead: .024,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 1048576
	},
	"deepseek/deepseek-v4.1-flash-1017:tee": {
		id: "deepseek/deepseek-v4.1-flash-1017:tee",
		name: "DeepSeek: DeepSeek V4.1 Flash 1017 (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .3,
			output: 1.2,
			cacheRead: .006,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 384e3
	},
	"deepseek/deepseek-v4.1-flash-1214": {
		id: "deepseek/deepseek-v4.1-flash-1214",
		name: "DeepSeek: DeepSeek V4.1 Flash 1214",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .25,
			output: 1,
			cacheRead: .005,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 384e3
	},
	"deepseek/deepseek-v4.1-flash-1214-fast": {
		id: "deepseek/deepseek-v4.1-flash-1214-fast",
		name: "DeepSeek: DeepSeek V4.1 Flash 1214 Fast",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .5,
			output: 2,
			cacheRead: .01,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 1048576
	},
	"deepseek/deepseek-v4.1-flash-1214-ultrafast": {
		id: "deepseek/deepseek-v4.1-flash-1214-ultrafast",
		name: "DeepSeek: DeepSeek V4.1 Flash 1214 Ultrafast (new)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .375,
			output: 1.5,
			cacheRead: .0075,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 1048576
	},
	"deepseek/deepseek-v4.1-flash-1214:tee": {
		id: "deepseek/deepseek-v4.1-flash-1214:tee",
		name: "DeepSeek: DeepSeek V4.1 Flash 1214 (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .21,
			output: 1.1,
			cacheRead: .0021,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 384e3
	},
	"deepseek/deepseek-v4.1-flash-fast": {
		id: "deepseek/deepseek-v4.1-flash-fast",
		name: "DeepSeek: DeepSeek V4.1 Flash Fast",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .6,
			output: 2.4,
			cacheRead: .014,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 32768
	},
	"elorian/glimpse": {
		id: "elorian/glimpse",
		name: "Elorian: Glimpse",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .6,
			output: 3,
			cacheRead: .06,
			cacheWrite: 0
		},
		contextWindow: 22e4,
		maxTokens: 4096
	},
	"fireworks/ember-1": {
		id: "fireworks/ember-1",
		name: "Fireworks: Ember-1",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 3,
			output: 15,
			cacheRead: .3,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 131072
	},
	"google/gemini-2.5-flash": {
		id: "google/gemini-2.5-flash",
		name: "Gemini 2.5 Flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .3,
			output: 2.5,
			cacheRead: .03,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 65535
	},
	"google/gemini-2.5-flash-lite": {
		id: "google/gemini-2.5-flash-lite",
		name: "Gemini 2.5 Flash-Lite",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .1,
			output: .4,
			cacheRead: .01,
			cacheWrite: .083333
		},
		contextWindow: 1048576,
		maxTokens: 65535
	},
	"google/gemini-2.5-pro": {
		id: "google/gemini-2.5-pro",
		name: "Gemini 2.5 Pro",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.25,
			output: 10,
			cacheRead: .125,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 65535
	},
	"google/gemini-3-flash": {
		id: "google/gemini-3-flash",
		name: "Google: Gemini 3 Flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .5,
			output: 3,
			cacheRead: .05,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 65e3
	},
	"google/gemini-3-flash-preview": {
		id: "google/gemini-3-flash-preview",
		name: "Gemini 3 Flash Preview",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .5,
			output: 3,
			cacheRead: .05,
			cacheWrite: .083333
		},
		contextWindow: 1048576,
		maxTokens: 65536
	},
	"google/gemini-3-pro-image": {
		id: "google/gemini-3-pro-image",
		name: "Nano Banana Pro",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 12,
			cacheRead: .2,
			cacheWrite: .375
		},
		contextWindow: 65536,
		maxTokens: 32768
	},
	"google/gemini-3.1-flash-lite": {
		id: "google/gemini-3.1-flash-lite",
		name: "Gemini 3.1 Flash Lite",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .25,
			output: 1.5,
			cacheRead: .03,
			cacheWrite: .083333
		},
		contextWindow: 1e6,
		maxTokens: 65e3
	},
	"google/gemini-3.1-flash-lite-preview": {
		id: "google/gemini-3.1-flash-lite-preview",
		name: "Gemini 3.1 Flash Lite Preview",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .25,
			output: 1.5,
			cacheRead: .025,
			cacheWrite: .083333
		},
		contextWindow: 1048576,
		maxTokens: 65536
	},
	"google/gemini-3.1-pro-preview": {
		id: "google/gemini-3.1-pro-preview",
		name: "Gemini 3.1 Pro Preview",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 12,
			cacheRead: .2,
			cacheWrite: .375
		},
		contextWindow: 1e6,
		maxTokens: 64e3
	},
	"google/gemini-3.1-pro-preview-customtools": {
		id: "google/gemini-3.1-pro-preview-customtools",
		name: "Gemini 3.1 Pro Preview Custom Tools",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 12,
			cacheRead: .2,
			cacheWrite: .375
		},
		contextWindow: 1048576,
		maxTokens: 65536
	},
	"google/gemini-3.5-flash": {
		id: "google/gemini-3.5-flash",
		name: "Gemini 3.5 Flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.5,
			output: 9,
			cacheRead: .15,
			cacheWrite: .083333
		},
		contextWindow: 1e6,
		maxTokens: 64e3
	},
	"google/gemini-3.5-flash-lite": {
		id: "google/gemini-3.5-flash-lite",
		name: "Gemini 3.5 Flash Lite",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .3,
			output: 2.5,
			cacheRead: .03,
			cacheWrite: .083333
		},
		contextWindow: 1e6,
		maxTokens: 65e3
	},
	"google/gemini-3.6-flash": {
		id: "google/gemini-3.6-flash",
		name: "Gemini 3.6 Flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .75,
			output: 3.75,
			cacheRead: .075,
			cacheWrite: .041667
		},
		contextWindow: 1e6,
		maxTokens: 64e3
	},
	"google/gemini-3.7-flash": {
		id: "google/gemini-3.7-flash",
		name: "Gemini 3.7 Flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .75,
			output: 3.75,
			cacheRead: .075,
			cacheWrite: .041667
		},
		contextWindow: 1e6,
		maxTokens: 65535
	},
	"google/gemini-3.8-flash": {
		id: "google/gemini-3.8-flash",
		name: "Gemini 3.8 Flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .75,
			output: 3.75,
			cacheRead: .075,
			cacheWrite: .041667
		},
		contextWindow: 1e6,
		maxTokens: 65535
	},
	"google/gemini-4-argon": {
		id: "google/gemini-4-argon",
		name: "Gemini 4 Argon",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 4,
			output: 20,
			cacheRead: .2,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 943718
	},
	"google/gemini-4-carbon": {
		id: "google/gemini-4-carbon",
		name: "Google: Gemini 4 Carbon",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 4,
			output: 20,
			cacheRead: .2,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 943718
	},
	"google/gemini-4-hydrogen": {
		id: "google/gemini-4-hydrogen",
		name: "Google: Gemini 4 Hydrogen",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.5,
			output: 7.5,
			cacheRead: .075,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 943718
	},
	"google/gemini-4-neon": {
		id: "google/gemini-4-neon",
		name: "Google: Gemini 4 Neon",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 3,
			output: 15,
			cacheRead: .15,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 943718
	},
	"google/gemini-4-neon-fast": {
		id: "google/gemini-4-neon-fast",
		name: "Google: Gemini 4 Neon (Fast)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 6,
			output: 30,
			cacheRead: .3,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 1e6
	},
	"google/gemini-helium": {
		id: "google/gemini-helium",
		name: "Google: Gemini Helium",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.5,
			output: 7.5,
			cacheRead: .075,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 65536
	},
	"google/gemini-nano-banana-2.1": {
		id: "google/gemini-nano-banana-2.1",
		name: "Nano Banana 2.1",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.5,
			output: 7.5,
			cacheRead: .15,
			cacheWrite: 0
		},
		contextWindow: 65536,
		maxTokens: 32768
	},
	"google/gemini-nano-banana-3": {
		id: "google/gemini-nano-banana-3",
		name: "Google: Nano Banana 3",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.5,
			output: 7.5,
			cacheRead: .15,
			cacheWrite: 0
		},
		contextWindow: 131072,
		maxTokens: 65536
	},
	"google/gemma-3-12b-it": {
		id: "google/gemma-3-12b-it",
		name: "Gemma 3 12B IT",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .05,
			output: .15,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 131072,
		maxTokens: 16384
	},
	"google/gemma-3-27b-it": {
		id: "google/gemma-3-27b-it",
		name: "Gemma 3 27B IT",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .08,
			output: .45,
			cacheRead: .04,
			cacheWrite: 0
		},
		contextWindow: 131072,
		maxTokens: 16384
	},
	"google/gemma-4-26b-a4b-it": {
		id: "google/gemma-4-26b-a4b-it",
		name: "Gemma 4 26B A4B IT",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .15,
			output: .6,
			cacheRead: .015,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 131072
	},
	"google/gemma-4-26b-a4b-it:tee": {
		id: "google/gemma-4-26b-a4b-it:tee",
		name: "Google: Gemma 4 26B A4B  (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .032,
			output: .117,
			cacheRead: .00864,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 32768
	},
	"google/gemma-4-31b-it": {
		id: "google/gemma-4-31b-it",
		name: "Gemma 4 31B IT",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .14,
			output: .4,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 131072
	},
	"google/gemma-4-31b-it:tee": {
		id: "google/gemma-4-31b-it:tee",
		name: "Google: Gemma 4 31B (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .095,
			output: .29,
			cacheRead: .05605,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 32768
	},
	"humansand/ampersand-v0.1": {
		id: "humansand/ampersand-v0.1",
		name: "Ampersand v0.1",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 1,
			output: 5.2,
			cacheRead: .2,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 32768
	},
	"ibm-granite/granite-4.2-8b": {
		id: "ibm-granite/granite-4.2-8b",
		name: "IBM: Granite 4.2 8B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .06,
			output: .15,
			cacheRead: .015,
			cacheWrite: 0
		},
		contextWindow: 131072,
		maxTokens: 117964
	},
	"inclusionai/ling-3.0-flash": {
		id: "inclusionai/ling-3.0-flash",
		name: "inclusionAI: Ling 3.0 Flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .021,
			output: .063,
			cacheRead: .0042,
			cacheWrite: 0
		},
		contextWindow: 256e3,
		maxTokens: 32e3
	},
	"inclusionai/ling-3.0-flash-fin": {
		id: "inclusionai/ling-3.0-flash-fin",
		name: "inclusionAI: Ling 3.0 Flash Fin",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .075,
			output: .22,
			cacheRead: .015,
			cacheWrite: 0
		},
		contextWindow: 256e3,
		maxTokens: 32e3
	},
	"inclusionai/ling-3.0-flash-sante": {
		id: "inclusionai/ling-3.0-flash-sante",
		name: "inclusionAI: Ling 3.0 Flash Sante",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .075,
			output: .22,
			cacheRead: .015,
			cacheWrite: 0
		},
		contextWindow: 256e3,
		maxTokens: 32e3
	},
	"inclusionai/ling-3.0-flash-vl": {
		id: "inclusionai/ling-3.0-flash-vl",
		name: "inclusionAI: Ling 3.0 Flash VL",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .075,
			output: .22,
			cacheRead: .015,
			cacheWrite: 0
		},
		contextWindow: 256e3,
		maxTokens: 32e3
	},
	"inclusionai/ling-3.1-flash": {
		id: "inclusionai/ling-3.1-flash",
		name: "inclusionAI: Ling 3.1 Flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .3,
			output: .9,
			cacheRead: .06,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 32768
	},
	"inclusionai/ling-3.1-flash-1019": {
		id: "inclusionai/ling-3.1-flash-1019",
		name: "inclusionAI: Ling 3.1 Flash 1019",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .3,
			output: .9,
			cacheRead: .06,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 262144
	},
	"inclusionai/ling-3.2-air": {
		id: "inclusionai/ling-3.2-air",
		name: "inclusionAI: Ling 3.2 Air",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .5,
			output: 1,
			cacheRead: .05,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 32768
	},
	"inclusionai/ling-3.2-flash": {
		id: "inclusionai/ling-3.2-flash",
		name: "inclusionAI: Ling 3.2 Flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .3,
			output: .9,
			cacheRead: .06,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 32768
	},
	"inclusionai/lingsante-3.1-air-vl": {
		id: "inclusionai/lingsante-3.1-air-vl",
		name: "inclusionAI: LingSante 3.1 Air VL",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .12,
			output: .36,
			cacheRead: .024,
			cacheWrite: 0
		},
		contextWindow: 131072,
		maxTokens: 32768
	},
	"interfaze/interfaze-beta": {
		id: "interfaze/interfaze-beta",
		name: "Interfaze Beta",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.5,
			output: 3.5,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 32e3
	},
	"kilo-auto/balanced": {
		id: "kilo-auto/balanced",
		name: "Auto Balanced",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .325,
			output: 1.95,
			cacheRead: .0325,
			cacheWrite: .40625
		},
		contextWindow: 1e6,
		maxTokens: 65536
	},
	"kilo-auto/efficient": {
		id: "kilo-auto/efficient",
		name: "Auto Efficient",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .325,
			output: 1.95,
			cacheRead: .0325,
			cacheWrite: .40625
		},
		contextWindow: 1e6,
		maxTokens: 65536
	},
	"kilo-auto/free": {
		id: "kilo-auto/free",
		name: "Auto Free",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 256e3,
		maxTokens: 32768
	},
	"kilo-auto/frontier": {
		id: "kilo-auto/frontier",
		name: "Auto Frontier",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 5,
			output: 25,
			cacheRead: .5,
			cacheWrite: 6.25
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"kilo-auto/small": {
		id: "kilo-auto/small",
		name: "Auto Small",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .05,
			output: .4,
			cacheRead: .005,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 32768
	},
	"kt/midm-k-3.0-pro": {
		id: "kt/midm-k-3.0-pro",
		name: "KT: Mi:dm K 3.0 Pro",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .2,
			output: .8,
			cacheRead: .04,
			cacheWrite: 0
		},
		contextWindow: 261795,
		maxTokens: 235615
	},
	"liquid/lfm-2.5-24b-a2b": {
		id: "liquid/lfm-2.5-24b-a2b",
		name: "LiquidAI: LFM2.5-24B-A2B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .05,
			output: .7,
			cacheRead: .025,
			cacheWrite: 0
		},
		contextWindow: 128e3,
		maxTokens: 8192
	},
	"liquid/lfm-3-1.7b": {
		id: "liquid/lfm-3-1.7b",
		name: "LiquidAI: LFM3-1.7B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .08,
			output: .2,
			cacheRead: .02,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 8192
	},
	"liquid/lfm-3-1.7b:free": {
		id: "liquid/lfm-3-1.7b:free",
		name: "LiquidAI: LFM3-1.7B (free)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 8192
	},
	"meituan/longcat-2.5": {
		id: "meituan/longcat-2.5",
		name: "LongCat 2.5",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .3,
			output: 1.2,
			cacheRead: .006,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 131072
	},
	"meta-llama/llama-3.1-70b-instruct": {
		id: "meta-llama/llama-3.1-70b-instruct",
		name: "Llama-3.1-70B-Instruct",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .72,
			output: .72,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 131072,
		maxTokens: 8192
	},
	"meta-llama/llama-3.1-8b-instruct": {
		id: "meta-llama/llama-3.1-8b-instruct",
		name: "Llama-3.1-8B-Instruct",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .02,
			output: .04,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 131072,
		maxTokens: 4096
	},
	"meta-llama/llama-3.3-70b-instruct": {
		id: "meta-llama/llama-3.3-70b-instruct",
		name: "Llama-3.3-70B-Instruct",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .59,
			output: .79,
			cacheRead: .295,
			cacheWrite: 0
		},
		contextWindow: 131072,
		maxTokens: 128e3
	},
	"meta-llama/llama-4-maverick": {
		id: "meta-llama/llama-4-maverick",
		name: "Meta: Llama 4 Maverick",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .35,
			output: 1,
			cacheRead: .17,
			cacheWrite: 0
		},
		contextWindow: 524288,
		maxTokens: 32768
	},
	"meta-llama/llama-4-scout": {
		id: "meta-llama/llama-4-scout",
		name: "Meta: Llama 4 Scout",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .1,
			output: .3,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 1310720,
		maxTokens: 8192
	},
	"meta/llama-4-maverick": {
		id: "meta/llama-4-maverick",
		name: "Meta: Llama 4 Maverick 17B Instruct",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .24,
			output: .97,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 128e3,
		maxTokens: 8192
	},
	"meta/llama-4-scout": {
		id: "meta/llama-4-scout",
		name: "Meta: Llama 4 Scout 17B Instruct",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .17,
			output: .66,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 131072,
		maxTokens: 8192
	},
	"meta/muse-ember": {
		id: "meta/muse-ember",
		name: "Meta: Muse Ember",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .1,
			output: .5,
			cacheRead: .004,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 524288
	},
	"meta/muse-ember-1.1": {
		id: "meta/muse-ember-1.1",
		name: "Meta: Muse Ember 1.1",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .07,
			output: .35,
			cacheRead: .002,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 524288
	},
	"meta/muse-glimmer-1.5": {
		id: "meta/muse-glimmer-1.5",
		name: "Muse Glimmer 1.5",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .3,
			output: 1.2,
			cacheRead: .04,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 1048576
	},
	"meta/muse-glimmer-1.5:tee": {
		id: "meta/muse-glimmer-1.5:tee",
		name: "Meta: Muse Glimmer 1.5 (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .3,
			output: 1.2,
			cacheRead: .039,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 65536
	},
	"meta/muse-glimmer-30b": {
		id: "meta/muse-glimmer-30b",
		name: "Muse Glimmer 30B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .35,
			output: 1.5,
			cacheRead: .04,
			cacheWrite: 0
		},
		contextWindow: 131072,
		maxTokens: 131072
	},
	"meta/muse-spark-1.1": {
		id: "meta/muse-spark-1.1",
		name: "Muse Spark 1.1",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.25,
			output: 4.25,
			cacheRead: .15,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 131072
	},
	"meta/muse-spark-1.2": {
		id: "meta/muse-spark-1.2",
		name: "Muse Spark 1.2",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.25,
			output: 4.25,
			cacheRead: .15,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 131072
	},
	"meta/muse-spark-1.3": {
		id: "meta/muse-spark-1.3",
		name: "Muse Spark 1.3",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.25,
			output: 4.25,
			cacheRead: .15,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 131072
	},
	"meta/muse-spark-open": {
		id: "meta/muse-spark-open",
		name: "Muse Spark Open",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.25,
			output: 4.25,
			cacheRead: .15,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 131072
	},
	"meta/muse-wonder": {
		id: "meta/muse-wonder",
		name: "Meta: Muse Wonder",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 4,
			output: 20,
			cacheRead: .2,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 131072
	},
	"minimax/minimax-m2.1": {
		id: "minimax/minimax-m2.1",
		name: "MiniMax: MiniMax M2.1",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .3,
			output: 1.2,
			cacheRead: .15,
			cacheWrite: 0
		},
		contextWindow: 204800,
		maxTokens: 131072
	},
	"minimax/minimax-m2.5": {
		id: "minimax/minimax-m2.5",
		name: "MiniMax-M2.5",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .3,
			output: 1.2,
			cacheRead: .06,
			cacheWrite: 0
		},
		contextWindow: 65536,
		maxTokens: 8192
	},
	"minimax/minimax-m2.7": {
		id: "minimax/minimax-m2.7",
		name: "MiniMax-M2.7",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .6,
			output: 1.8,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 196608,
		maxTokens: 131072
	},
	"minimax/minimax-m3": {
		id: "minimax/minimax-m3",
		name: "MiniMax-M3",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .3,
			output: 1.2,
			cacheRead: .06,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 524288
	},
	"minimax/minimax-m3.1-flash": {
		id: "minimax/minimax-m3.1-flash",
		name: "MiniMax: MiniMax M3.1 Flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .15,
			output: .6,
			cacheRead: .015,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 524288
	},
	"minimax/minimax-m4": {
		id: "minimax/minimax-m4",
		name: "MiniMax: MiniMax M4",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .8,
			output: 3.1,
			cacheRead: .05,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 262144
	},
	"mistralai/ministral-14b": {
		id: "mistralai/ministral-14b",
		name: "Mistral: Ministral 14B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .2,
			output: .2,
			cacheRead: .02,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 256e3
	},
	"mistralai/ministral-14b-2512": {
		id: "mistralai/ministral-14b-2512",
		name: "Ministral 3 14B 2512",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .2,
			output: .2,
			cacheRead: .02,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 209715
	},
	"mistralai/ministral-3b": {
		id: "mistralai/ministral-3b",
		name: "Mistral: Ministral 3B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .1,
			output: .1,
			cacheRead: .01,
			cacheWrite: 0
		},
		contextWindow: 131072,
		maxTokens: 4e3
	},
	"mistralai/ministral-3b-2512": {
		id: "mistralai/ministral-3b-2512",
		name: "Ministral 3 3B 2512",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .1,
			output: .1,
			cacheRead: .01,
			cacheWrite: 0
		},
		contextWindow: 131072,
		maxTokens: 104857
	},
	"mistralai/ministral-8b": {
		id: "mistralai/ministral-8b",
		name: "Mistral: Ministral 8B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .15,
			output: .15,
			cacheRead: .015,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 4e3
	},
	"mistralai/ministral-8b-2512": {
		id: "mistralai/ministral-8b-2512",
		name: "Ministral 3 8B 2512",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .15,
			output: .15,
			cacheRead: .015,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 209715
	},
	"mistralai/mistral-5-flash": {
		id: "mistralai/mistral-5-flash",
		name: "Mistral: Mistral 5 Flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .21,
			output: .6,
			cacheRead: .025,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 262144
	},
	"mistralai/mistral-5-nano": {
		id: "mistralai/mistral-5-nano",
		name: "Mistral: Mistral 5 Nano",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .105,
			output: .3,
			cacheRead: .0125,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 262144
	},
	"mistralai/mistral-large-2512": {
		id: "mistralai/mistral-large-2512",
		name: "Mistral Large 3",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .5,
			output: 1.5,
			cacheRead: .05,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 209715
	},
	"mistralai/mistral-large-4-0": {
		id: "mistralai/mistral-large-4-0",
		name: "Mistral: Mistral Large 4",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .7,
			output: 2.1,
			cacheRead: .07,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 262144
	},
	"mistralai/mistral-medium-3-5": {
		id: "mistralai/mistral-medium-3-5",
		name: "Mistral Medium 3.5",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.5,
			output: 7.5,
			cacheRead: .15,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 209715
	},
	"mistralai/mistral-nemo": {
		id: "mistralai/mistral-nemo",
		name: "Mistral Nemo",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .029,
			output: .03,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 131072,
		maxTokens: 128e3
	},
	"mistralai/mistral-nemo:tee": {
		id: "mistralai/mistral-nemo:tee",
		name: "Mistral: Mistral Nemo (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .03,
			output: .03,
			cacheRead: .015,
			cacheWrite: 0
		},
		contextWindow: 131072,
		maxTokens: 65536
	},
	"mistralai/mistral-small": {
		id: "mistralai/mistral-small",
		name: "Mistral: Mistral Small",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .15,
			output: .6,
			cacheRead: .015,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 4e3
	},
	"mistralai/mistral-small-2603": {
		id: "mistralai/mistral-small-2603",
		name: "Mistral Small 4",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .15,
			output: .6,
			cacheRead: .015,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 209715
	},
	"mistralai/mistral-small-3.1-24b-instruct": {
		id: "mistralai/mistral-small-3.1-24b-instruct",
		name: "Mistral Small 3.1 24B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .351,
			output: .555,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 128e3,
		maxTokens: 102400
	},
	"mistralai/mistral-small-3.2-24b-instruct": {
		id: "mistralai/mistral-small-3.2-24b-instruct",
		name: "Mistral Small 3.2 24B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .075,
			output: .2,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 128e3,
		maxTokens: 16384
	},
	"mistralai/voxtral-small-24b-2507": {
		id: "mistralai/voxtral-small-24b-2507",
		name: "Voxtral Small 24B 2507",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .1,
			output: .3,
			cacheRead: .01,
			cacheWrite: 0
		},
		contextWindow: 32768,
		maxTokens: 26214
	},
	"mixedbread/toast-1": {
		id: "mixedbread/toast-1",
		name: "Toast 1",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .3,
			output: .72,
			cacheRead: .036,
			cacheWrite: 0
		},
		contextWindow: 131e3,
		maxTokens: 4e3
	},
	"moonshotai/kimi-k2.5": {
		id: "moonshotai/kimi-k2.5",
		name: "Kimi K2.5",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .6,
			output: 3,
			cacheRead: .1,
			cacheWrite: 0
		},
		contextWindow: 256e3,
		maxTokens: 235929
	},
	"moonshotai/kimi-k2.6": {
		id: "moonshotai/kimi-k2.6",
		name: "Kimi K2.6",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .95,
			output: 4,
			cacheRead: .19,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 262144
	},
	"moonshotai/kimi-k2.7-code": {
		id: "moonshotai/kimi-k2.7-code",
		name: "Kimi K2.7 Code",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .63,
			output: 3.5,
			cacheRead: .15,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 262144
	},
	"moonshotai/kimi-k3": {
		id: "moonshotai/kimi-k3",
		name: "Kimi K3",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 3,
			output: 15,
			cacheRead: .3,
			cacheWrite: 3.75
		},
		contextWindow: 1048576,
		maxTokens: 1048576
	},
	"moonshotai/kimi-k3-fast": {
		id: "moonshotai/kimi-k3-fast",
		name: "MoonshotAI: Kimi K3 Fast",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 6,
			output: 22.5,
			cacheRead: .6,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 1e6
	},
	"moonshotai/kimi-k3.1-pro": {
		id: "moonshotai/kimi-k3.1-pro",
		name: "MoonshotAI: Kimi K3.1 Pro",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 10,
			cacheRead: .2,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 1048575
	},
	"moonshotai/kimi-k3.1-pro-highspeed": {
		id: "moonshotai/kimi-k3.1-pro-highspeed",
		name: "MoonshotAI: Kimi K3.1 Pro Highspeed",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 4,
			output: 20,
			cacheRead: .2,
			cacheWrite: 5
		},
		contextWindow: 1048576,
		maxTokens: 1048576
	},
	"moonshotai/kimi-k3.1-pro:tee": {
		id: "moonshotai/kimi-k3.1-pro:tee",
		name: "MoonshotAI: Kimi K3.1 Pro (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2.7,
			output: 13.5,
			cacheRead: .27,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 1048576
	},
	"moonshotai/kimi-k3.2-flash": {
		id: "moonshotai/kimi-k3.2-flash",
		name: "MoonshotAI: Kimi K3.2 Flash (new)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .3,
			output: 1.2,
			cacheRead: .006,
			cacheWrite: .3
		},
		contextWindow: 1048576,
		maxTokens: 1048576
	},
	"motif-technologies/motif-3": {
		id: "motif-technologies/motif-3",
		name: "Motif Technologies: Motif 3",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .3,
			output: 1.2,
			cacheRead: .06,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 235929
	},
	"nex-agi/nex-ic": {
		id: "nex-agi/nex-ic",
		name: "Nex AGI: Nex-IC",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .6,
			output: 2.4,
			cacheRead: .012,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 235929
	},
	"nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free": {
		id: "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
		name: "NVIDIA: Nemotron 3 Nano Omni (free)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 256e3,
		maxTokens: 65536
	},
	"nvidia/nemotron-3-super-120b-a12b": {
		id: "nvidia/nemotron-3-super-120b-a12b",
		name: "Nemotron 3 Super 120B A12B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .15,
			output: .65,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 256e3,
		maxTokens: 16384
	},
	"nvidia/nemotron-3-ultra-550b-a55b": {
		id: "nvidia/nemotron-3-ultra-550b-a55b",
		name: "Nemotron 3 Ultra 550B A55B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .6,
			output: 2.4,
			cacheRead: .12,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 128e3
	},
	"nvidia/nemotron-3-ultra-550b-a55b:free": {
		id: "nvidia/nemotron-3-ultra-550b-a55b:free",
		name: "NVIDIA: Nemotron 3 Ultra (free)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 65536
	},
	"nvidia/nemotron-3.5-lightning": {
		id: "nvidia/nemotron-3.5-lightning",
		name: "Nemotron 3.5 Lightning 30B A3B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .06,
			output: .16,
			cacheRead: .03,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 131072
	},
	"nvidia/nemotron-3.5-lightning:free": {
		id: "nvidia/nemotron-3.5-lightning:free",
		name: "NVIDIA: Nemotron 3.5 Lightning (free)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 65e3
	},
	"nvidia/nemotron-3.5-super-vl": {
		id: "nvidia/nemotron-3.5-super-vl",
		name: "NVIDIA: Nemotron 3.5 Super VL",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .2,
			output: .5,
			cacheRead: .04,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 1048575
	},
	"nvidia/nemotron-3.5-super-vl:free": {
		id: "nvidia/nemotron-3.5-super-vl:free",
		name: "NVIDIA: Nemotron 3.5 Super VL (free)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 131072
	},
	"nvidia/nemotron-nano-12b-v2-vl": {
		id: "nvidia/nemotron-nano-12b-v2-vl",
		name: "NVIDIA: Nvidia Nemotron Nano 12B V2 VL",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .2,
			output: .6,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 131072,
		maxTokens: 131072
	},
	"nvidia/nemotron-nano-9b-v2": {
		id: "nvidia/nemotron-nano-9b-v2",
		name: "NVIDIA: Nvidia Nemotron Nano 9B V2",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .06,
			output: .23,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 131072,
		maxTokens: 131072
	},
	"openai/gpt-4.1": {
		id: "openai/gpt-4.1",
		name: "GPT-4.1",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 8,
			cacheRead: .5,
			cacheWrite: 0
		},
		contextWindow: 1047576,
		maxTokens: 32768
	},
	"openai/gpt-4.1-fast": {
		id: "openai/gpt-4.1-fast",
		name: "OpenAI: GPT-4.1 (Fast)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: 3.5,
			output: 14,
			cacheRead: .875,
			cacheWrite: 0
		},
		contextWindow: 1047576,
		maxTokens: 32768
	},
	"openai/gpt-4.1-mini": {
		id: "openai/gpt-4.1-mini",
		name: "GPT-4.1 mini",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .4,
			output: 1.6,
			cacheRead: .1,
			cacheWrite: 0
		},
		contextWindow: 1047576,
		maxTokens: 32768
	},
	"openai/gpt-4.1-mini-fast": {
		id: "openai/gpt-4.1-mini-fast",
		name: "OpenAI: GPT-4.1 mini (Fast)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .7,
			output: 2.8,
			cacheRead: .175,
			cacheWrite: 0
		},
		contextWindow: 1047576,
		maxTokens: 32768
	},
	"openai/gpt-4.1-nano": {
		id: "openai/gpt-4.1-nano",
		name: "GPT-4.1 nano",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .1,
			output: .4,
			cacheRead: .03,
			cacheWrite: 0
		},
		contextWindow: 1047576,
		maxTokens: 32768
	},
	"openai/gpt-4o": {
		id: "openai/gpt-4o",
		name: "GPT-4o",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: 2.5,
			output: 10,
			cacheRead: 1.25,
			cacheWrite: 0
		},
		contextWindow: 128e3,
		maxTokens: 16384
	},
	"openai/gpt-4o-2024-05-13": {
		id: "openai/gpt-4o-2024-05-13",
		name: "GPT-4o (2024-05-13)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: 5,
			output: 15,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 128e3,
		maxTokens: 4096
	},
	"openai/gpt-4o-2024-08-06": {
		id: "openai/gpt-4o-2024-08-06",
		name: "GPT-4o (2024-08-06)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: 2.5,
			output: 10,
			cacheRead: 1.25,
			cacheWrite: 0
		},
		contextWindow: 128e3,
		maxTokens: 16384
	},
	"openai/gpt-4o-2024-11-20": {
		id: "openai/gpt-4o-2024-11-20",
		name: "GPT-4o (2024-11-20)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: 2.5,
			output: 10,
			cacheRead: 1.25,
			cacheWrite: 0
		},
		contextWindow: 128e3,
		maxTokens: 16384
	},
	"openai/gpt-4o-fast": {
		id: "openai/gpt-4o-fast",
		name: "OpenAI: GPT-4o (Fast)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: 4.25,
			output: 17,
			cacheRead: 2.125,
			cacheWrite: 0
		},
		contextWindow: 128e3,
		maxTokens: 16384
	},
	"openai/gpt-4o-mini": {
		id: "openai/gpt-4o-mini",
		name: "GPT-4o mini",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .15,
			output: .6,
			cacheRead: .075,
			cacheWrite: 0
		},
		contextWindow: 128e3,
		maxTokens: 16384
	},
	"openai/gpt-4o-mini-2024-07-18": {
		id: "openai/gpt-4o-mini-2024-07-18",
		name: "OpenAI: GPT-4o-mini (2024-07-18)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .15,
			output: .6,
			cacheRead: .075,
			cacheWrite: 0
		},
		contextWindow: 128e3,
		maxTokens: 16384
	},
	"openai/gpt-4o-mini-fast": {
		id: "openai/gpt-4o-mini-fast",
		name: "OpenAI: GPT-4o mini (Fast)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .25,
			output: 1,
			cacheRead: .125,
			cacheWrite: 0
		},
		contextWindow: 128e3,
		maxTokens: 16384
	},
	"openai/gpt-5": {
		id: "openai/gpt-5",
		name: "GPT-5",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.25,
			output: 10,
			cacheRead: .13,
			cacheWrite: 0
		},
		contextWindow: 4e5,
		maxTokens: 128e3
	},
	"openai/gpt-5-codex": {
		id: "openai/gpt-5-codex",
		name: "OpenAI: GPT-5-Codex",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.25,
			output: 10,
			cacheRead: .13,
			cacheWrite: 0
		},
		contextWindow: 4e5,
		maxTokens: 128e3
	},
	"openai/gpt-5-mini": {
		id: "openai/gpt-5-mini",
		name: "GPT-5 Mini",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .25,
			output: 2,
			cacheRead: .03,
			cacheWrite: 0
		},
		contextWindow: 4e5,
		maxTokens: 128e3
	},
	"openai/gpt-5-nano": {
		id: "openai/gpt-5-nano",
		name: "GPT-5 Nano",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .05,
			output: .4,
			cacheRead: .01,
			cacheWrite: 0
		},
		contextWindow: 4e5,
		maxTokens: 128e3
	},
	"openai/gpt-5.1": {
		id: "openai/gpt-5.1",
		name: "GPT-5.1",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.25,
			output: 10,
			cacheRead: .125,
			cacheWrite: 0
		},
		contextWindow: 4e5,
		maxTokens: 128e3
	},
	"openai/gpt-5.1-codex": {
		id: "openai/gpt-5.1-codex",
		name: "GPT-5.1 Codex",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.25,
			output: 10,
			cacheRead: .13,
			cacheWrite: 0
		},
		contextWindow: 4e5,
		maxTokens: 128e3
	},
	"openai/gpt-5.1-codex-max": {
		id: "openai/gpt-5.1-codex-max",
		name: "GPT-5.1 Codex Max",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.25,
			output: 10,
			cacheRead: .125,
			cacheWrite: 0
		},
		contextWindow: 4e5,
		maxTokens: 128e3
	},
	"openai/gpt-5.1-codex-mini": {
		id: "openai/gpt-5.1-codex-mini",
		name: "GPT-5.1 Codex mini",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .25,
			output: 2,
			cacheRead: .03,
			cacheWrite: 0
		},
		contextWindow: 4e5,
		maxTokens: 128e3
	},
	"openai/gpt-5.1-thinking": {
		id: "openai/gpt-5.1-thinking",
		name: "OpenAI: GPT 5.1 Thinking",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.25,
			output: 10,
			cacheRead: .125,
			cacheWrite: 0
		},
		contextWindow: 4e5,
		maxTokens: 128e3
	},
	"openai/gpt-5.1-thinking-fast": {
		id: "openai/gpt-5.1-thinking-fast",
		name: "OpenAI: GPT 5.1 Thinking (Fast)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2.5,
			output: 20,
			cacheRead: .25,
			cacheWrite: 0
		},
		contextWindow: 4e5,
		maxTokens: 128e3
	},
	"openai/gpt-5.2": {
		id: "openai/gpt-5.2",
		name: "GPT-5.2",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.75,
			output: 14,
			cacheRead: .175,
			cacheWrite: 0
		},
		contextWindow: 4e5,
		maxTokens: 128e3
	},
	"openai/gpt-5.2-codex": {
		id: "openai/gpt-5.2-codex",
		name: "GPT-5.2 Codex",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.75,
			output: 14,
			cacheRead: .175,
			cacheWrite: 0
		},
		contextWindow: 4e5,
		maxTokens: 128e3
	},
	"openai/gpt-5.2-fast": {
		id: "openai/gpt-5.2-fast",
		name: "OpenAI: GPT 5.2 (Fast)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 3.5,
			output: 28,
			cacheRead: .35,
			cacheWrite: 0
		},
		contextWindow: 4e5,
		maxTokens: 128e3
	},
	"openai/gpt-5.2-pro": {
		id: "openai/gpt-5.2-pro",
		name: "GPT-5.2 Pro",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 21,
			output: 168,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 4e5,
		maxTokens: 128e3
	},
	"openai/gpt-5.3-codex": {
		id: "openai/gpt-5.3-codex",
		name: "GPT-5.3 Codex",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.75,
			output: 14,
			cacheRead: .175,
			cacheWrite: 0
		},
		contextWindow: 4e5,
		maxTokens: 128e3
	},
	"openai/gpt-5.3-codex-fast": {
		id: "openai/gpt-5.3-codex-fast",
		name: "OpenAI: GPT 5.3 Codex (Fast)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 3.5,
			output: 28,
			cacheRead: .35,
			cacheWrite: 0
		},
		contextWindow: 4e5,
		maxTokens: 128e3
	},
	"openai/gpt-5.4": {
		id: "openai/gpt-5.4",
		name: "GPT-5.4",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2.5,
			output: 15,
			cacheRead: .25,
			cacheWrite: 0
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-5.4-fast": {
		id: "openai/gpt-5.4-fast",
		name: "OpenAI: GPT 5.4 (Fast)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 5,
			output: 30,
			cacheRead: .5,
			cacheWrite: 0
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-5.4-mini": {
		id: "openai/gpt-5.4-mini",
		name: "GPT-5.4 mini",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .75,
			output: 4.5,
			cacheRead: .075,
			cacheWrite: 0
		},
		contextWindow: 4e5,
		maxTokens: 128e3
	},
	"openai/gpt-5.4-mini-fast": {
		id: "openai/gpt-5.4-mini-fast",
		name: "OpenAI: GPT 5.4 Mini (Fast)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.5,
			output: 9,
			cacheRead: .15,
			cacheWrite: 0
		},
		contextWindow: 4e5,
		maxTokens: 128e3
	},
	"openai/gpt-5.4-nano": {
		id: "openai/gpt-5.4-nano",
		name: "GPT-5.4 nano",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .2,
			output: 1.25,
			cacheRead: .02,
			cacheWrite: 0
		},
		contextWindow: 4e5,
		maxTokens: 128e3
	},
	"openai/gpt-5.4-pro": {
		id: "openai/gpt-5.4-pro",
		name: "GPT-5.4 Pro",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 30,
			output: 180,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-5.5": {
		id: "openai/gpt-5.5",
		name: "GPT-5.5",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 5,
			output: 30,
			cacheRead: .5,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"openai/gpt-5.5-fast": {
		id: "openai/gpt-5.5-fast",
		name: "OpenAI: GPT 5.5 (Fast)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 12.5,
			output: 75,
			cacheRead: 1.25,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"openai/gpt-5.5-pro": {
		id: "openai/gpt-5.5-pro",
		name: "GPT-5.5 Pro",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 30,
			output: 180,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"openai/gpt-5.6-luna": {
		id: "openai/gpt-5.6-luna",
		name: "GPT-5.6 Luna",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .2,
			output: 1.2,
			cacheRead: .02,
			cacheWrite: .25
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-5.6-luna-fast": {
		id: "openai/gpt-5.6-luna-fast",
		name: "OpenAI: GPT 5.6 Luna (Fast)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .4,
			output: 2.4,
			cacheRead: .04,
			cacheWrite: .5
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-5.6-luna-pro": {
		id: "openai/gpt-5.6-luna-pro",
		name: "GPT-5.6 Luna",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .2,
			output: 1.2,
			cacheRead: .02,
			cacheWrite: .25
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-5.6-sol": {
		id: "openai/gpt-5.6-sol",
		name: "GPT-5.6 Sol",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 5,
			output: 30,
			cacheRead: .5,
			cacheWrite: 6.25
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-5.6-sol-fast": {
		id: "openai/gpt-5.6-sol-fast",
		name: "OpenAI: GPT 5.6 Sol (Fast)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 10,
			output: 60,
			cacheRead: 1,
			cacheWrite: 12.5
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-5.6-sol-pro": {
		id: "openai/gpt-5.6-sol-pro",
		name: "GPT-5.6 Sol",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 5,
			output: 30,
			cacheRead: .5,
			cacheWrite: 6.25
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-5.6-terra": {
		id: "openai/gpt-5.6-terra",
		name: "GPT-5.6 Terra",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 12,
			cacheRead: .2,
			cacheWrite: 2.5
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-5.6-terra-fast": {
		id: "openai/gpt-5.6-terra-fast",
		name: "OpenAI: GPT 5.6 Terra (Fast)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 4,
			output: 24,
			cacheRead: .4,
			cacheWrite: 5
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-5.6-terra-pro": {
		id: "openai/gpt-5.6-terra-pro",
		name: "GPT-5.6 Terra",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 12,
			cacheRead: .2,
			cacheWrite: 2.5
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-6-astra": {
		id: "openai/gpt-6-astra",
		name: "GPT-6 Astra",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 10,
			output: 50,
			cacheRead: 1,
			cacheWrite: 12.5
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-6-astra-fast": {
		id: "openai/gpt-6-astra-fast",
		name: "OpenAI: GPT-6 Astra (Fast) ($$$$)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 20,
			output: 100,
			cacheRead: 2,
			cacheWrite: 25
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-6-astra-pro": {
		id: "openai/gpt-6-astra-pro",
		name: "OpenAI: GPT-6 Astra Pro ($$$$)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 10,
			output: 50,
			cacheRead: 1,
			cacheWrite: 12.5
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-6-luna": {
		id: "openai/gpt-6-luna",
		name: "GPT-6 Luna",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .1,
			output: .5,
			cacheRead: .01,
			cacheWrite: .125
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-6-luna-fast": {
		id: "openai/gpt-6-luna-fast",
		name: "OpenAI: GPT-6 Luna (Fast)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .2,
			output: 1,
			cacheRead: .02,
			cacheWrite: .25
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-6-luna-pro": {
		id: "openai/gpt-6-luna-pro",
		name: "OpenAI: GPT-6 Luna Pro",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .1,
			output: .5,
			cacheRead: .01,
			cacheWrite: .125
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-6-sol": {
		id: "openai/gpt-6-sol",
		name: "GPT-6 Sol",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 10,
			cacheRead: .2,
			cacheWrite: 2.5
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-6-sol-fast": {
		id: "openai/gpt-6-sol-fast",
		name: "OpenAI: GPT-6 Sol (Fast)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 4,
			output: 20,
			cacheRead: .4,
			cacheWrite: 5
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-6-sol-pro": {
		id: "openai/gpt-6-sol-pro",
		name: "OpenAI: GPT-6 Sol Pro",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 10,
			cacheRead: .2,
			cacheWrite: 2.5
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-6.1-sol": {
		id: "openai/gpt-6.1-sol",
		name: "GPT-6.1 Sol",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 10,
			cacheRead: .1,
			cacheWrite: 2.5
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-6.1-sol-fast": {
		id: "openai/gpt-6.1-sol-fast",
		name: "OpenAI: GPT-6.1 Sol (Fast)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 4,
			output: 20,
			cacheRead: .2,
			cacheWrite: 5
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-6.1-sol-pro": {
		id: "openai/gpt-6.1-sol-pro",
		name: "OpenAI: GPT-6.1 Sol Pro",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 10,
			cacheRead: .1,
			cacheWrite: 2.5
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-6.1-terra": {
		id: "openai/gpt-6.1-terra",
		name: "OpenAI: GPT-6.1 Terra",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1,
			output: 5,
			cacheRead: .05,
			cacheWrite: 1.25
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-6.1-terra-fast": {
		id: "openai/gpt-6.1-terra-fast",
		name: "OpenAI: GPT-6.1 Terra (Fast)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 10,
			cacheRead: .1,
			cacheWrite: 2.5
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-6.1-terra-pro": {
		id: "openai/gpt-6.1-terra-pro",
		name: "OpenAI: GPT-6.1 Terra Pro",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1,
			output: 5,
			cacheRead: .05,
			cacheWrite: 1.25
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-6.2-astra": {
		id: "openai/gpt-6.2-astra",
		name: "OpenAI: GPT-6.2 Astra",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 8,
			output: 40,
			cacheRead: .4,
			cacheWrite: 10
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-6.2-astra-fast": {
		id: "openai/gpt-6.2-astra-fast",
		name: "OpenAI: GPT-6.2 Astra (Fast) ($$$$)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 16,
			output: 80,
			cacheRead: .8,
			cacheWrite: 20
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-6.2-astra-pro": {
		id: "openai/gpt-6.2-astra-pro",
		name: "OpenAI: GPT-6.2 Astra Pro ($$$$)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 8,
			output: 40,
			cacheRead: .4,
			cacheWrite: 10
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-6.2-sol": {
		id: "openai/gpt-6.2-sol",
		name: "OpenAI: GPT-6.2 Sol",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 10,
			cacheRead: .1,
			cacheWrite: 2.5
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-6.2-sol-fast": {
		id: "openai/gpt-6.2-sol-fast",
		name: "OpenAI: GPT-6.2 Sol (Fast)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 4,
			output: 20,
			cacheRead: .2,
			cacheWrite: 5
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-6.2-sol-pro": {
		id: "openai/gpt-6.2-sol-pro",
		name: "OpenAI: GPT-6.2 Sol Pro",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 10,
			cacheRead: .1,
			cacheWrite: 2.5
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-6.3-astra": {
		id: "openai/gpt-6.3-astra",
		name: "OpenAI: GPT-6.3 Astra",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 8,
			output: 40,
			cacheRead: .4,
			cacheWrite: 10
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-6.3-astra-fast": {
		id: "openai/gpt-6.3-astra-fast",
		name: "OpenAI: GPT-6.3 Astra (Fast) ($$$$)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 16,
			output: 80,
			cacheRead: .8,
			cacheWrite: 20
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"openai/gpt-audio": {
		id: "openai/gpt-audio",
		name: "GPT-Audio",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: 2.5,
			output: 10,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 128e3,
		maxTokens: 16384
	},
	"openai/gpt-audio-mini": {
		id: "openai/gpt-audio-mini",
		name: "GPT-Audio Mini",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .6,
			output: 2.4,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 128e3,
		maxTokens: 16384
	},
	"openai/gpt-chat-latest": {
		id: "openai/gpt-chat-latest",
		name: "OpenAI: GPT Chat Latest",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: 5,
			output: 30,
			cacheRead: .5,
			cacheWrite: 0
		},
		contextWindow: 4e5,
		maxTokens: 128e3
	},
	"openai/gpt-oss-120b": {
		id: "openai/gpt-oss-120b",
		name: "GPT OSS 120B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .1,
			output: .5,
			cacheRead: .1,
			cacheWrite: 0
		},
		contextWindow: 131072,
		maxTokens: 131072
	},
	"openai/gpt-oss-120b:tee": {
		id: "openai/gpt-oss-120b:tee",
		name: "OpenAI: gpt-oss-120b (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .12,
			output: .5,
			cacheRead: .042,
			cacheWrite: 0
		},
		contextWindow: 131072,
		maxTokens: 65536
	},
	"openai/gpt-oss-20b": {
		id: "openai/gpt-oss-20b",
		name: "GPT OSS 20B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .03,
			output: .14,
			cacheRead: .03,
			cacheWrite: 0
		},
		contextWindow: 131072,
		maxTokens: 32768
	},
	"openai/gpt-oss-safeguard-120b": {
		id: "openai/gpt-oss-safeguard-120b",
		name: "OpenAI: GPT OSS Safeguard 120B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .15,
			output: .6,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 128e3,
		maxTokens: 16e3
	},
	"openai/gpt-oss-safeguard-20b": {
		id: "openai/gpt-oss-safeguard-20b",
		name: "GPT OSS Safeguard 20B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .07,
			output: .2,
			cacheRead: .09,
			cacheWrite: 0
		},
		contextWindow: 131072,
		maxTokens: 65536
	},
	"openai/o3-mini": {
		id: "openai/o3-mini",
		name: "OpenAI: o3-mini",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 1.1,
			output: 4.4,
			cacheRead: .55,
			cacheWrite: 0
		},
		contextWindow: 2e5,
		maxTokens: 1e5
	},
	"openrouter/auto": {
		id: "openrouter/auto",
		name: "Auto Router",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 2e6,
		maxTokens: 32768
	},
	"openrouter/free": {
		id: "openrouter/free",
		name: "OpenRouter Free Models Router",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 2e5,
		maxTokens: 32768
	},
	"paperinstruments/ultramarine-1-flash": {
		id: "paperinstruments/ultramarine-1-flash",
		name: "Ultramarine 1 Flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .15,
			output: .5,
			cacheRead: .03,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 131e3
	},
	"particle-ai/particle-1": {
		id: "particle-ai/particle-1",
		name: "Particle AI: Particle-1",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .07,
			output: .5,
			cacheRead: .03,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 131072
	},
	"particle-ai/particle-1:free": {
		id: "particle-ai/particle-1:free",
		name: "Particle AI: Particle-1 (free)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 131072
	},
	"particle/particle-1": {
		id: "particle/particle-1",
		name: "Particle-1",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .07,
			output: .5,
			cacheRead: .03,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 1048576
	},
	"perceptron/perceptron-mk1.5": {
		id: "perceptron/perceptron-mk1.5",
		name: "Perceptron: Perceptron Mk1.5",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .15,
			output: 1.5,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 36864,
		maxTokens: 8192
	},
	"prime-intellect/intellect-4": {
		id: "prime-intellect/intellect-4",
		name: "Prime Intellect: INTELLECT-4",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .1,
			output: .4,
			cacheRead: .01,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 131072
	},
	"prime-intellect/intellect-4:free": {
		id: "prime-intellect/intellect-4:free",
		name: "Prime Intellect: INTELLECT-4 (free)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 131072
	},
	"prism-ml/ternary-bonsai-2-27b": {
		id: "prism-ml/ternary-bonsai-2-27b",
		name: "PrismML: Ternary Bonsai 2 27B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .075,
			output: .5,
			cacheRead: .0375,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 32768
	},
	"prism-ml/ternary-bonsai-2-9b": {
		id: "prism-ml/ternary-bonsai-2-9b",
		name: "PrismML: Ternary Bonsai 2 9B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .08,
			output: .13,
			cacheRead: .04,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 65536
	},
	"quiverai/arrow-2": {
		id: "quiverai/arrow-2",
		name: "Arrow 2",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 4,
			output: 20,
			cacheRead: .4,
			cacheWrite: 5
		},
		contextWindow: 131072,
		maxTokens: 131072
	},
	"quiverai/arrow-2-telos": {
		id: "quiverai/arrow-2-telos",
		name: "Arrow 2 Telos",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 6,
			output: 30,
			cacheRead: .6,
			cacheWrite: 7.5
		},
		contextWindow: 131072,
		maxTokens: 131072
	},
	"quiverai/arrow-2.5": {
		id: "quiverai/arrow-2.5",
		name: "Arrow 2.5",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 4,
			output: 20,
			cacheRead: .4,
			cacheWrite: 5
		},
		contextWindow: 131072,
		maxTokens: 65536
	},
	"quiverai/arrow-2.5-telos": {
		id: "quiverai/arrow-2.5-telos",
		name: "Arrow 2.5 Telos",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 6,
			output: 30,
			cacheRead: .6,
			cacheWrite: 7.5
		},
		contextWindow: 131072,
		maxTokens: 125e3
	},
	"qwen/qwen-2.5-72b-instruct": {
		id: "qwen/qwen-2.5-72b-instruct",
		name: "Qwen2.5 72B Instruct",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .36,
			output: .4,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 32768,
		maxTokens: 16384
	},
	"qwen/qwen-plus": {
		id: "qwen/qwen-plus",
		name: "Qwen Plus",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .26,
			output: .78,
			cacheRead: .052,
			cacheWrite: .325
		},
		contextWindow: 1e6,
		maxTokens: 32768
	},
	"qwen/qwen3-14b": {
		id: "qwen/qwen3-14b",
		name: "Qwen: Qwen3 14B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .12,
			output: .24,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 40960,
		maxTokens: 16384
	},
	"qwen/qwen3-235b-a22b-2507": {
		id: "qwen/qwen3-235b-a22b-2507",
		name: "Qwen: Qwen3 235B A22B Instruct 2507",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .14,
			output: .8,
			cacheRead: .05,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 16384
	},
	"qwen/qwen3-30b-a3b": {
		id: "qwen/qwen3-30b-a3b",
		name: "Qwen3 30B A3B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .12,
			output: .5,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 40960,
		maxTokens: 16384
	},
	"qwen/qwen3-30b-a3b-instruct-2507": {
		id: "qwen/qwen3-30b-a3b-instruct-2507",
		name: "Qwen: Qwen3 30B A3B Instruct 2507",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .09,
			output: .3,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 16384
	},
	"qwen/qwen3-30b-a3b-instruct-2507:tee": {
		id: "qwen/qwen3-30b-a3b-instruct-2507:tee",
		name: "Qwen: Qwen3 30B A3B Instruct 2507 (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .1,
			output: .32,
			cacheRead: .05,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 65536
	},
	"qwen/qwen3-32b": {
		id: "qwen/qwen3-32b",
		name: "Qwen3 32B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .15,
			output: .6,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 128e3,
		maxTokens: 16384
	},
	"qwen/qwen3-coder": {
		id: "qwen/qwen3-coder",
		name: "Qwen: Qwen3 Coder 480B A35B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .3,
			output: 1,
			cacheRead: .1,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 65536
	},
	"qwen/qwen3-coder-30b-a3b-instruct": {
		id: "qwen/qwen3-coder-30b-a3b-instruct",
		name: "Qwen3-Coder 30B-A3B Instruct",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .15,
			output: .6,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 8192
	},
	"qwen/qwen3-coder-flash": {
		id: "qwen/qwen3-coder-flash",
		name: "Qwen3 Coder Flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .195,
			output: .975,
			cacheRead: .039,
			cacheWrite: .24375
		},
		contextWindow: 1e6,
		maxTokens: 65536
	},
	"qwen/qwen3-coder-next": {
		id: "qwen/qwen3-coder-next",
		name: "Qwen3 Coder Next",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .5,
			output: 1.2,
			cacheRead: .07,
			cacheWrite: 0
		},
		contextWindow: 256e3,
		maxTokens: 235929
	},
	"qwen/qwen3-coder-next:tee": {
		id: "qwen/qwen3-coder-next:tee",
		name: "Qwen: Qwen3 Coder Next (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .11,
			output: .8,
			cacheRead: .0495,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 65536
	},
	"qwen/qwen3-next-80b-a3b-instruct": {
		id: "qwen/qwen3-next-80b-a3b-instruct",
		name: "Qwen3-Next 80B-A3B Instruct",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .09,
			output: 1.1,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 32768
	},
	"qwen/qwen3-vl-235b-a22b-instruct": {
		id: "qwen/qwen3-vl-235b-a22b-instruct",
		name: "Qwen3 VL 235B A22B Instruct",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .21,
			output: 1.9,
			cacheRead: .1,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 32768
	},
	"qwen/qwen3-vl-30b-a3b-instruct": {
		id: "qwen/qwen3-vl-30b-a3b-instruct",
		name: "Qwen3 VL 30B A3B Instruct",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .15,
			output: .6,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 32768
	},
	"qwen/qwen3-vl-30b-a3b-instruct:tee": {
		id: "qwen/qwen3-vl-30b-a3b-instruct:tee",
		name: "Qwen: Qwen3 VL 30B A3B Instruct (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .17,
			output: .65,
			cacheRead: .085,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 16384
	},
	"qwen/qwen3-vl-8b-instruct": {
		id: "qwen/qwen3-vl-8b-instruct",
		name: "Qwen: Qwen3 VL 8B Instruct",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .25,
			output: .75,
			cacheRead: .12,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 32768
	},
	"qwen/qwen3.5-122b-a10b": {
		id: "qwen/qwen3.5-122b-a10b",
		name: "Qwen3.5 122B-A10B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .26,
			output: 2.08,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 65536
	},
	"qwen/qwen3.5-27b": {
		id: "qwen/qwen3.5-27b",
		name: "Qwen3.5 27B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .26,
			output: 2.6,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 65536
	},
	"qwen/qwen3.5-27b:tee": {
		id: "qwen/qwen3.5-27b:tee",
		name: "Qwen: Qwen3.5-27B (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .225,
			output: 1.88,
			cacheRead: .05625,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 65536
	},
	"qwen/qwen3.5-35b-a3b": {
		id: "qwen/qwen3.5-35b-a3b",
		name: "Qwen3.5 35B-A3B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .14,
			output: 1,
			cacheRead: .05,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 65536
	},
	"qwen/qwen3.5-397b-a17b": {
		id: "qwen/qwen3.5-397b-a17b",
		name: "Qwen3.5 397B-A17B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .5,
			output: 3.6,
			cacheRead: .3,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 65536
	},
	"qwen/qwen3.5-9b": {
		id: "qwen/qwen3.5-9b",
		name: "Qwen3.5 9B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .085,
			output: .125,
			cacheRead: .0765,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 65536
	},
	"qwen/qwen3.5-flash": {
		id: "qwen/qwen3.5-flash",
		name: "Qwen: Qwen 3.5 Flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .1,
			output: .4,
			cacheRead: .01,
			cacheWrite: .125
		},
		contextWindow: 1e6,
		maxTokens: 64e3
	},
	"qwen/qwen3.5-flash-02-23": {
		id: "qwen/qwen3.5-flash-02-23",
		name: "Qwen: Qwen3.5-Flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .065,
			output: .26,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 65536
	},
	"qwen/qwen3.5-plus": {
		id: "qwen/qwen3.5-plus",
		name: "Qwen: Qwen 3.5 Plus",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .4,
			output: 2.4,
			cacheRead: .04,
			cacheWrite: .5
		},
		contextWindow: 1e6,
		maxTokens: 64e3
	},
	"qwen/qwen3.5-plus-02-15": {
		id: "qwen/qwen3.5-plus-02-15",
		name: "Qwen: Qwen3.5 Plus 2026-02-15",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .26,
			output: 1.56,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 65536
	},
	"qwen/qwen3.5-plus-20260420": {
		id: "qwen/qwen3.5-plus-20260420",
		name: "Qwen: Qwen3.5 Plus 2026-04-20",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .3,
			output: 1.8,
			cacheRead: .03,
			cacheWrite: .375
		},
		contextWindow: 1e6,
		maxTokens: 65536
	},
	"qwen/qwen3.6-27b": {
		id: "qwen/qwen3.6-27b",
		name: "Qwen3.6 27B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .6,
			output: 3.6,
			cacheRead: .1,
			cacheWrite: 0
		},
		contextWindow: 256e3,
		maxTokens: 235929
	},
	"qwen/qwen3.6-27b:tee": {
		id: "qwen/qwen3.6-27b:tee",
		name: "Qwen: Qwen3.6 27B (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .31,
			output: 3.04,
			cacheRead: .1178,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 65536
	},
	"qwen/qwen3.6-35b-a3b": {
		id: "qwen/qwen3.6-35b-a3b",
		name: "Qwen3.6 35B-A3B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .375,
			output: 2.25,
			cacheRead: .108,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 65536
	},
	"qwen/qwen3.6-flash": {
		id: "qwen/qwen3.6-flash",
		name: "Qwen3.6 Flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .1875,
			output: 1.125,
			cacheRead: .01875,
			cacheWrite: .234375
		},
		contextWindow: 1e6,
		maxTokens: 65536
	},
	"qwen/qwen3.6-plus": {
		id: "qwen/qwen3.6-plus",
		name: "Qwen3.6 Plus",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .5,
			output: 3,
			cacheRead: .05,
			cacheWrite: .625
		},
		contextWindow: 1e6,
		maxTokens: 64e3
	},
	"qwen/qwen3.7-flash": {
		id: "qwen/qwen3.7-flash",
		name: "Qwen3.7 Flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .03,
			output: .13,
			cacheRead: .006,
			cacheWrite: .038
		},
		contextWindow: 991e3,
		maxTokens: 64e3
	},
	"qwen/qwen3.7-max": {
		id: "qwen/qwen3.7-max",
		name: "Qwen3.7 Max",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 2.5,
			output: 7.5,
			cacheRead: .5,
			cacheWrite: 3.125
		},
		contextWindow: 991e3,
		maxTokens: 64e3
	},
	"qwen/qwen3.7-plus": {
		id: "qwen/qwen3.7-plus",
		name: "Qwen3.7 Plus",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .4,
			output: 1.6,
			cacheRead: .08,
			cacheWrite: .5
		},
		contextWindow: 1e6,
		maxTokens: 64e3
	},
	"qwen/qwen3.8-2.4t-a95b": {
		id: "qwen/qwen3.8-2.4t-a95b",
		name: "Qwen3.8 2.4T A95B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 2,
			output: 6,
			cacheRead: .25,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 131072
	},
	"qwen/qwen3.8-27b": {
		id: "qwen/qwen3.8-27b",
		name: "Qwen3.8 27B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .5,
			output: 3,
			cacheRead: .1,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 262143
	},
	"qwen/qwen3.8-27b:tee": {
		id: "qwen/qwen3.8-27b:tee",
		name: "Qwen: Qwen3.8 27B (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .04,
			output: 1.25,
			cacheRead: .01632,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 131072
	},
	"qwen/qwen3.8-flash": {
		id: "qwen/qwen3.8-flash",
		name: "Qwen3.8 Flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .15,
			output: .47,
			cacheRead: .016,
			cacheWrite: .2
		},
		contextWindow: 991e3,
		maxTokens: 128e3
	},
	"qwen/qwen3.8-max": {
		id: "qwen/qwen3.8-max",
		name: "Qwen: Qwen 3.8 Max",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 6,
			cacheRead: .25,
			cacheWrite: 2.5
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"qwen/qwen3.8-max-0902": {
		id: "qwen/qwen3.8-max-0902",
		name: "Qwen3.8 Max 0902",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 6,
			cacheRead: .25,
			cacheWrite: 2.5
		},
		contextWindow: 991e3,
		maxTokens: 128e3
	},
	"qwen/qwen3.8-max-prime": {
		id: "qwen/qwen3.8-max-prime",
		name: "Qwen 3.8 Max Prime",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 4,
			output: 12,
			cacheRead: .5,
			cacheWrite: 5
		},
		contextWindow: 1e6,
		maxTokens: 131072
	},
	"qwen/qwen3.8-omni-flash": {
		id: "qwen/qwen3.8-omni-flash",
		name: "Qwen3.8 Omni Flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .15,
			output: .47,
			cacheRead: .016,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 131072
	},
	"qwen/qwen4-35b-a3b": {
		id: "qwen/qwen4-35b-a3b",
		name: "Qwen: Qwen4 35B A3B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .06,
			output: .36,
			cacheRead: .003,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 262144
	},
	"qwen/qwen4-35b-a3b:tee": {
		id: "qwen/qwen4-35b-a3b:tee",
		name: "Qwen: Qwen4 35B A3B (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .029,
			output: .175,
			cacheRead: .00145,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 235929
	},
	"qwen/qwen4-max": {
		id: "qwen/qwen4-max",
		name: "Qwen: Qwen4 Max",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.5,
			output: 4.5,
			cacheRead: .075,
			cacheWrite: 1.875
		},
		contextWindow: 1e6,
		maxTokens: 131072
	},
	"radixark/daisyrose-27b": {
		id: "radixark/daisyrose-27b",
		name: "RadixArk: DaisyRose 27B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .2,
			output: 2.5,
			cacheRead: .05,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 262144
	},
	"recursive/flint-v1.1": {
		id: "recursive/flint-v1.1",
		name: "Recursive: Flint v1.1",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 262144
	},
	"recursive/flint-v1.1:free": {
		id: "recursive/flint-v1.1:free",
		name: "Recursive: Flint 1.1 (free)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 235929
	},
	"reflection/beam-1.0-501b-a23b": {
		id: "reflection/beam-1.0-501b-a23b",
		name: "Reflection: Beam 1.0 501B A23B",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .125,
			output: .4,
			cacheRead: .015,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 131072
	},
	"reflection/beam-contributor": {
		id: "reflection/beam-contributor",
		name: "Reflection: Beam 1.0 Contributor",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 131072
	},
	"rekaai/reka-edge": {
		id: "rekaai/reka-edge",
		name: "Reka Edge",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: .1,
			output: .1,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 16384,
		maxTokens: 14745
	},
	"relace/relace-search": {
		id: "relace/relace-search",
		name: "Relace: Relace Search",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: 1,
			output: 3,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 256e3,
		maxTokens: 128e3
	},
	"sakana/fugu-max": {
		id: "sakana/fugu-max",
		name: "Fugu Max",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 6,
			cacheRead: .25,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"sakana/fugu-ultra": {
		id: "sakana/fugu-ultra",
		name: "Fugu Ultra",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 5,
			output: 30,
			cacheRead: .5,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"sakana/fugu-ultra-v2": {
		id: "sakana/fugu-ultra-v2",
		name: "Fugu Ultra v2",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 5,
			output: 30,
			cacheRead: .5,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"sakana/sakana-namazu": {
		id: "sakana/sakana-namazu",
		name: "Sakana Namazu",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.9,
			output: 6,
			cacheRead: .3,
			cacheWrite: 0
		},
		contextWindow: 256e3,
		maxTokens: 65536
	},
	"scaledown/toolcall": {
		id: "scaledown/toolcall",
		name: "ScaleDown: Toolcall",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 4096
	},
	"scaledown/toolcall-fast": {
		id: "scaledown/toolcall-fast",
		name: "ScaleDown: Toolcall Fast",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: .04,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 1e5,
		maxTokens: 9e4
	},
	"scaledown/toolcall:free": {
		id: "scaledown/toolcall:free",
		name: "ScaleDown: Toolcall (free)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text"],
		cost: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 9e5
	},
	"stealth/glyph-cluster": {
		id: "stealth/glyph-cluster",
		name: "Glyph Cluster",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 256e3,
		maxTokens: 256e3
	},
	"stepfun/step-3.7-flash": {
		id: "stepfun/step-3.7-flash",
		name: "Step 3.7 Flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .2,
			output: 1.15,
			cacheRead: .04,
			cacheWrite: 0
		},
		contextWindow: 256e3,
		maxTokens: 256e3
	},
	"stepfun/step-5": {
		id: "stepfun/step-5",
		name: "StepFun: Step 5",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1,
			output: 2.7,
			cacheRead: .1,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 64e3
	},
	"stepfun/step-5-preview": {
		id: "stepfun/step-5-preview",
		name: "Step 5 Preview",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1,
			output: 2.7,
			cacheRead: .1,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 64e3
	},
	"subquadratic/subq-savant-1.4": {
		id: "subquadratic/subq-savant-1.4",
		name: "SubQ Savant 1.4",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .05,
			output: .25,
			cacheRead: .005,
			cacheWrite: 0
		},
		contextWindow: 4194304,
		maxTokens: 4194304
	},
	"subquadratic/subq-savant-1.5": {
		id: "subquadratic/subq-savant-1.5",
		name: "Subquadratic: SubQ Savant 1.5 (new)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .05,
			output: .25,
			cacheRead: .005,
			cacheWrite: 0
		},
		contextWindow: 4194304,
		maxTokens: 32768
	},
	"tencent/hy3": {
		id: "tencent/hy3",
		name: "Hy3",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .14,
			output: .58,
			cacheRead: .035,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 262144
	},
	"tencent/hy4": {
		id: "tencent/hy4",
		name: "Tencent: Hy4",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .834,
			output: 2.501,
			cacheRead: .042,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 65536
	},
	"tencent/hy4-flash": {
		id: "tencent/hy4-flash",
		name: "Tencent: Hy4 flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .07,
			output: .281,
			cacheRead: .003,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 64e3
	},
	"tencent/hy4-preview": {
		id: "tencent/hy4-preview",
		name: "Hy4 preview",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .834,
			output: 2.501,
			cacheRead: .042,
			cacheWrite: 0
		},
		contextWindow: 1024e3,
		maxTokens: 64e3
	},
	"tencent/hy4.1-flash": {
		id: "tencent/hy4.1-flash",
		name: "Tencent: Hy4.1 flash (new)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .056,
			output: .2248,
			cacheRead: .0024,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 131072
	},
	"tencent/hy4.1-flash:tee": {
		id: "tencent/hy4.1-flash:tee",
		name: "Tencent: Hy4.1 flash (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .6,
			output: 2.4,
			cacheRead: .06,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 65536
	},
	"thinkingmachines/inkling": {
		id: "thinkingmachines/inkling",
		name: "Inkling",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.2,
			output: 5,
			cacheRead: .27,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 262144
	},
	"thinkingmachines/inkling-2-mini": {
		id: "thinkingmachines/inkling-2-mini",
		name: "Thinking Machines: Inkling 2 Mini",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .15,
			output: .5,
			cacheRead: .015,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 65536
	},
	"thinkingmachines/inkling-2-mini:tee": {
		id: "thinkingmachines/inkling-2-mini:tee",
		name: "Thinking Machines: Inkling 2 Mini (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .06,
			output: .24,
			cacheRead: .02838,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 65536
	},
	"thinkingmachines/inkling-2-small": {
		id: "thinkingmachines/inkling-2-small",
		name: "Thinking Machines: Inkling 2 Small",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .3,
			output: 1,
			cacheRead: .03,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 262144
	},
	"thinkingmachines/inkling-2-small:tee": {
		id: "thinkingmachines/inkling-2-small:tee",
		name: "Thinking Machines: Inkling 2 Small (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .3,
			output: 1,
			cacheRead: .03,
			cacheWrite: 0
		},
		contextWindow: 524288,
		maxTokens: 262144
	},
	"thinkingmachines/inkling-small": {
		id: "thinkingmachines/inkling-small",
		name: "Inkling Small",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .45,
			output: 1.2,
			cacheRead: .1,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 1e6
	},
	"upstage/solar-mini-4-5": {
		id: "upstage/solar-mini-4-5",
		name: "Upstage: Solar Mini 4.5",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .03,
			output: .12,
			cacheRead: .003,
			cacheWrite: 0
		},
		contextWindow: 524288,
		maxTokens: 131072
	},
	"upstage/solar-mini-4-5-free": {
		id: "upstage/solar-mini-4-5-free",
		name: "Upstage: Solar Mini 4.5 (free)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 524288,
		maxTokens: 131072
	},
	"upstage/solar-pro-4-contributor": {
		id: "upstage/solar-pro-4-contributor",
		name: "Upstage: Solar Pro 4 Contributor",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .09,
			output: .36,
			cacheRead: .018,
			cacheWrite: 0
		},
		contextWindow: 524288,
		maxTokens: 131072
	},
	"upstage/solar-pro4": {
		id: "upstage/solar-pro4",
		name: "Upstage: Solar Pro 4",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .15,
			output: .6,
			cacheRead: .03,
			cacheWrite: 0
		},
		contextWindow: 524288,
		maxTokens: 131072
	},
	"x-ai/grok-4.20": {
		id: "x-ai/grok-4.20",
		name: "SpaceXSI: Grok 4.20",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.25,
			output: 2.5,
			cacheRead: .2,
			cacheWrite: 0
		},
		contextWindow: 2e6,
		maxTokens: 18e5
	},
	"x-ai/grok-4.20-multi-agent-beta": {
		id: "x-ai/grok-4.20-multi-agent-beta",
		name: "SpaceXSI: Grok 4.20 Multi Agent Beta",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.25,
			output: 2.5,
			cacheRead: .2,
			cacheWrite: 0
		},
		contextWindow: 2e6,
		maxTokens: 2e6
	},
	"x-ai/grok-4.20-non-reasoning": {
		id: "x-ai/grok-4.20-non-reasoning",
		name: "SpaceXSI: Grok 4.20 Non-Reasoning",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: 1.25,
			output: 2.5,
			cacheRead: .2,
			cacheWrite: 0
		},
		contextWindow: 2e6,
		maxTokens: 2e6
	},
	"x-ai/grok-4.20-non-reasoning-beta": {
		id: "x-ai/grok-4.20-non-reasoning-beta",
		name: "SpaceXSI: Grok 4.20 Beta Non-Reasoning",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: false,
		input: ["text", "image"],
		cost: {
			input: 1.25,
			output: 2.5,
			cacheRead: .2,
			cacheWrite: 0
		},
		contextWindow: 2e6,
		maxTokens: 2e6
	},
	"x-ai/grok-4.20-reasoning": {
		id: "x-ai/grok-4.20-reasoning",
		name: "SpaceXSI: Grok 4.20 Reasoning",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.25,
			output: 2.5,
			cacheRead: .2,
			cacheWrite: 0
		},
		contextWindow: 2e6,
		maxTokens: 2e6
	},
	"x-ai/grok-4.20-reasoning-beta": {
		id: "x-ai/grok-4.20-reasoning-beta",
		name: "SpaceXSI: Grok 4.20 Beta Reasoning",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.25,
			output: 2.5,
			cacheRead: .2,
			cacheWrite: 0
		},
		contextWindow: 2e6,
		maxTokens: 2e6
	},
	"x-ai/grok-4.3": {
		id: "x-ai/grok-4.3",
		name: "Grok 4.3",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.25,
			output: 2.5,
			cacheRead: .2,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 3e4
	},
	"x-ai/grok-4.5": {
		id: "x-ai/grok-4.5",
		name: "Grok 4.5",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 6,
			cacheRead: .3,
			cacheWrite: 0
		},
		contextWindow: 5e5,
		maxTokens: 5e5
	},
	"x-ai/grok-4.6": {
		id: "x-ai/grok-4.6",
		name: "Grok 4.6",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 6,
			cacheRead: .5,
			cacheWrite: 0
		},
		contextWindow: 5e5,
		maxTokens: 5e5
	},
	"x-ai/grok-4.7": {
		id: "x-ai/grok-4.7",
		name: "Grok 4.7",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 6,
			cacheRead: .5,
			cacheWrite: 0
		},
		contextWindow: 5e5,
		maxTokens: 5e5
	},
	"xiaomi/mimo-v2.6-flash": {
		id: "xiaomi/mimo-v2.6-flash",
		name: "MiMo-V2.6-Flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .14,
			output: .28,
			cacheRead: .0028,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 131072
	},
	"xiaomi/mimo-v2.6-flash-mopd": {
		id: "xiaomi/mimo-v2.6-flash-mopd",
		name: "Xiaomi: MiMo-V2.6-Flash-MOPD",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .5,
			output: 1,
			cacheRead: .05,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 32768
	},
	"xiaomi/mimo-v2.6-pro": {
		id: "xiaomi/mimo-v2.6-pro",
		name: "MiMo-V2.6-Pro",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .435,
			output: .87,
			cacheRead: .0036,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 131072
	},
	"xiaomi/mimo-v2.6-pro-ultraspeed": {
		id: "xiaomi/mimo-v2.6-pro-ultraspeed",
		name: "MiMo-V2.6-Pro-UltraSpeed",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 4.35,
			output: 8.7,
			cacheRead: .036,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 131072
	},
	"z-ai/glm-4.5": {
		id: "z-ai/glm-4.5",
		name: "GLM-4.5",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .6,
			output: 2.2,
			cacheRead: .11,
			cacheWrite: 0
		},
		contextWindow: 128e3,
		maxTokens: 96e3
	},
	"z-ai/glm-4.5-air": {
		id: "z-ai/glm-4.5-air",
		name: "GLM-4.5-Air",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .2,
			output: 1.1,
			cacheRead: .03,
			cacheWrite: 0
		},
		contextWindow: 128e3,
		maxTokens: 96e3
	},
	"z-ai/glm-4.5v": {
		id: "z-ai/glm-4.5v",
		name: "GLM-4.5V",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .6,
			output: 1.8,
			cacheRead: .11,
			cacheWrite: 0
		},
		contextWindow: 66e3,
		maxTokens: 16e3
	},
	"z-ai/glm-4.6": {
		id: "z-ai/glm-4.6",
		name: "GLM-4.6",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .6,
			output: 2.2,
			cacheRead: .11,
			cacheWrite: 0
		},
		contextWindow: 202752,
		maxTokens: 131072
	},
	"z-ai/glm-4.6v": {
		id: "z-ai/glm-4.6v",
		name: "GLM-4.6V",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .3,
			output: .9,
			cacheRead: .05,
			cacheWrite: 0
		},
		contextWindow: 131072,
		maxTokens: 32768
	},
	"z-ai/glm-4.7": {
		id: "z-ai/glm-4.7",
		name: "GLM-4.7",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .6,
			output: 2.2,
			cacheRead: .08,
			cacheWrite: 0
		},
		contextWindow: 202752,
		maxTokens: 131072
	},
	"z-ai/glm-4.7-flash": {
		id: "z-ai/glm-4.7-flash",
		name: "GLM-4.7-Flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .07,
			output: .4,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 131072,
		maxTokens: 131072
	},
	"z-ai/glm-4.7-flashx": {
		id: "z-ai/glm-4.7-flashx",
		name: "Z.ai: GLM 4.7 FlashX",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .06,
			output: .4,
			cacheRead: .01,
			cacheWrite: 0
		},
		contextWindow: 2e5,
		maxTokens: 128e3
	},
	"z-ai/glm-5": {
		id: "z-ai/glm-5",
		name: "GLM-5",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 1,
			output: 3.2,
			cacheRead: .12,
			cacheWrite: 0
		},
		contextWindow: 202800,
		maxTokens: 131072
	},
	"z-ai/glm-5-turbo": {
		id: "z-ai/glm-5-turbo",
		name: "GLM-5-Turbo",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 1.2,
			output: 4,
			cacheRead: .24,
			cacheWrite: 0
		},
		contextWindow: 202800,
		maxTokens: 131100
	},
	"z-ai/glm-5.1": {
		id: "z-ai/glm-5.1",
		name: "GLM-5.1",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 1.4,
			output: 4.4,
			cacheRead: .26,
			cacheWrite: 0
		},
		contextWindow: 204800,
		maxTokens: 131072
	},
	"z-ai/glm-5.1:tee": {
		id: "z-ai/glm-5.1:tee",
		name: "Z.ai: GLM 5.1 (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 1.95,
			output: 6.2,
			cacheRead: .312,
			cacheWrite: 0
		},
		contextWindow: 202752,
		maxTokens: 65535
	},
	"z-ai/glm-5.2": {
		id: "z-ai/glm-5.2",
		name: "GLM-5.2",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 1.4,
			output: 4.4,
			cacheRead: .26,
			cacheWrite: 0
		},
		contextWindow: 1024e3,
		maxTokens: 943718
	},
	"z-ai/glm-5.2-fast": {
		id: "z-ai/glm-5.2-fast",
		name: "Z.ai: GLM 5.2 Fast",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 2.8,
			output: 8.8,
			cacheRead: .56,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"z-ai/glm-5.3": {
		id: "z-ai/glm-5.3",
		name: "GLM-5.3",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 1.4,
			output: 4.4,
			cacheRead: .26,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 131072
	},
	"z-ai/glm-5.3-fast": {
		id: "z-ai/glm-5.3-fast",
		name: "Z.ai: GLM 5.3 Fast",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 2.1,
			output: 6.6,
			cacheRead: .21,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 262144
	},
	"z-ai/glm-5.3-flash": {
		id: "z-ai/glm-5.3-flash",
		name: "GLM-5.3-Flash",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .15,
			output: .5,
			cacheRead: .03,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 131072
	},
	"z-ai/glm-5.3-flash:tee": {
		id: "z-ai/glm-5.3-flash:tee",
		name: "Z.ai: GLM 5.3 Flash (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .08,
			output: .5,
			cacheRead: .012,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 131072
	},
	"z-ai/glm-5.3-flashx": {
		id: "z-ai/glm-5.3-flashx",
		name: "Z.ai: GLM 5.3 FlashX",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .37,
			output: 1.25,
			cacheRead: .075,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 131072
	},
	"z-ai/glm-5.3-flashx-legal": {
		id: "z-ai/glm-5.3-flashx-legal",
		name: "Z.ai: GLM 5.3 FlashX Legal",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .37,
			output: 1.25,
			cacheRead: .075,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 131072
	},
	"z-ai/glm-5.3-prime": {
		id: "z-ai/glm-5.3-prime",
		name: "Z.ai: GLM 5.3 Prime",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 1.68,
			output: 5.28,
			cacheRead: .336,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 131072
	},
	"z-ai/glm-5.3:tee": {
		id: "z-ai/glm-5.3:tee",
		name: "Z.ai: GLM 5.3 (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 1.8,
			output: 5.75,
			cacheRead: .45,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 131072
	},
	"z-ai/glm-5.4": {
		id: "z-ai/glm-5.4",
		name: "Z.ai: GLM 5.4",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.4,
			output: 4.4,
			cacheRead: .26,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 131072
	},
	"z-ai/glm-5v-turbo": {
		id: "z-ai/glm-5v-turbo",
		name: "GLM-5V-Turbo",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.2,
			output: 4,
			cacheRead: .24,
			cacheWrite: 0
		},
		contextWindow: 2e5,
		maxTokens: 128e3
	},
	"~anthropic/claude-fable-latest": {
		id: "~anthropic/claude-fable-latest",
		name: "Anthropic: Claude Fable Latest ($$$$)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 8,
			output: 40,
			cacheRead: .2,
			cacheWrite: 10
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"~anthropic/claude-haiku-latest": {
		id: "~anthropic/claude-haiku-latest",
		name: "Anthropic: Claude Haiku Latest",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .1,
			output: .5,
			cacheRead: .01,
			cacheWrite: .125
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"~anthropic/claude-opus-latest": {
		id: "~anthropic/claude-opus-latest",
		name: "Anthropic: Claude Opus Latest",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 4,
			output: 20,
			cacheRead: .2,
			cacheWrite: 5
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"~anthropic/claude-sonnet-latest": {
		id: "~anthropic/claude-sonnet-latest",
		name: "Anthropic: Claude Sonnet Latest",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 10,
			cacheRead: .1,
			cacheWrite: 2.5
		},
		contextWindow: 1e6,
		maxTokens: 128e3
	},
	"~deepseek/deepseek-flash-latest": {
		id: "~deepseek/deepseek-flash-latest",
		name: "DeepSeek: DeepSeek Flash Latest",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .25,
			output: 1,
			cacheRead: .005,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 943718
	},
	"~deepseek/deepseek-flash-latest:tee": {
		id: "~deepseek/deepseek-flash-latest:tee",
		name: "DeepSeek: DeepSeek Flash Latest (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .21,
			output: 1.1,
			cacheRead: .0021,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 943718
	},
	"~deepseek/deepseek-pro-latest": {
		id: "~deepseek/deepseek-pro-latest",
		name: "DeepSeek: DeepSeek Pro Latest",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 1.32,
			output: 3.96,
			cacheRead: .132,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 943718
	},
	"~deepseek/deepseek-v4-flash-latest": {
		id: "~deepseek/deepseek-v4-flash-latest",
		name: "DeepSeek: DeepSeek V4 Flash Latest",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: .13,
			output: .26,
			cacheRead: .028,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 943718
	},
	"~google/gemini-carbon-latest": {
		id: "~google/gemini-carbon-latest",
		name: "Google: Gemini Carbon Latest",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 4,
			output: 20,
			cacheRead: .2,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 943718
	},
	"~google/gemini-flash-latest": {
		id: "~google/gemini-flash-latest",
		name: "Google: Gemini Flash Latest",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.5,
			output: 7.5,
			cacheRead: .075,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 65536
	},
	"~google/gemini-helium-latest": {
		id: "~google/gemini-helium-latest",
		name: "Google: Gemini Helium Latest",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.5,
			output: 7.5,
			cacheRead: .075,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 65536
	},
	"~google/gemini-neon-latest": {
		id: "~google/gemini-neon-latest",
		name: "Google: Gemini Neon Latest",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 3,
			output: 15,
			cacheRead: .15,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 943718
	},
	"~google/gemini-pro-latest": {
		id: "~google/gemini-pro-latest",
		name: "Google: Gemini Pro Latest",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 4,
			output: 20,
			cacheRead: .2,
			cacheWrite: 0
		},
		contextWindow: 1e6,
		maxTokens: 943718
	},
	"~moonshotai/kimi-latest": {
		id: "~moonshotai/kimi-latest",
		name: "MoonshotAI: Kimi Latest",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 3,
			output: 15,
			cacheRead: .3,
			cacheWrite: 3.75
		},
		contextWindow: 1048576,
		maxTokens: 943718
	},
	"~moonshotai/kimi-pro-latest": {
		id: "~moonshotai/kimi-pro-latest",
		name: "MoonshotAI: Kimi Pro Latest",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 10,
			cacheRead: .2,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 1048575
	},
	"~moonshotai/kimi-pro-latest:tee": {
		id: "~moonshotai/kimi-pro-latest:tee",
		name: "MoonshotAI: Kimi Pro Latest (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2.7,
			output: 13.5,
			cacheRead: .27,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 943718
	},
	"~openai/gpt-astra-latest": {
		id: "~openai/gpt-astra-latest",
		name: "OpenAI: GPT Astra Latest",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 8,
			output: 40,
			cacheRead: .4,
			cacheWrite: 10
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"~openai/gpt-luna-latest": {
		id: "~openai/gpt-luna-latest",
		name: "OpenAI: GPT Luna Latest",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .1,
			output: .5,
			cacheRead: .01,
			cacheWrite: .125
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"~openai/gpt-mini-latest": {
		id: "~openai/gpt-mini-latest",
		name: "OpenAI: GPT Mini Latest",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .75,
			output: 4.5,
			cacheRead: .075,
			cacheWrite: 0
		},
		contextWindow: 4e5,
		maxTokens: 128e3
	},
	"~openai/gpt-sol-latest": {
		id: "~openai/gpt-sol-latest",
		name: "OpenAI: GPT Sol Latest",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 10,
			cacheRead: .1,
			cacheWrite: 2.5
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"~openai/gpt-terra-latest": {
		id: "~openai/gpt-terra-latest",
		name: "OpenAI: GPT Terra Latest",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1,
			output: 5,
			cacheRead: .05,
			cacheWrite: 1.25
		},
		contextWindow: 105e4,
		maxTokens: 128e3
	},
	"~recursive/flint-latest:free": {
		id: "~recursive/flint-latest:free",
		name: "Recursive: Flint Latest (free)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 0,
			output: 0,
			cacheRead: 0,
			cacheWrite: 0
		},
		contextWindow: 262144,
		maxTokens: 235929
	},
	"~x-ai/grok-latest": {
		id: "~x-ai/grok-latest",
		name: "xAI: Grok Latest",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 2,
			output: 6,
			cacheRead: .5,
			cacheWrite: 0
		},
		contextWindow: 5e5,
		maxTokens: 45e4
	},
	"~z-ai/glm-flash-latest": {
		id: "~z-ai/glm-flash-latest",
		name: "Z.ai: GLM Flash Latest",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .15,
			output: .5,
			cacheRead: .03,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 943718
	},
	"~z-ai/glm-flash-latest:tee": {
		id: "~z-ai/glm-flash-latest:tee",
		name: "Z.ai: GLM Flash Latest (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: .08,
			output: .5,
			cacheRead: .012,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 943718
	},
	"~z-ai/glm-latest": {
		id: "~z-ai/glm-latest",
		name: "Z.ai: GLM Latest",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text", "image"],
		cost: {
			input: 1.4,
			output: 4.4,
			cacheRead: .26,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 943718
	},
	"~z-ai/glm-latest:tee": {
		id: "~z-ai/glm-latest:tee",
		name: "Z.ai: GLM Latest (TEE)",
		api: "openai-completions",
		provider: "kilo",
		baseUrl: "https://api.kilo.ai/api/gateway",
		reasoning: true,
		input: ["text"],
		cost: {
			input: 1.8,
			output: 5.75,
			cacheRead: .45,
			cacheWrite: 0
		},
		contextWindow: 1048576,
		maxTokens: 943718
	}
} };
export { CUSTOM_MODELS };
