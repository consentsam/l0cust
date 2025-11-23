"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Bug, Wallet } from "lucide-react"
import { useWallet } from "@/hooks/useWallet"
import { useNetwork } from "@/hooks/useNetwork"
import { SUPPORTED_CHAINS, getChainById, isChainSupported } from "@/lib/chains"

export function NavbarApp() {
  const { address, chainId, isConnected, connect, disconnect } = useWallet()
  const { switchNetwork, isSwitching } = useNetwork()

  const currentChain = chainId ? getChainById(chainId) : null
  const isValidNetwork = chainId ? isChainSupported(chainId) : false

  const handleWalletClick = () => {
    if (isConnected) {
      disconnect()
    } else {
      connect()
    }
  }

  const handleNetworkChange = (value: string) => {
    const targetChainId = parseInt(value)
    switchNetwork(targetChainId)
  }

  const truncateAddress = (addr: string) => {
    return `${addr.slice(0, 4)}...${addr.slice(-3)}`
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur">
      <div className="container flex h-16 items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded bg-primary/10 text-primary">
            <Bug className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold tracking-tight hidden md:inline-block">L0CUST</span>
        </Link>

        <div className="flex items-center gap-4">
          {isConnected && chainId && (
            <Select
              value={chainId.toString()}
              onValueChange={handleNetworkChange}
              disabled={isSwitching}
            >
              <SelectTrigger className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted/50 border border-border/50 text-xs font-medium w-auto">
                <div
                  className={`w-2 h-2 rounded-full ${isValidNetwork ? "bg-green-500" : "bg-red-500"}`}
                ></div>
                <SelectValue>
                  {currentChain?.name || "Unknown Network"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {SUPPORTED_CHAINS.map((chain) => (
                  <SelectItem key={chain.id} value={chain.id.toString()}>
                    {chain.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Button
            variant="outline"
            className="gap-2 border-primary/20 hover:bg-primary/5 hover:text-primary bg-transparent"
            onClick={handleWalletClick}
          >
            <Wallet className="h-4 w-4" />
            {isConnected && address ? (
              <span className="hidden sm:inline">{truncateAddress(address)}</span>
            ) : (
              <>
                <span className="hidden sm:inline">Connect Wallet</span>
                <span className="sm:hidden">Connect</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </header>
  )
}
