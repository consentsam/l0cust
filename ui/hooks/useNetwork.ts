"use client"

import { useCallback, useState } from "react"
import { useWallet } from "./useWallet"
import { getChainById, type Chain } from "@/lib/chains"

interface UseNetworkReturn {
  switchNetwork: (chainId: number) => Promise<void>
  isSwitching: boolean
  error: string | null
}

export function useNetwork(): UseNetworkReturn {
  const { chainId } = useWallet()
  const [isSwitching, setIsSwitching] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const switchNetwork = useCallback(
    async (targetChainId: number) => {
      if (typeof window === "undefined" || !window.ethereum) {
        setError("Please install MetaMask to switch networks")
        return
      }

      if (chainId === targetChainId) {
        return
      }

      setIsSwitching(true)
      setError(null)

      const targetChain = getChainById(targetChainId)
      if (!targetChain) {
        setError("Unsupported network")
        setIsSwitching(false)
        return
      }

      try {
        await window.ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: `0x${targetChainId.toString(16)}` }],
        })
      } catch (switchError: unknown) {
        if (
          switchError &&
          typeof switchError === "object" &&
          "code" in switchError &&
          switchError.code === 4902
        ) {
          try {
            await addNetwork(targetChain)
          } catch (addError) {
            console.error("Failed to add network:", addError)
            setError(addError instanceof Error ? addError.message : "Failed to add network")
          }
        } else {
          console.error("Failed to switch network:", switchError)
          setError(switchError instanceof Error ? switchError.message : "Failed to switch network")
        }
      } finally {
        setIsSwitching(false)
      }
    },
    [chainId]
  )

  return {
    switchNetwork,
    isSwitching,
    error,
  }
}

async function addNetwork(chain: Chain): Promise<void> {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("MetaMask is not installed")
  }

  await window.ethereum.request({
    method: "wallet_addEthereumChain",
    params: [
      {
        chainId: `0x${chain.id.toString(16)}`,
        chainName: chain.name,
        nativeCurrency: chain.nativeCurrency,
        rpcUrls: chain.rpcUrls.default.http,
        blockExplorerUrls: [chain.blockExplorers.default.url],
      },
    ],
  })
}
