"use client"

import { useEffect, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock, MapPin, Navigation, Zap, Footprints } from "lucide-react"
import { findBestRoute, formatTime, formatDistance, type RouteOption } from "@/lib/route-calculator"
import type { BusStop, WalkingRoute } from "@/lib/mock-data"

interface BestBusCardProps {
  from: BusStop
  to: BusStop
  userLatitude: number
  userLongitude: number
  bestRoute?: RouteOption | null
  walkingRoute?: WalkingRoute | null
}

export function BestBusCard({
  from,
  to,
  userLatitude,
  userLongitude,
  bestRoute: providedRoute,
  walkingRoute,
}: BestBusCardProps) {
  const [bestRoute, setBestRoute] = useState<RouteOption | null>(providedRoute || null)
  const [loading, setLoading] = useState(!providedRoute)

  useEffect(() => {
    if (providedRoute !== undefined) {
      setBestRoute(providedRoute)
      setLoading(false)
      return
    }

    const calculateBestRoute = async () => {
      setLoading(true)
      try {
        const route = findBestRoute(userLatitude, userLongitude, to, from)
        setBestRoute(route)
      } catch (error) {
        console.error("Error calculating route:", error)
      } finally {
        setLoading(false)
      }
    }

    calculateBestRoute()
  }, [from, to, userLatitude, userLongitude, providedRoute])

  if (loading) {
    return (
      <Card className="bg-background/95 backdrop-blur border-border shadow-lg">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            <div className="flex-1">
              <div className="h-4 bg-muted rounded animate-pulse mb-2" />
              <div className="h-3 bg-muted rounded animate-pulse w-2/3" />
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (walkingRoute && !bestRoute) {
    return (
      <Card className="bg-background/95 backdrop-blur border-border shadow-lg">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            {/* Walking Color Indicator */}
            <div className="w-4 h-16 rounded-full flex-shrink-0 mt-1 bg-green-500" />

            <div className="flex-1 min-w-0">
              {/* Header */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="bg-green-500/10 text-green-600 border-green-500/20">
                    <Footprints className="w-3 h-3 mr-1" />
                    Walking Route
                  </Badge>
                  <span className="font-semibold text-foreground">Direct Walk</span>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-green-600">{formatTime(walkingRoute.duration)}</div>
                  <div className="text-xs text-muted-foreground">walking time</div>
                </div>
              </div>

              {/* Walking Details */}
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="flex items-center gap-1">
                  <Navigation className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <div className="font-medium">{formatDistance(walkingRoute.distance)}</div>
                    <div className="text-xs text-muted-foreground">distance</div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <Footprints className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <div className="font-medium">~5 km/h</div>
                    <div className="text-xs text-muted-foreground">walking speed</div>
                  </div>
                </div>
              </div>

              {/* Journey Steps */}
              <div className="mt-3 pt-3 border-t border-border">
                <div className="flex items-center text-xs text-muted-foreground">
                  <span className="truncate">Your Location</span>
                  <div className="flex-1 mx-2 border-t border-dashed border-green-500/30" />
                  <span className="truncate">{to.name}</span>
                </div>
                <p className="text-xs text-green-600 mt-1">
                  Destination is close - walking is faster than taking the bus!
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!bestRoute) {
    return (
      <Card className="bg-background/95 backdrop-blur border-border shadow-lg">
        <CardContent className="p-4">
          <div className="flex items-center gap-3 text-muted-foreground">
            <MapPin className="w-6 h-6" />
            <div>
              <p className="font-medium">No direct route found</p>
              <p className="text-sm">Try selecting a different destination</p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="bg-background/95 backdrop-blur border-border shadow-lg">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          {/* Route Color Indicator */}
          <div className="w-4 h-16 rounded-full flex-shrink-0 mt-1" style={{ backgroundColor: bestRoute.color }} />

          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20">
                  <Zap className="w-3 h-3 mr-1" />
                  Best Option
                </Badge>
                <span className="font-semibold text-foreground">{bestRoute.routeName}</span>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-primary">{formatTime(bestRoute.estimatedTime)}</div>
                <div className="text-xs text-muted-foreground">total time</div>
              </div>
            </div>

            {/* Route Details */}
            <div className="grid grid-cols-3 gap-3 text-sm">
              <div className="flex items-center gap-1">
                <Navigation className="w-4 h-4 text-muted-foreground" />
                <div>
                  <div className="font-medium">{formatDistance(bestRoute.walkingDistance)}</div>
                  <div className="text-xs text-muted-foreground">walk to stop</div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <div>
                  <div className="font-medium">{formatTime(bestRoute.nextBusETA)}</div>
                  <div className="text-xs text-muted-foreground">next bus</div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <MapPin className="w-4 h-4 text-muted-foreground" />
                <div>
                  <div className="font-medium">{formatDistance(bestRoute.totalDistance)}</div>
                  <div className="text-xs text-muted-foreground">bus ride</div>
                </div>
              </div>
            </div>

            {/* Journey Steps */}
            <div className="mt-3 pt-3 border-t border-border">
              <div className="flex items-center text-xs text-muted-foreground">
                <span className="truncate">{from.name}</span>
                <div className="flex-1 mx-2 border-t border-dashed border-muted-foreground/30" />
                <span className="truncate">{to.name}</span>
              </div>
              {walkingRoute && (
                <p className="text-xs text-blue-600 mt-1">
                  Walk {formatDistance(walkingRoute.distance)} to bus stop ({formatTime(walkingRoute.duration)})
                </p>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
