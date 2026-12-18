// Mock data for bus routes, stops, and real-time locations

export interface BusStop {
  id: string
  name: string
  latitude: number
  longitude: number
  routes: string[]
  keywords?: string[]
}

export interface BusRoute {
  id: string
  name: string
  color: string
  stops: string[]
  isActive: boolean // Whether buses are currently running on this route
}

export interface LiveBus {
  id: string
  routeId: string
  latitude: number
  longitude: number
  heading: number
  speed: number
  nextStopId: string
  eta: number // minutes to next stop
}

// Mock bus stops in a city (using coordinates around a central point)
export const mockBusStops: BusStop[] = [
  {
    id: "stop1",
    name: "Secunderabad Railway Station",
    latitude: 17.4399,
    longitude: 78.5017,
    routes: ["Route1", "Route2", "Route3", "Route7"],
    keywords: ["secu", "secunderabad", "railway", "station", "main", "junction"],
  },
  {
    id: "stop2",
    name: "Shapu Bus Stop",
    latitude: 17.485,
    longitude: 78.3426,
    routes: ["Route1", "Route4", "Route8"],
    keywords: ["shapu", "shamshabad", "airport road"],
  },
  {
    id: "stop3",
    name: "Jeedimetla Bus Stand",
    latitude: 17.5081,
    longitude: 78.4482,
    routes: ["Route2", "Route5", "Route9"],
    keywords: ["jeedimetla", "jeedi", "industrial area", "quthbullapur"],
  },
  {
    id: "stop4",
    name: "Surat Ram X Roads",
    latitude: 17.4326,
    longitude: 78.4071,
    routes: ["Route3", "Route6", "Route10"],
    keywords: ["surat ram", "suratram", "x roads", "crossroads", "junction"],
  },
  {
    id: "stop5",
    name: "Gandimaisamma Bus Stop",
    latitude: 17.5234,
    longitude: 78.3891,
    routes: ["Route4", "Route7", "Route1", "Route13"],
    keywords: ["gandimaisamma", "gandi", "kompally", "medchal"],
  },
  {
    id: "stop6",
    name: "Patancharevu Bus Stand",
    latitude: 17.4567,
    longitude: 78.3234,
    routes: ["Route5", "Route8", "Route2", "Route14"],
    keywords: ["patancharevu", "patancharuvu", "medak road", "outer ring road"],
  },
  {
    id: "stop7",
    name: "Hitech City",
    latitude: 17.4435,
    longitude: 78.3772,
    routes: ["Route6", "Route9", "Route3", "Route15"],
    keywords: ["hitech", "hitec", "cyberabad", "gachibowli", "it hub"],
  },
  {
    id: "stop8",
    name: "Kukatpally Housing Board",
    latitude: 17.484,
    longitude: 78.4071,
    routes: ["Route7", "Route10", "Route4", "Route16"],
    keywords: ["kukatpally", "kphb", "housing board", "metro", "kuk"],
  },
  {
    id: "stop9",
    name: "Miyapur Metro Station",
    latitude: 17.4967,
    longitude: 78.3588,
    routes: ["Route8", "Route1", "Route5", "Route17"],
    keywords: ["miyapur", "metro", "terminal", "end point", "miy"],
  },
  {
    id: "stop10",
    name: "Uppal Bus Depot",
    latitude: 17.4065,
    longitude: 78.5691,
    routes: ["Route9", "Route2", "Route6", "Route18"],
    keywords: ["uppal", "depot", "bus stand", "main depot", "upp"],
  },
  {
    id: "stop11",
    name: "Mehdipatnam Bus Station",
    latitude: 17.385,
    longitude: 78.4867,
    routes: ["Route10", "Route3", "Route7", "Route19"],
    keywords: ["mehdipatnam", "mehdi", "bus station", "junction", "meh"],
  },
  {
    id: "stop12",
    name: "Jubilee Hills Check Post",
    latitude: 17.4239,
    longitude: 78.4738,
    routes: ["Route1", "Route8", "Route9", "Route20"],
    keywords: ["jubilee hills", "check post", "banjara hills", "jub"],
  },
  {
    id: "stop13",
    name: "Paradise Circle",
    latitude: 17.4416,
    longitude: 78.4983,
    routes: ["Route11", "Route12"],
    keywords: ["paradise", "para", "circle", "food court", "restaurant"],
  },
  {
    id: "stop14",
    name: "Begumpet Airport",
    latitude: 17.4532,
    longitude: 78.4613,
    routes: ["Route13", "Route14"],
    keywords: ["begumpet", "begu", "airport", "old airport"],
  },
  {
    id: "stop15",
    name: "Ameerpet Metro",
    latitude: 17.4374,
    longitude: 78.4482,
    routes: ["Route15", "Route16"],
    keywords: ["ameerpet", "ameer", "metro", "coaching center"],
  },
  {
    id: "stop16",
    name: "Punjagutta",
    latitude: 17.4239,
    longitude: 78.4513,
    routes: ["Route17", "Route18"],
    keywords: ["punjagutta", "punja", "panjagutta", "commercial"],
  },
  {
    id: "stop17",
    name: "Somajiguda",
    latitude: 17.4126,
    longitude: 78.4513,
    routes: ["Route19", "Route20"],
    keywords: ["somajiguda", "soma", "raj bhavan", "government"],
  },
  {
    id: "stop18",
    name: "Kondapur Village",
    latitude: 17.4615,
    longitude: 78.3615,
    routes: ["Route11", "Route15"],
    keywords: ["kondapur", "kond", "village", "it corridor"],
  },
  {
    id: "stop19",
    name: "Madhapur DLF",
    latitude: 17.4483,
    longitude: 78.3915,
    routes: ["Route12", "Route16"],
    keywords: ["madhapur", "madh", "dlf", "cyber towers"],
  },
  {
    id: "stop20",
    name: "Gachibowli Stadium",
    latitude: 17.4399,
    longitude: 78.3482,
    routes: ["Route13", "Route17"],
    keywords: ["gachibowli", "gachi", "stadium", "sports complex"],
  },
]

// Mock bus routes in a city
export const mockBusRoutes: BusRoute[] = [
  {
    id: "Route1",
    name: "Secunderabad - Miyapur Express",
    color: "#ef4444",
    stops: ["stop1", "stop12", "stop7", "stop5", "stop9"],
    isActive: true,
  },
  {
    id: "Route2",
    name: "Jeedimetla - Uppal Circular",
    color: "#3b82f6",
    stops: ["stop2", "stop6", "stop1", "stop10"],
    isActive: true,
  },
  {
    id: "Route3",
    name: "Surat Ram - Mehdipatnam Direct",
    color: "#22c55e",
    stops: ["stop4", "stop1", "stop7", "stop11"],
    isActive: true,
  },
  {
    id: "Route4",
    name: "Alwal - KPHB Metro Feeder",
    color: "#eab308",
    stops: ["stop3", "stop5", "stop8"],
    isActive: true,
  },
  {
    id: "Route5",
    name: "Patancharevu - Miyapur Loop",
    color: "#8b5cf6",
    stops: ["stop6", "stop2", "stop9"],
    isActive: true,
  },
  {
    id: "Route6",
    name: "Hitech City - Uppal IT Corridor",
    color: "#f97316",
    stops: ["stop7", "stop3", "stop10"],
    isActive: true,
  },
  {
    id: "Route7",
    name: "Gandimaisamma - Mehdipatnam Express",
    color: "#06b6d4",
    stops: ["stop5", "stop1", "stop8", "stop11"],
    isActive: true,
  },
  {
    id: "Route8",
    name: "Sikandarabad - Miyapur Metro",
    color: "#84cc16",
    stops: ["stop4", "stop6", "stop12", "stop9"],
    isActive: true,
  },
  {
    id: "Route9",
    name: "Jeedimetla - Jubilee Hills Premium",
    color: "#ec4899",
    stops: ["stop2", "stop7", "stop12", "stop10"],
    isActive: true,
  },
  {
    id: "Route10",
    name: "KPHB - Mehdipatnam Night Service",
    color: "#6366f1",
    stops: ["stop8", "stop4", "stop11"],
    isActive: true,
  },
  {
    id: "Route11",
    name: "Paradise - Kondapur Express",
    color: "#f59e0b",
    stops: ["stop13", "stop18", "stop3"],
    isActive: true,
  },
  {
    id: "Route12",
    name: "Begumpet - Madhapur IT Shuttle",
    color: "#10b981",
    stops: ["stop14", "stop19", "stop13"],
    isActive: true,
  },
  {
    id: "Route13",
    name: "Ameerpet - Gachibowli Tech Park",
    color: "#8b5cf6",
    stops: ["stop15", "stop20", "stop14"],
    isActive: true,
  },
  {
    id: "Route14",
    name: "Punjagutta - Patancharevu Outer Ring",
    color: "#ef4444",
    stops: ["stop16", "stop6", "stop14"],
    isActive: true,
  },
  {
    id: "Route15",
    name: "Somajiguda - Kondapur Metro Feeder",
    color: "#3b82f6",
    stops: ["stop17", "stop18", "stop15"],
    isActive: true,
  },
  {
    id: "Route16",
    name: "KPHB - Madhapur Direct",
    color: "#22c55e",
    stops: ["stop8", "stop19", "stop16"],
    isActive: true,
  },
  {
    id: "Route17",
    name: "Miyapur - Gachibowli Stadium",
    color: "#eab308",
    stops: ["stop9", "stop20", "stop17"],
    isActive: true,
  },
  {
    id: "Route18",
    name: "Uppal - Punjagutta Business District",
    color: "#f97316",
    stops: ["stop10", "stop16", "stop18"],
    isActive: true,
  },
  {
    id: "Route19",
    name: "Mehdipatnam - Somajiguda Government",
    color: "#06b6d4",
    stops: ["stop11", "stop17", "stop19"],
    isActive: true,
  },
  {
    id: "Route20",
    name: "Jubilee Hills - Somajiguda Premium",
    color: "#84cc16",
    stops: ["stop12", "stop17", "stop20"],
    isActive: true,
  },
]

// Mock live bus locations (these would normally come from GPS tracking)
export const mockLiveBuses: LiveBus[] = [
  // Bus A - Currently on Route 1 (approaching Jeedimetla)
  {
    id: "busA",
    routeId: "Route1",
    latitude: 17.435,
    longitude: 78.45,
    heading: 45,
    speed: 25,
    nextStopId: "stop7",
    eta: 3, // More realistic - approaching in 3 minutes
  },
  // Bus B - Currently on Route 2 (at Secunderabad)
  {
    id: "busB",
    routeId: "Route2",
    latitude: 17.4399,
    longitude: 78.5017,
    heading: 180,
    speed: 0, // Stopped at station
    nextStopId: "stop3",
    eta: 2, // Departing in 2 minutes
  },
  // Bus C - Currently on Route 9 (approaching Jeedimetla)
  {
    id: "busC",
    routeId: "Route9",
    latitude: 17.505,
    longitude: 78.445,
    heading: 270,
    speed: 15, // Slower in traffic
    nextStopId: "stop3",
    eta: 1, // Very close - 1 minute
  },
]

// Function to calculate distance between two coordinates (Haversine formula)
export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371 // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

// Find closest bus stop to user location
export function findClosestBusStop(userLat: number, userLon: number): BusStop | null {
  if (mockBusStops.length === 0) return null

  let closest = mockBusStops[0]
  let minDistance = calculateDistance(userLat, userLon, closest.latitude, closest.longitude)

  for (let i = 1; i < mockBusStops.length; i++) {
    const distance = calculateDistance(userLat, userLon, mockBusStops[i].latitude, mockBusStops[i].longitude)
    if (distance < minDistance) {
      minDistance = distance
      closest = mockBusStops[i]
    }
  }

  return closest
}

// Get buses for a specific route
export function getBusesForRoute(routeId: string): LiveBus[] {
  return mockLiveBuses.filter((bus) => bus.routeId === routeId)
}

export function searchDestinations(query: string): BusStop[] {
  if (!query.trim() || query.trim().length < 1) return []

  const searchTerm = query.toLowerCase().trim()
  console.log("[v0] Searching for:", searchTerm)

  const results = mockBusStops
    .filter((stop) => {
      // Match by name (partial match)
      const nameMatch = stop.name.toLowerCase().includes(searchTerm)

      // Match by keywords/aliases (both partial and exact)
      const keywordMatch =
        stop.keywords?.some((keyword) => {
          const keywordLower = keyword.toLowerCase()
          return (
            keywordLower.startsWith(searchTerm) ||
            keywordLower.includes(searchTerm) ||
            searchTerm.startsWith(keywordLower)
          )
        }) || false

      return nameMatch || keywordMatch
    })
    .sort((a, b) => {
      // Prioritize exact keyword matches first
      const aExactMatch = a.keywords?.some((k) => k.toLowerCase() === searchTerm) || false
      const bExactMatch = b.keywords?.some((k) => k.toLowerCase() === searchTerm) || false

      if (aExactMatch && !bExactMatch) return -1
      if (!aExactMatch && bExactMatch) return 1

      // Then prioritize starts-with matches
      const aStartsMatch =
        a.keywords?.some((k) => k.toLowerCase().startsWith(searchTerm)) || a.name.toLowerCase().startsWith(searchTerm)
      const bStartsMatch =
        b.keywords?.some((k) => k.toLowerCase().startsWith(searchTerm)) || b.name.toLowerCase().startsWith(searchTerm)

      if (aStartsMatch && !bStartsMatch) return -1
      if (!aStartsMatch && bStartsMatch) return 1

      return 0
    })
    .slice(0, 10) // Show top 10 results

  console.log(
    "[v0] Search results:",
    results.length,
    results.map((r) => r.name),
  )
  return results
}

export function getRouteStatus(routeId: string): { isActive: boolean; nextBusEta?: number; reason?: string } {
  const route = mockBusRoutes.find((r) => r.id === routeId)
  if (!route) return { isActive: false, reason: "Route not found" }

  if (!route.isActive) {
    return {
      isActive: false,
      reason: "No buses currently running on this route",
    }
  }

  const routeBuses = mockLiveBuses.filter((bus) => bus.routeId === routeId)
  if (routeBuses.length === 0) {
    return {
      isActive: false,
      reason: "Buses temporarily unavailable",
    }
  }

  const nextBus = routeBuses.reduce((closest, bus) => (bus.eta < closest.eta ? bus : closest))

  return {
    isActive: true,
    nextBusEta: nextBus.eta,
  }
}

export function calculateRealisticETA(
  busLat: number,
  busLon: number,
  stopLat: number,
  stopLon: number,
  currentSpeed: number,
  timeOfDay: number = new Date().getHours(),
): number {
  const distance = calculateDistance(busLat, busLon, stopLat, stopLon)

  // Base time calculation
  const baseTime = (distance * 60) / Math.max(currentSpeed, 5) // Convert to minutes, minimum 5 km/h

  // Traffic factor based on time of day
  let trafficFactor = 1
  if (timeOfDay >= 8 && timeOfDay <= 10)
    trafficFactor = 1.5 // Morning rush
  else if (timeOfDay >= 17 && timeOfDay <= 19)
    trafficFactor = 1.4 // Evening rush
  else if (timeOfDay >= 12 && timeOfDay <= 14) trafficFactor = 1.2 // Lunch time

  // Add stop time (buses don't move continuously)
  const stopTime = Math.random() * 2 + 1 // 1-3 minutes for stops

  return Math.ceil(baseTime * trafficFactor + stopTime)
}

export interface WalkingRoute {
  coordinates: [number, number][]
  distance: number
  duration: number // in minutes
  instructions: string[]
}

export async function calculateWalkingRoute(
  fromLat: number,
  fromLon: number,
  toLat: number,
  toLon: number,
): Promise<WalkingRoute> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 200))

  const distance = calculateDistance(fromLat, fromLon, toLat, toLon)

  // Generate intermediate points for a more realistic route
  const steps = Math.max(3, Math.floor(distance * 10)) // More points for longer distances
  const coordinates: [number, number][] = []

  for (let i = 0; i <= steps; i++) {
    const ratio = i / steps
    const lat = fromLat + (toLat - fromLat) * ratio + (Math.random() - 0.5) * 0.001
    const lon = fromLon + (toLon - fromLon) * ratio + (Math.random() - 0.5) * 0.001
    coordinates.push([lat, lon])
  }

  // Walking speed: approximately 5 km/h
  const duration = Math.ceil(distance * 12) // 12 minutes per km

  const instructions = [
    "Head towards the bus stop",
    distance > 0.5 ? "Continue straight for most of the way" : "Short walk ahead",
    "Arrive at bus stop",
  ].filter(Boolean)

  return {
    coordinates,
    distance,
    duration,
    instructions,
  }
}
