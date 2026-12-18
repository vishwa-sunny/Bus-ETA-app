// Route calculation and ETA logic using mock OSRM-like functionality

import {
  calculateDistance,
  calculateRealisticETA,
  calculateWalkingRoute,
  type BusStop,
  type BusRoute,
  type LiveBus,
  type WalkingRoute,
  mockBusRoutes,
  mockLiveBuses,
  mockBusStops,
} from "./mock-data"
import { getRoute } from "./osrm-routing"

export interface RouteOption {
  routeId: string
  routeName: string
  color: string
  fromStop: BusStop
  toStop: BusStop
  totalDistance: number
  walkingDistance: number
  estimatedTime: number
  nextBusETA: number
  buses: LiveBus[]
  walkingRoute?: WalkingRoute
  transportMode: "walk" | "bus" | "mixed"
}

export interface BusAtStop {
  bus: LiveBus
  route: BusRoute
  eta: number
  isApproaching: boolean
}

// Calculate walking distance from user to bus stop
export function calculateWalkingDistance(userLat: number, userLon: number, stop: BusStop): number {
  return calculateDistance(userLat, userLon, stop.latitude, stop.longitude)
}

// Find routes between two stops
export function findRoutesBetweenStops(fromStop: BusStop, toStop: BusStop): RouteOption[] {
  const routes: RouteOption[] = []

  // Find routes that serve both stops
  const commonRoutes = fromStop.routes.filter((routeId) => toStop.routes.includes(routeId))

  for (const routeId of commonRoutes) {
    const route = mockBusRoutes.find((r) => r.id === routeId)
    if (!route) continue

    const fromIndex = route.stops.indexOf(fromStop.id)
    const toIndex = route.stops.indexOf(toStop.id)

    // Check if the route goes from fromStop to toStop (not backwards)
    if (fromIndex !== -1 && toIndex !== -1 && fromIndex < toIndex) {
      const distance = calculateDistance(fromStop.latitude, fromStop.longitude, toStop.latitude, toStop.longitude)
      const buses = mockLiveBuses.filter((bus) => bus.routeId === routeId)

      // Calculate next bus ETA (mock calculation)
      const nextBusETA = buses.length > 0 ? Math.min(...buses.map((bus) => bus.eta + Math.random() * 5)) : 15

      routes.push({
        routeId: route.id,
        routeName: route.name,
        color: route.color,
        fromStop,
        toStop,
        totalDistance: distance,
        walkingDistance: 0, // Will be set by caller
        estimatedTime: Math.ceil(distance * 2 + nextBusETA), // Rough estimate: 2 min per km + wait time
        nextBusETA: Math.ceil(nextBusETA),
        buses,
        transportMode: "bus" as const,
      })
    }
  }

  return routes.sort((a, b) => a.estimatedTime - b.estimatedTime)
}

// Get all buses arriving at a specific stop
export function getBusesAtStop(stop: BusStop): BusAtStop[] {
  const busesAtStop: BusAtStop[] = []

  for (const routeId of stop.routes) {
    const route = mockBusRoutes.find((r) => r.id === routeId)
    if (!route || !route.isActive) continue

    const buses = mockLiveBuses.filter((bus) => bus.routeId === routeId)

    for (const bus of buses) {
      // Use realistic ETA calculation
      const eta = calculateRealisticETA(bus.latitude, bus.longitude, stop.latitude, stop.longitude, bus.speed)

      busesAtStop.push({
        bus,
        route,
        eta,
        isApproaching: eta <= 3, // Bus is approaching if ETA is 3 minutes or less
      })
    }
  }

  return busesAtStop.sort((a, b) => a.eta - b.eta)
}

// Find the best route option between user location and destination
export function findBestRoute(
  userLat: number,
  userLon: number,
  destination: BusStop,
  closestStop?: BusStop,
): RouteOption | null {
  if (!closestStop) return null

  const routes = findRoutesBetweenStops(closestStop, destination)
  if (routes.length === 0) return null

  // Add walking distance to each route
  const walkingDistance = calculateWalkingDistance(userLat, userLon, closestStop)

  const routesWithWalking = routes.map((route) => ({
    ...route,
    walkingDistance,
    estimatedTime: route.estimatedTime + Math.ceil(walkingDistance * 12), // Add 12 min per km walking
  }))

  // Return the fastest route
  return routesWithWalking.sort((a, b) => a.estimatedTime - b.estimatedTime)[0]
}

// Get nearby bus stops within a radius
export function getNearbyBusStops(userLat: number, userLon: number, radiusKm = 1): BusStop[] {
  return mockBusStops
    .map((stop) => ({
      ...stop,
      distance: calculateDistance(userLat, userLon, stop.latitude, stop.longitude),
    }))
    .filter((stop) => stop.distance <= radiusKm)
    .sort((a, b) => a.distance - b.distance)
}

// Mock OSRM-like routing (in a real app, this would call the OSRM API)
export async function calculateRouteTime(
  fromLat: number,
  fromLon: number,
  toLat: number,
  toLon: number,
): Promise<number> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 100))

  // Mock calculation: roughly 2-3 minutes per kilometer by bus
  const distance = calculateDistance(fromLat, fromLon, toLat, toLon)
  return Math.ceil(distance * 2.5 + Math.random() * 2)
}

// Format time in minutes to human readable format
export function formatTime(minutes: number): string {
  if (minutes < 1) return "Now"
  if (minutes === 1) return "1 min"
  if (minutes < 60) return `${Math.round(minutes)} mins`

  const hours = Math.floor(minutes / 60)
  const remainingMins = Math.round(minutes % 60)

  if (remainingMins === 0) return `${hours}h`
  return `${hours}h ${remainingMins}m`
}

// Format distance to human readable format
export function formatDistance(km: number): string {
  if (km < 0.1) return "< 100m"
  if (km < 1) return `${Math.round(km * 1000)}m`
  return `${km.toFixed(1)}km`
}

export async function findBestRouteWithWalking(
  userLat: number,
  userLon: number,
  destination: BusStop,
  closestStop?: BusStop,
): Promise<RouteOption | null> {
  if (!closestStop) return null

  const routes = findRoutesBetweenStops(closestStop, destination)
  if (routes.length === 0) return null

  const osrmWalkingRoute = await getRoute(userLat, userLon, closestStop.latitude, closestStop.longitude, "walking")

  let walkingRoute: WalkingRoute
  if (osrmWalkingRoute) {
    walkingRoute = {
      coordinates: osrmWalkingRoute.coordinates,
      distance: osrmWalkingRoute.distance / 1000, // Convert to km
      duration: Math.ceil(osrmWalkingRoute.duration / 60), // Convert to minutes
      instructions: [
        "Head towards the bus stop",
        osrmWalkingRoute.distance > 500 ? "Continue following the route" : "Short walk ahead",
        "Arrive at bus stop",
      ],
    }
  } else {
    // Fallback to simple calculation
    walkingRoute = await calculateWalkingRoute(userLat, userLon, closestStop.latitude, closestStop.longitude)
  }

  // Add walking information to each route
  const routesWithWalking = routes.map((route) => ({
    ...route,
    walkingRoute,
    walkingDistance: walkingRoute.distance,
    estimatedTime: route.estimatedTime + walkingRoute.duration,
    transportMode: walkingRoute.distance > 0.1 ? ("mixed" as const) : ("bus" as const),
  }))

  // Return the fastest route
  return routesWithWalking.sort((a, b) => a.estimatedTime - b.estimatedTime)[0]
}

export async function shouldWalkDirectly(
  userLat: number,
  userLon: number,
  destination: BusStop,
): Promise<{ shouldWalk: boolean; walkingRoute?: WalkingRoute; reason?: string }> {
  const directDistance = calculateDistance(userLat, userLon, destination.latitude, destination.longitude)

  // If destination is very close (less than 500m), suggest walking
  if (directDistance < 0.5) {
    const osrmWalkingRoute = await getRoute(userLat, userLon, destination.latitude, destination.longitude, "walking")

    let walkingRoute: WalkingRoute
    if (osrmWalkingRoute) {
      walkingRoute = {
        coordinates: osrmWalkingRoute.coordinates,
        distance: osrmWalkingRoute.distance / 1000, // Convert to km
        duration: Math.ceil(osrmWalkingRoute.duration / 60), // Convert to minutes
        instructions: [
          "Head directly to destination",
          osrmWalkingRoute.distance > 300 ? "Continue following the route" : "Short walk",
          "Arrive at destination",
        ],
      }
    } else {
      // Fallback
      walkingRoute = await calculateWalkingRoute(userLat, userLon, destination.latitude, destination.longitude)
    }

    return {
      shouldWalk: true,
      walkingRoute,
      reason: "Destination is very close - walking is faster",
    }
  }

  return { shouldWalk: false }
}
