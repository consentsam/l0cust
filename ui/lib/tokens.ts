export interface Token {
  symbol: string
  name: string
  decimals: number
  addresses: {
    [chainId: number]: `0x${string}`
  }
}

export const USDC: Token = {
  symbol: "USDC",
  name: "USD Coin",
  decimals: 6,
  addresses: {
    // Ethereum Sepolia
    11155111: "0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238" as `0x${string}`,
    // Base Sepolia
    84532: "0x036CbD53842c5426634e7929541eC2318f3dCF7e" as `0x${string}`,
    // Arbitrum Sepolia
    421614: "0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d" as `0x${string}`,
  },
}

export const SUPPORTED_TOKENS = [USDC] as const

export function getTokenBySymbol(symbol: string): Token | undefined {
  return SUPPORTED_TOKENS.find((token) => token.symbol === symbol)
}

export function getTokenAddress(token: Token, chainId: number): `0x${string}` | undefined {
  return token.addresses[chainId]
}
