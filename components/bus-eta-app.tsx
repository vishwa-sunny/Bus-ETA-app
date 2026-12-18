"use client"

import { useState, useEffect } from "react"
import { MapView } from "@/components/map-view"
import { SearchBar } from "@/components/search-bar"
import { BusListView } from "@/components/bus-list-view"
import { BestBusCard } from "@/components/best-bus-card"
import { BottomNavigation } from "@/components/bottom-navigation"
import { findClosestBusStop, searchDestinations, type BusStop, type LiveBus, type WalkingRoute } from "@/lib/mock-data"
import { findBestRouteWithWalking, shouldWalkDirectly, type RouteOption } from "@/lib/route-calculator"

interface BusEtaAppProps {
  userLatitude: number
  userLongitude: number
}

export function BusEtaApp({ userLatitude, userLongitude }: BusEtaAppProps) {
  const [destination, setDestination] = useState<BusStop | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<BusStop[]>([])
  const [closestStop, setClosestStop] = useState<BusStop | null>(null)
  const [activeView, setActiveView] = useState<"home" | "search" | "location">("home")
  const [selectedBus, setSelectedBus] = useState<LiveBus | null>(null)
  const [selectedRoute, setSelectedRoute] = useState<string | null>(null)
  const [walkingRoute, setWalkingRoute] = useState<WalkingRoute | null>(null)
  const [bestRoute, setBestRoute] = useState<RouteOption | null>(null)

  useEffect(() => {
    // Find closest bus stop to user
    const closest = findClosestBusStop(userLatitude, userLongitude)
    setClosestStop(closest)
    console.log("[v0] Closest stop found:", closest)
  }, [userLatitude, userLongitude])

  useEffect(() => {
    if (searchQuery.trim().length >= 1) {
      const results = searchDestinations(searchQuery)
      setSearchResults(results)
      console.log(
        "[v0] Search query:",
        searchQuery,
        "Results:",
        results.length,
        results.map((r) => r.name),
      )
    } else {
      setSearchResults([])
      console.log("[v0] Search query too short or empty:", searchQuery)
    }
  }, [searchQuery])

  useEffect(() => {
    const calculateRouteOptions = async () => {
      if (!destination || !closestStop) {
        setWalkingRoute(null)
        setBestRoute(null)
        return
      }

      try {
        // Check if user should walk directly
        const walkDirectly = await shouldWalkDirectly(userLatitude, userLongitude, destination)

        if (walkDirectly.shouldWalk && walkDirectly.walkingRoute) {
          setWalkingRoute(walkDirectly.walkingRoute)
          setBestRoute(null)
          console.log("[v0] Suggesting direct walk:", walkDirectly.reason)
        } else {
          // Calculate best route with walking to bus stop
          const route = await findBestRouteWithWalking(userLatitude, userLongitude, destination, closestStop)
          setBestRoute(route)
          setWalkingRoute(route?.walkingRoute || null)
          console.log("[v0] Best route calculated:", route)
        }
      } catch (error) {
        console.error("[v0] Error calculating route:", error)
      }
    }

    calculateRouteOptions()
  }, [destination, closestStop, userLatitude, userLongitude])

  const handleDestinationSelect = (stop: BusStop) => {
    console.log("[v0] Destination selected:", stop.name, stop)
    setDestination(stop)
    setSearchQuery(stop.name) // Set search query to selected destination name
    setSearchResults([])
    setActiveView("home")
  }

  const handleBusSelect = (bus: LiveBus) => {
    console.log("[v0] Bus selected:", bus)
    setSelectedBus(bus)
    setSelectedRoute(bus.routeId)
  }

  const handleRouteSelect = (routeId: string) => {
    console.log("[v0] Route selected:", routeId)
    setSelectedRoute(routeId)
    setSelectedBus(null)
  }

  const handleSearchClear = () => {
    setSearchQuery("")
    setDestination(null)
    setSearchResults([])
    setBestRoute(null)
    setWalkingRoute(null)
    setSelectedBus(null)
    setSelectedRoute(null)
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header with Search */}
      <div className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="p-4">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            onDestinationSelect={handleDestinationSelect}
            searchResults={searchResults}
            placeholder="Where do you want to go?"
          />
          {destination && (
            <div className="mt-2 flex items-center justify-between bg-muted/50 rounded-lg p-2">
              <span className="text-sm text-muted-foreground">
                Going to: <span className="font-medium text-foreground">{destination.name}</span>
              </span>
              <button onClick={handleSearchClear} className="text-xs text-muted-foreground hover:text-foreground">
                Clear
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 relative">
        {/* Map View */}
        <div className="h-[50vh] relative">
          <MapView
            userLatitude={userLatitude}
            userLongitude={userLongitude}
            destination={destination}
            closestStop={closestStop}
            selectedBus={selectedBus}
            selectedRoute={selectedRoute}
            walkingRoute={walkingRoute}
          />
        </div>

        {/* Best Bus Card - Floating over map */}
        {destination && closestStop && (
          <div className="absolute top-4 left-4 right-4 z-10">
            <BestBusCard
              from={closestStop}
              to={destination}
              userLatitude={userLatitude}
              userLongitude={userLongitude}
              bestRoute={bestRoute}
              walkingRoute={walkingRoute}
            />
          </div>
        )}

        {/* Bus List View */}
        <div className="h-[50vh] overflow-y-auto bg-card">
          <BusListView
            closestStop={closestStop}
            destination={destination}
            userLatitude={userLatitude}
            userLongitude={userLongitude}
            onBusSelect={handleBusSelect}
            onRouteSelect={handleRouteSelect}
            selectedBus={selectedBus}
            selectedRoute={selectedRoute}
          />
        </div>
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation
        activeView={activeView}
        onViewChange={setActiveView}
        onLocationRefresh={() => {
          // Refresh location logic would go here
          console.log("[v0] Refreshing location...")
          window.location.reload()
        }}
      />
    </div>
  )
}
