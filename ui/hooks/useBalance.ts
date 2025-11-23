"use client"

import { useEffect, useState } from "react"
import { createPublicClient, http, formatUnits } from "viem"
import { useWallet } from "./useWallet"
import { getChainById } from "@/lib/chains"
import { getTokenAddress, type Token } from "@/lib/tokens"
import { ERC20_ABI } from "@/lib/contracts"

interface UseBalanceReturn {
  balance: bigint | null
  formatted: string
  isLoading: boolean
  error: string | null
  refetch: () => Promise<void>
}

export function useBalance(token: Token): UseBalanceReturn {
  const { address, chainId } = useWallet()
  const [balance, setBalance] = useState<bigint | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchBalance = async () => {
    if (!address || !chainId) {
      setBalance(null)
      setError(null)
      return
    }

    const chain = getChainById(chainId)
    if (!chain) {
      setError("Unsupported network")
      return
    }

    const tokenAddress = getTokenAddress(token, chainId)
    if (!tokenAddress) {
      setError(`${token.symbol} not available on this network`)
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const client = createPublicClient({
        chain: {
          id: chain.id,
          name: chain.name,
          nativeCurrency: chain.nativeCurrency,
          rpcUrls: {
            default: { http: chain.rpcUrls.default.http },
            public: { http: chain.rpcUrls.public.http },
          },
          blockExplorers: {
            default: chain.blockExplorers.default,
          },
        },
        transport: http(),
      })

      const result = await client.readContract({
        address: tokenAddress,
        abi: ERC20_ABI,
        functionName: "balanceOf",
        args: [address],
      })

      setBalance(result as bigint)
    } catch (err) {
      console.error("Failed to fetch balance:", err)
      setError(err instanceof Error ? err.message : "Failed to fetch balance")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchBalance()
  }, [address, chainId, token])

  const formatted =
    balance !== null
      ? Number(formatUnits(balance, token.decimals)).toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })
      : "0.00"

  return {
    balance,
    formatted,
    isLoading,
    error,
    refetch: fetchBalance,
  }
}
