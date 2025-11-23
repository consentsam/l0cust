"use client"

import { createContext, useCallback, useEffect, useState, type ReactNode } from "react"

interface WalletContextType {
  address: `0x${string}` | null
  chainId: number | null
  isConnected: boolean
  isConnecting: boolean
  error: string | null
  connect: () => Promise<void>
  disconnect: () => void
}

export const WalletContext = createContext<WalletContextType>({
  address: null,
  chainId: null,
  isConnected: false,
  isConnecting: false,
  error: null,
  connect: async () => {},
  disconnect: () => {},
})

interface WalletProviderProps {
  children: ReactNode
}

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
      on: (event: string, callback: (...args: unknown[]) => void) => void
      removeListener: (event: string, callback: (...args: unknown[]) => void) => void
      isMetaMask?: boolean
    }
  }
}

export function WalletProvider({ children }: WalletProviderProps) {
  const [address, setAddress] = useState<`0x${string}` | null>(null)
  const [chainId, setChainId] = useState<number | null>(null)
  const [isConnecting, setIsConnecting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleAccountsChanged = useCallback((accounts: unknown) => {
    if (Array.isArray(accounts) && accounts.length > 0) {
      setAddress(accounts[0] as `0x${string}`)
      setError(null)
    } else {
      setAddress(null)
    }
  }, [])

  const handleChainChanged = useCallback((chainIdHex: unknown) => {
    if (typeof chainIdHex === "string") {
      setChainId(parseInt(chainIdHex, 16))
      setError(null)
    }
  }, [])

  const connect = useCallback(async () => {
    if (typeof window === "undefined" || !window.ethereum) {
      setError("Please install MetaMask to use this app")
      return
    }

    setIsConnecting(true)
    setError(null)

    try {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      })

      if (Array.isArray(accounts) && accounts.length > 0) {
        setAddress(accounts[0] as `0x${string}`)
      }

      const chainIdHex = await window.ethereum.request({
        method: "eth_chainId",
      })

      if (typeof chainIdHex === "string") {
        setChainId(parseInt(chainIdHex, 16))
      }
    } catch (err) {
      console.error("Failed to connect wallet:", err)
      setError(err instanceof Error ? err.message : "Failed to connect wallet")
    } finally {
      setIsConnecting(false)
    }
  }, [])

  const disconnect = useCallback(() => {
    setAddress(null)
    setChainId(null)
    setError(null)
  }, [])

  useEffect(() => {
    if (typeof window === "undefined" || !window.ethereum) return

    window.ethereum.on("accountsChanged", handleAccountsChanged)
    window.ethereum.on("chainChanged", handleChainChanged)

    const checkConnection = async () => {
      try {
        const accounts = await window.ethereum?.request({
          method: "eth_accounts",
        })

        if (Array.isArray(accounts) && accounts.length > 0) {
          setAddress(accounts[0] as `0x${string}`)

          const chainIdHex = await window.ethereum?.request({
            method: "eth_chainId",
          })

          if (typeof chainIdHex === "string") {
            setChainId(parseInt(chainIdHex, 16))
          }
        }
      } catch (err) {
        console.error("Failed to check connection:", err)
      }
    }

    checkConnection()

    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged)
        window.ethereum.removeListener("chainChanged", handleChainChanged)
      }
    }
  }, [handleAccountsChanged, handleChainChanged])

  const value = {
    address,
    chainId,
    isConnected: address !== null,
    isConnecting,
    error,
    connect,
    disconnect,
  }

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
}
