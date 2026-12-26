// chains.ts — OFM fallback chains public entry point.
//
// Split from the original God Object into focused modules:
//   chains-validate.ts   - Validation & normalization helpers
//   chains-edit.ts       - Chain editing helpers (buildChainEdit, parseChainSetLinks, parseChainAdd)
//   chains-capability.ts - Capability intersection (intersectCapabilities, RoutedModel)
//   chains-decision.ts   - Chain decision logic (decideLink, ChainState, RouterRequest)
//
// All existing import paths keep working via re-export below.

// Re-export types & constants from chains-validate
export {
  CHAIN_PREFIX,
  CHAIN_PROVIDER,
  CHAIN_STRATEGIES,
  type Chain,
  type ChainStrategy,
  chainByName,
  chainId,
  evaluateAdd,
  normalizeChains,
  parseLinkList,
  type AddVerdict,
} from './chains-validate.js'

// Re-export editing helpers from chains-edit
export {
  buildChainEdit,
  parseChainAdd,
  parseChainSetLinks,
} from './chains-edit.js'

// Re-export capability helpers from chains-capability
export {
  intersectCapabilities,
  type RoutedModel,
} from './chains-capability.js'

// Re-export decision helpers from chains-decision
export {
  decideLink,
  isAdvanceable,
  type ChainState,
  type MutableChainState,
  type RouterRequest,
} from './chains-decision.js'
