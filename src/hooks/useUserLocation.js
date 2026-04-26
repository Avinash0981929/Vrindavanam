import { useState, useCallback } from 'react'

export default function useUserLocation() {
  const [location, setLocation] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const getLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Your browser does not support GPS detection.')
      return
    }
    setLoading(true)
    setError(null)

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude, accuracy } = position.coords
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
            { headers: { 'Accept-Language': 'en' } }
          )
          const data = await res.json()
          setLocation({
            lat: latitude,
            lng: longitude,
            accuracy_m: Math.round(accuracy),
            village: data.address?.village || data.address?.town || data.address?.city || '',
            district: data.address?.county || data.address?.district || '',
            state: data.address?.state || '',
            country: data.address?.country || '',
          })
        } catch {
          setLocation({
            lat: latitude,
            lng: longitude,
            accuracy_m: Math.round(accuracy),
            village: '', district: '', state: '', country: 'India',
          })
        }
        setLoading(false)
      },
      (err) => {
        setLoading(false)
        if (err.code === 1) setError('Location permission denied. Please allow access and try again.')
        else if (err.code === 2) setError('Location unavailable. Please try again.')
        else setError('Could not get location. Please try again.')
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    )
  }, [])

  return { location, loading, error, getLocation }
}