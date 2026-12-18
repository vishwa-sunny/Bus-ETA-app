"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { MapPin, Navigation, AlertCircle } from "lucide-react"
import { useLocation } from "@/hooks/use-location"

interface OnboardingFlowProps {
  onComplete: (latitude: number, longitude: number) => void
}

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const { latitude, longitude, error, loading, hasPermission, requestLocation } = useLocation()
  const [step, setStep] = useState<"welcome" | "location" | "error">("welcome")

  const handleLocationRequest = () => {
    setStep("location")
    requestLocation()
  }

  const handleTryAgain = () => {
    setStep("location")
    requestLocation()
  }

  // Auto-complete when location is obtained
  if (latitude && longitude && hasPermission) {
    onComplete(latitude, longitude)
    return null
  }

  // Show error step if there's an error
  if (error && step !== "error") {
    setStep("error")
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        {step === "welcome" && (
          <>
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                <Navigation className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="text-2xl font-bold text-balance">Welcome to BusETA</CardTitle>
              <CardDescription className="text-pretty">
                Get real-time bus arrival times and find the best routes to your destination
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={handleLocationRequest} className="w-full" size="lg">
                <MapPin className="w-4 h-4 mr-2" />
                Enable Location Access
              </Button>
              <p className="text-xs text-muted-foreground text-center mt-3 text-pretty">
                We need your location to show nearby bus stops and accurate arrival times
              </p>
            </CardContent>
          </>
        )}

        {step === "location" && (
          <>
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
              <CardTitle className="text-xl">Getting your location...</CardTitle>
              <CardDescription>Please allow location access when prompted</CardDescription>
            </CardHeader>
          </>
        )}

        {step === "error" && (
          <>
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-destructive" />
              </div>
              <CardTitle className="text-xl">Location Access Required</CardTitle>
              <CardDescription className="text-pretty">{error}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={handleTryAgain} className="w-full" size="lg">
                Try Again
              </Button>
              <p className="text-xs text-muted-foreground text-center mt-3 text-pretty">
                Location access is required to show nearby bus stops and routes
              </p>
            </CardContent>
          </>
        )}
      </Card>
    </div>
  )
}
