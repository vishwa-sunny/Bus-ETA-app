"use client"

import { Button } from "@/components/ui/button"
import { Home, Search, MapPin, RotateCcw } from "lucide-react"

interface BottomNavigationProps {
  activeView: "home" | "search" | "location"
  onViewChange: (view: "home" | "search" | "location") => void
  onLocationRefresh: () => void
}

export function BottomNavigation({ activeView, onViewChange, onLocationRefresh }: BottomNavigationProps) {
  return (
    <div className="sticky bottom-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-t border-border">
      <div className="flex items-center justify-around p-2">
        <Button
          variant={activeView === "home" ? "default" : "ghost"}
          size="sm"
          onClick={() => onViewChange("home")}
          className="flex-1 flex flex-col items-center gap-1 h-auto py-2"
        >
          <Home className="w-5 h-5" />
          <span className="text-xs">Home</span>
        </Button>

        <Button
          variant={activeView === "search" ? "default" : "ghost"}
          size="sm"
          onClick={() => onViewChange("search")}
          className="flex-1 flex flex-col items-center gap-1 h-auto py-2"
        >
          <Search className="w-5 h-5" />
          <span className="text-xs">Search</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={onLocationRefresh}
          className="flex-1 flex flex-col items-center gap-1 h-auto py-2"
        >
          <RotateCcw className="w-5 h-5" />
          <span className="text-xs">Refresh</span>
        </Button>

        <Button
          variant={activeView === "location" ? "default" : "ghost"}
          size="sm"
          onClick={() => onViewChange("location")}
          className="flex-1 flex flex-col items-center gap-1 h-auto py-2"
        >
          <MapPin className="w-5 h-5" />
          <span className="text-xs">My Location</span>
        </Button>
      </div>
    </div>
  )
}
