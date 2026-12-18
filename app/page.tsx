"use client"

import { useState } from "react"
import { OnboardingFlow } from "@/components/onboarding-flow"
import { BusEtaApp } from "@/components/bus-eta-app"

export default function HomePage() {
  const [userLocation, setUserLocation] = useState<{
    latitude: number
    longitude: number
  } | null>(null)

  const handleOnboardingComplete = (latitude: number, longitude: number) => {
    setUserLocation({ latitude, longitude })
  }

  if (!userLocation) {
    return <OnboardingFlow onComplete={handleOnboardingComplete} />
  }

  return <BusEtaApp userLatitude={userLocation.latitude} userLongitude={userLocation.longitude} />
}
