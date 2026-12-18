// OSRM-like routing service for realistic road-following routes
export interface OSRMRoute {
  coordinates: [number, number][]
  distance: number // in meters
  duration: number // in seconds
}

export interface OSRMResponse {
  routes: OSRMRoute[]
  code: string
}

// Simulate OSRM routing service with realistic road-following paths
export async function getRoute(
  startLat: number,
  startLon: number,
  endLat: number,
  endLon: number,
  profile: "driving" | "walking" | "cycling" = "driving",
): Promise<OSRMRoute | null> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 300))

  const distance = calculateHaversineDistance(startLat, startLon, endLat, endLon)

  // Generate realistic road-following coordinates
  const coordinates = generateRoadFollowingPath(startLat, startLon, endLat, endLon, profile)

  // Calculate realistic duration based on profile
  let avgSpeed: number
  switch (profile) {
    case "walking":
      avgSpeed = 5 // 5 km/h
      break
    case "cycling":
      avgSpeed = 15 // 15 km/h
      break
    case "driving":
    default:
      avgSpeed = 25 // 25 km/h average in city traffic
      break
  }

  const duration = ((distance * 1000) / avgSpeed) * 3.6 // Convert to seconds

  return {
    coordinates,
    distance: distance * 1000, // Convert to meters
    duration,
  }
}

function calculateHaversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371 // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function generateRoadFollowingPath(
  startLat: number,
  startLon: number,
  endLat: number,
  endLon: number,
  profile: "driving" | "walking" | "cycling",
): [number, number][] {
  const coordinates: [number, number][] = []

  // Start point
  coordinates.push([startLat, startLon])

  const distance = calculateHaversineDistance(startLat, startLon, endLat, endLon)

  // Number of intermediate points based on distance and profile
  let numPoints: number
  if (profile === "walking") {
    numPoints = Math.max(5, Math.floor(distance * 20)) // More points for walking routes
  } else {
    numPoints = Math.max(8, Math.floor(distance * 15)) // Detailed road following
  }

  // Generate waypoints that simulate following roads
  for (let i = 1; i < numPoints; i++) {
    const ratio = i / numPoints

    // Base interpolation
    let lat = startLat + (endLat - startLat) * ratio
    let lon = startLon + (endLon - startLon) * ratio

    // Add road-following variations
    // Simulate following major roads with slight curves and turns
    const roadVariation = 0.002 // Adjust for road following realism

    // Create S-curves and turns that simulate real roads
    const curveIntensity = Math.sin(ratio * Math.PI * 3) * roadVariation
    const turnVariation = Math.cos(ratio * Math.PI * 2) * roadVariation * 0.5

    // Apply variations perpendicular to the direct line
    const bearing = Math.atan2(endLon - startLon, endLat - startLat)
    const perpBearing = bearing + Math.PI / 2

    lat += Math.cos(perpBearing) * curveIntensity
    lon += Math.sin(perpBearing) * curveIntensity

    // Add some randomness for realistic road patterns
    lat += (Math.random() - 0.5) * turnVariation
    lon += (Math.random() - 0.5) * turnVariation

    coordinates.push([lat, lon])
  }

  // End point
  coordinates.push([endLat, endLon])

  return coordinates
}

// Get route between multiple waypoints (for bus routes)
export async function getRouteWithWaypoints(
  waypoints: [number, number][],
  profile: "driving" | "walking" | "cycling" = "driving",
): Promise<OSRMRoute | null> {
  if (waypoints.length < 2) return null

  const allCoordinates: [number, number][] = []
  let totalDistance = 0
  let totalDuration = 0

  // Get route segments between consecutive waypoints
  for (let i = 0; i < waypoints.length - 1; i++) {
    const [startLat, startLon] = waypoints[i]
    const [endLat, endLon] = waypoints[i + 1]

    const segment = await getRoute(startLat, startLon, endLat, endLon, profile)
    if (segment) {
      // Skip the first coordinate of subsequent segments to avoid duplication
      const segmentCoords = i === 0 ? segment.coordinates : segment.coordinates.slice(1)
      allCoordinates.push(...segmentCoords)
      totalDistance += segment.distance
      totalDuration += segment.duration
    }
  }

  return {
    coordinates: allCoordinates,
    distance: totalDistance,
    duration: totalDuration,
  }
}
