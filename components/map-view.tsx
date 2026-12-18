"use client"

import { useEffect, useRef } from "react"
import type { BusStop, LiveBus, WalkingRoute } from "@/lib/mock-data"
import { mockLiveBuses, mockBusRoutes, mockBusStops } from "@/lib/mock-data"
import { getRouteWithWaypoints, getRoute } from "@/lib/osrm-routing"

interface MapViewProps {
  userLatitude: number
  userLongitude: number
  destination: BusStop | null
  closestStop: BusStop | null
  selectedBus?: LiveBus | null
  selectedRoute?: string | null
  walkingRoute?: WalkingRoute | null
}

export function MapView({
  userLatitude,
  userLongitude,
  destination,
  closestStop,
  selectedBus,
  selectedRoute,
  walkingRoute,
}: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any>(null)
  const markersRef = useRef<any[]>([])
  const routeLayersRef = useRef<any[]>([])

  useEffect(() => {
    // Dynamically import Leaflet to avoid SSR issues
    const initMap = async () => {
      if (typeof window === "undefined" || !mapRef.current) return

      // Import Leaflet dynamically
      const L = (await import("leaflet")).default

      // Import Leaflet CSS
      if (!document.querySelector('link[href*="leaflet.css"]')) {
        const link = document.createElement("link")
        link.rel = "stylesheet"
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        document.head.appendChild(link)
      }

      // Fix default markers
      delete (L.Icon.Default.prototype as any)._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
        iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
        shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
      })

      // Initialize map if not already done
      if (!mapInstanceRef.current) {
        mapInstanceRef.current = L.map(mapRef.current, {
          touchZoom: true,
          scrollWheelZoom: true,
          doubleClickZoom: true,
          boxZoom: true,
          keyboard: true,
          dragging: true,
          zoomControl: true,
        }).setView([userLatitude, userLongitude], 14)

        // Add tile layer
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(mapInstanceRef.current)

        // Hide loading overlay once map is ready
        mapInstanceRef.current.whenReady(() => {
          const loadingEl = document.getElementById("map-loading")
          if (loadingEl) {
            loadingEl.style.display = "none"
          }
        })
      }

      // Clear existing markers and route layers
      markersRef.current.forEach((marker) => marker.remove())
      markersRef.current = []
      routeLayersRef.current.forEach((layer) => layer.remove())
      routeLayersRef.current = []

      // Add user location marker
      const userIcon = L.divIcon({
        html: `<div class="w-4 h-4 bg-blue-500 border-2 border-white rounded-full shadow-lg animate-pulse"></div>`,
        className: "custom-div-icon",
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      })

      const userMarker = L.marker([userLatitude, userLongitude], { icon: userIcon })
        .addTo(mapInstanceRef.current)
        .bindPopup("Your Location")
      markersRef.current.push(userMarker)

      // Add all bus stops as small markers
      mockBusStops.forEach((stop) => {
        const isClosest = closestStop?.id === stop.id
        const isDestination = destination?.id === stop.id

        let stopIcon
        if (isDestination) {
          stopIcon = L.divIcon({
            html: `<div class="w-6 h-6 bg-orange-500 border-2 border-white rounded-lg shadow-lg flex items-center justify-center">
                     <div class="w-2 h-2 bg-white rounded-full"></div>
                   </div>`,
            className: "custom-div-icon",
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          })
        } else if (isClosest) {
          stopIcon = L.divIcon({
            html: `<div class="w-6 h-6 bg-cyan-500 border-2 border-white rounded-lg shadow-lg flex items-center justify-center">
                     <div class="w-2 h-2 bg-white rounded-full"></div>
                   </div>`,
            className: "custom-div-icon",
            iconSize: [24, 24],
            iconAnchor: [12, 12],
          })
        } else {
          stopIcon = L.divIcon({
            html: `<div class="w-4 h-4 bg-gray-400 border border-white rounded-full shadow"></div>`,
            className: "custom-div-icon",
            iconSize: [16, 16],
            iconAnchor: [8, 8],
          })
        }

        const stopMarker = L.marker([stop.latitude, stop.longitude], { icon: stopIcon })
          .addTo(mapInstanceRef.current)
          .bindPopup(`<strong>${stop.name}</strong><br/>${stop.routes.length} routes available`)
        markersRef.current.push(stopMarker)
      })

      mockLiveBuses.forEach((bus) => {
        const route = mockBusRoutes.find((r) => r.id === bus.routeId)
        const isSelected = selectedBus?.id === bus.id

        const busIcon = L.divIcon({
          html: `<div class="w-8 h-8 ${isSelected ? "bg-yellow-400" : "bg-red-500"} border-2 border-white rounded-lg shadow-lg flex items-center justify-center ${bus.speed > 0 ? "animate-pulse" : ""}">
                   <svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                     <path d="M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm9 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm1.5-6H6V6h12v5z"/>
                   </svg>
                 </div>`,
          className: "custom-div-icon",
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        })

        const busMarker = L.marker([bus.latitude, bus.longitude], { icon: busIcon })
          .addTo(mapInstanceRef.current)
          .bindPopup(`<strong>${route?.name || bus.routeId}</strong><br/>
                      Speed: ${bus.speed} km/h<br/>
                      ETA to next stop: ${bus.eta} min`)
        markersRef.current.push(busMarker)
      })

      if (selectedRoute) {
        const route = mockBusRoutes.find((r) => r.id === selectedRoute)
        if (route) {
          const routeStops = route.stops
            .map((stopId) => mockBusStops.find((stop) => stop.id === stopId))
            .filter(Boolean)

          if (routeStops.length > 1) {
            // Use OSRM-like routing for realistic road-following paths
            const waypoints: [number, number][] = routeStops.map((stop) => [stop!.latitude, stop!.longitude])

            getRouteWithWaypoints(waypoints, "driving").then((osrmRoute) => {
              if (osrmRoute && mapInstanceRef.current) {
                const routeLine = L.polyline(osrmRoute.coordinates, {
                  color: route.color,
                  weight: 5,
                  opacity: 0.9,
                  dashArray: route.isActive ? undefined : "15, 10",
                  lineCap: "round",
                  lineJoin: "round",
                }).addTo(mapInstanceRef.current)

                routeLayersRef.current.push(routeLine)

                // Add route info popup
                const midIndex = Math.floor(osrmRoute.coordinates.length / 2)
                const midPoint = osrmRoute.coordinates[midIndex]

                const routePopup = L.popup()
                  .setLatLng(midPoint)
                  .setContent(`
                    <div class="text-center">
                      <strong>${route.name}</strong><br/>
                      Distance: ${(osrmRoute.distance / 1000).toFixed(1)}km<br/>
                      Status: ${route.isActive ? "Active" : "Inactive"}
                    </div>
                  `)

                // Show popup briefly when route is selected
                setTimeout(() => {
                  if (mapInstanceRef.current) {
                    routePopup.openOn(mapInstanceRef.current)
                    setTimeout(() => mapInstanceRef.current?.closePopup(), 4000)
                  }
                }, 500)
              }
            })
          }
        }
      }

      if (walkingRoute && walkingRoute.coordinates.length > 1) {
        // Use OSRM routing for realistic walking paths
        const startCoord = walkingRoute.coordinates[0]
        const endCoord = walkingRoute.coordinates[walkingRoute.coordinates.length - 1]

        getRoute(startCoord[0], startCoord[1], endCoord[0], endCoord[1], "walking").then((osrmWalkingRoute) => {
          if (osrmWalkingRoute && mapInstanceRef.current) {
            const walkingLine = L.polyline(osrmWalkingRoute.coordinates, {
              color: "#10b981", // Green color for walking
              weight: 4,
              opacity: 0.8,
              dashArray: "8, 12", // More visible dotted pattern
              lineCap: "round",
              lineJoin: "round",
            }).addTo(mapInstanceRef.current)

            routeLayersRef.current.push(walkingLine)

            // Add walking distance popup at midpoint
            const midIndex = Math.floor(osrmWalkingRoute.coordinates.length / 2)
            const midPoint = osrmWalkingRoute.coordinates[midIndex]

            const walkingPopup = L.popup()
              .setLatLng(midPoint)
              .setContent(`
                <div class="text-center">
                  <strong>🚶 Walking Route</strong><br/>
                  Distance: ${(osrmWalkingRoute.distance).toFixed(0)}m<br/>
                  Time: ${Math.ceil(osrmWalkingRoute.duration / 60)} min
                </div>
              `)

            // Show popup briefly
            setTimeout(() => {
              if (mapInstanceRef.current) {
                walkingPopup.openOn(mapInstanceRef.current)
                setTimeout(() => mapInstanceRef.current?.closePopup(), 5000)
              }
            }, 1000)
          }
        })
      }

      // Fit map to show relevant markers
      if (destination) {
        const group = L.featureGroup([
          L.marker([userLatitude, userLongitude]),
          L.marker([destination.latitude, destination.longitude]),
          ...(closestStop ? [L.marker([closestStop.latitude, closestStop.longitude])] : []),
        ])
        mapInstanceRef.current.fitBounds(group.getBounds().pad(0.1))
      } else {
        // Center on user location
        mapInstanceRef.current.setView([userLatitude, userLongitude], 15)
      }
    }

    initMap()

    // Cleanup function
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [userLatitude, userLongitude, destination, closestStop, selectedBus, selectedRoute, walkingRoute])

  return (
    <div className="relative w-full h-full">
      <div ref={mapRef} className="w-full h-full rounded-lg overflow-hidden" />

      {/* Map Controls Overlay */}
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
        <button
          onClick={() => {
            if (mapInstanceRef.current) {
              mapInstanceRef.current.setView([userLatitude, userLongitude], 15)
            }
          }}
          className="w-10 h-10 bg-background/90 backdrop-blur border border-border rounded-lg shadow-lg flex items-center justify-center hover:bg-background transition-colors"
          title="Center on my location"
        >
          <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
            />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
      </div>

      {/* Loading overlay for initial load */}
      <div className="absolute inset-0 bg-muted/50 flex items-center justify-center" id="map-loading">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">Loading map...</p>
        </div>
      </div>
    </div>
  )
}
