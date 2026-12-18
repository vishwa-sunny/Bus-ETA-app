"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Search, X, MapPin } from "lucide-react"
import type { BusStop } from "@/lib/mock-data"

interface SearchBarProps {
  value: string
  onChange: (value: string) => void
  onDestinationSelect: (destination: BusStop) => void
  searchResults: BusStop[]
  placeholder?: string
}

export function SearchBar({ value, onChange, onDestinationSelect, searchResults, placeholder }: SearchBarProps) {
  const [isOpen, setIsOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  useEffect(() => {
    const shouldOpen = searchResults.length > 0 && value.trim().length > 0
    console.log("[v0] SearchBar - Should open dropdown:", shouldOpen, "Results:", searchResults.length, "Query:", value)
    setIsOpen(shouldOpen)
  }, [searchResults, value])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value)
  }

  const handleResultSelect = (stop: BusStop) => {
    onDestinationSelect(stop)
    setIsOpen(false)
    inputRef.current?.blur()
  }

  const handleClear = () => {
    onChange("")
    inputRef.current?.focus()
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          ref={inputRef}
          type="text"
          value={value}
          onChange={handleInputChange}
          placeholder={placeholder || "Search destinations..."}
          className="pl-10 pr-10 h-12 text-base bg-input border-border focus:ring-2 focus:ring-primary/20 focus:border-primary"
          onFocus={() => {
            console.log("[v0] SearchBar - Input focused, results:", searchResults.length)
            if (searchResults.length > 0) setIsOpen(true)
          }}
        />
        {value && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="absolute right-1 top-1/2 transform -translate-y-1/2 w-8 h-8 p-0 hover:bg-muted"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      {isOpen && searchResults.length > 0 && (
        <Card className="absolute top-full left-0 right-0 mt-1 z-[9999] max-h-60 overflow-y-auto shadow-xl border-2 border-primary/20 bg-background">
          <div className="p-1">
            {searchResults.map((stop, index) => {
              console.log("[v0] Rendering search result:", index, stop.name)
              return (
                <button
                  key={stop.id}
                  onClick={() => handleResultSelect(stop)}
                  className="w-full text-left p-3 hover:bg-primary/10 rounded-md transition-colors flex items-center gap-3 border-b border-border/50 last:border-b-0"
                >
                  <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">{stop.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {stop.routes.length} route{stop.routes.length !== 1 ? "s" : ""} available
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </Card>
      )}

      {isOpen && searchResults.length === 0 && value.trim().length > 0 && (
        <Card className="absolute top-full left-0 right-0 mt-1 z-[9999] shadow-xl border-2 border-muted bg-background">
          <div className="p-4 text-center text-muted-foreground">
            <MapPin className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No destinations found for "{value}"</p>
            <p className="text-sm">Try searching for locations like Secunderabad, Jeedimetla, etc.</p>
          </div>
        </Card>
      )}
    </div>
  )
}
