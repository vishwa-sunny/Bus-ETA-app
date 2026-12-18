"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Clock, MapPin, Bus, AlertCircle, Navigation } from "lucide-react"
import {
  getBusesAtStop,
  findRoutesBetweenStops,
  formatTime,
  formatDistance,
  calculateWalkingDistance,
  type BusAtStop,
  type RouteOption,
} from "@/lib/route-calculator"
import type { BusStop, LiveBus } from "@/lib/mock-data"

interface BusListViewProps {
  closestStop: BusStop | null
  destination: BusStop | null
  userLatitude: number
  userLongitude: number
  onBusSelect?: (bus: LiveBus) => void
  onRouteSelect?: (routeId: string) => void
  selectedBus?: LiveBus | null
  selectedRoute?: string | null
}

export function BusListView({
  closestStop,
  destination,
  userLatitude,
  userLongitude,
  onBusSelect,
  onRouteSelect,
  selectedBus,
  selectedRoute,
}: BusListViewProps) {
  const [busesAtStop, setBusesAtStop] = useState<BusAtStop[]>([])
  const [routeOptions, setRouteOptions] = useState<RouteOption[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadBusData = async () => {
      setLoading(true)

      if (closestStop) {
        // Get buses at the closest stop
        const buses = getBusesAtStop(closestStop)
        setBusesAtStop(buses)

        // If destination is selected, find route options
        if (destination) {
          const routes = findRoutesBetweenStops(closestStop, destination)
          const walkingDistance = calculateWalkingDistance(userLatitude, userLongitude, closestStop)

          const routesWithWalking = routes.map((route) => ({
            ...route,
            walkingDistance,
            estimatedTime: route.estimatedTime + Math.ceil(walkingDistance * 12), // Add walking time
          }))

          setRouteOptions(routesWithWalking)
        } else {
          setRouteOptions([])
        }
      }

      setLoading(false)
    }

    loadBusData()
  }, [closestStop, destination, userLatitude, userLongitude])

  if (loading) {
    return (
      <div className="p-4">
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-muted rounded-full" />
                  <div className="flex-1">
                    <div className="h-4 bg-muted rounded mb-2" />
                    <div className="h-3 bg-muted rounded w-2/3" />
                  </div>
                  <div className="w-12 h-6 bg-muted rounded" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (!closestStop) {
    return (
      <div className="p-4">
        <Card>
          <CardContent className="p-6 text-center">
            <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <h3 className="font-semibold text-foreground mb-2">No bus stops found</h3>
            <p className="text-sm text-muted-foreground text-pretty">
              We couldn't find any bus stops near your location. Please try refreshing your location.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-4">
      {/* Closest Stop Info */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <MapPin className="w-5 h-5 text-primary" />
            {closestStop.name}
            <Badge variant="outline" className="ml-auto">
              {formatDistance(calculateWalkingDistance(userLatitude, userLongitude, closestStop))} walk
            </Badge>
          </CardTitle>
        </CardHeader>
      </Card>

      {/* Route Options (if destination selected) */}
      {destination && routeOptions.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-semibold text-foreground flex items-center gap-2">
            <Navigation className="w-4 h-4" />
            Routes to {destination.name}
          </h3>
          {routeOptions.map((route, index) => (
            <Card
              key={route.routeId}
              className={`cursor-pointer transition-all ${index === 0 ? "ring-2 ring-primary/20" : ""} ${
                selectedRoute === route.routeId ? "ring-2 ring-yellow-400/50 bg-yellow-50/50" : ""
              } hover:shadow-md`}
              onClick={() => onRouteSelect?.(route.routeId)}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  {/* Route Color */}
                  <div className="w-4 h-12 rounded-full flex-shrink-0" style={{ backgroundColor: route.color }} />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">{route.routeName}</span>
                        {index === 0 && (
                          <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 text-xs">
                            Fastest
                          </Badge>
                        )}
                        {selectedRoute === route.routeId && (
                          <Badge
                            variant="secondary"
                            className="bg-yellow-100 text-yellow-800 border-yellow-200 text-xs"
                          >
                            Selected
                          </Badge>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-primary">{formatTime(route.estimatedTime)}</div>
                        <div className="text-xs text-muted-foreground">total</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="text-center">
                        <div className="font-medium">{formatTime(route.nextBusETA)}</div>
                        <div className="text-muted-foreground">next bus</div>
                      </div>
                      <div className="text-center">
                        <div className="font-medium">{formatDistance(route.walkingDistance)}</div>
                        <div className="text-muted-foreground">walk</div>
                      </div>
                      <div className="text-center">
                        <div className="font-medium">{formatDistance(route.totalDistance)}</div>
                        <div className="text-muted-foreground">bus ride</div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* All Buses at Stop */}
      <div className="space-y-3">
        <h3 className="font-semibold text-foreground flex items-center gap-2">
          <Bus className="w-4 h-4" />
          All Buses at {closestStop.name}
        </h3>

        {busesAtStop.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center">
              <Bus className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <h3 className="font-semibold text-foreground mb-2">No buses found</h3>
              <p className="text-sm text-muted-foreground text-pretty">
                There are currently no buses serving this stop. Please try again later.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {busesAtStop.map((busAtStop) => (
              <Card
                key={busAtStop.bus.id}
                className={`cursor-pointer transition-all ${busAtStop.isApproaching ? "ring-2 ring-accent/30" : ""} ${
                  selectedBus?.id === busAtStop.bus.id ? "ring-2 ring-yellow-400/50 bg-yellow-50/50" : ""
                } hover:shadow-md`}
                onClick={() => onBusSelect?.(busAtStop.bus)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    {/* Route Color */}
                    <div
                      className="w-4 h-8 rounded-full flex-shrink-0"
                      style={{ backgroundColor: busAtStop.route.color }}
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-semibold text-foreground">{busAtStop.route.name}</span>
                          {busAtStop.isApproaching && (
                            <Badge variant="secondary" className="ml-2 bg-accent/10 text-accent border-accent/20">
                              Approaching
                            </Badge>
                          )}
                          {selectedBus?.id === busAtStop.bus.id && (
                            <Badge variant="secondary" className="ml-2 bg-yellow-100 text-yellow-800 border-yellow-200">
                              Selected
                            </Badge>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4 text-muted-foreground" />
                            <span className="font-bold text-lg text-foreground">{formatTime(busAtStop.eta)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-1 text-sm text-muted-foreground">
                        Bus #{busAtStop.bus.id} • {busAtStop.bus.speed} km/h
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Empty State for No Destination */}
      {!destination && (
        <Card className="border-dashed">
          <CardContent className="p-6 text-center">
            <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <h3 className="font-semibold text-foreground mb-2">Select a destination</h3>
            <p className="text-sm text-muted-foreground text-pretty">
              Use the search bar above to find routes and get personalized bus recommendations.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
