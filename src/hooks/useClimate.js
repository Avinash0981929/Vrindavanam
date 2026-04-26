import { useState, useEffect } from 'react'

function classifyClimate(lat, rainfall, maxTemp) {
  if (lat >= 8 && lat <= 25 && rainfall > 1500) return 'Humid Tropical'
  if (lat >= 15 && lat <= 25 && rainfall >= 700 && rainfall <= 1200) return 'Hot Semi-Arid (Deccan)'
  if (rainfall < 700) return 'Arid / Dryland'
  if (lat >= 25 && maxTemp < 30) return 'Sub-Tropical'
  return 'Tropical'
}

function designGuide(type) {
  if (type.includes('Humid Tropical'))  return 'Focus: water management, shade guilds, multi-layer canopy'
  if (type.includes('Semi-Arid'))       return 'Focus: water harvesting, drought-tolerant species, windbreaks'
  if (type.includes('Arid'))            return 'Focus: dryland strategies, swales, pioneer species first'
  return 'Focus: mixed seasonal planting, soil building'
}

export default function useClimate(location) {
  const [climate, setClimate] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!location) return
    const fetch_climate = async () => {
      setLoading(true)
      try {
        const url =
          `https://api.open-meteo.com/v1/forecast?` +
          `latitude=${location.lat}&longitude=${location.lng}` +
          `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum` +
          `&timezone=Asia%2FKolkata&past_days=90&forecast_days=14`

        const res = await fetch(url)
        const data = await res.json()

        const tmax  = data.daily.temperature_2m_max.filter(Boolean)
        const tmin  = data.daily.temperature_2m_min.filter(Boolean)
        const rain  = data.daily.precipitation_sum.filter(Boolean)

        const avgMax         = (tmax.reduce((a,b)=>a+b,0)/tmax.length).toFixed(1)
        const annualRainfall = Math.round(rain.reduce((a,b)=>a+b,0))
        const maxTemp        = Math.max(...tmax).toFixed(1)
        const minTemp        = Math.min(...tmin).toFixed(1)

        const monthlyRain = Array(12).fill(0)
        data.daily.precipitation_sum.forEach((r, i) => {
          if (r) {
            const m = new Date(data.daily.time[i]).getMonth()
            monthlyRain[m] += r
          }
        })

        const monthName = (i) => new Date(2024, i).toLocaleString('default', { month: 'long' })
        const monsoonMonths = monthlyRain.map((r,i)=>({r,i})).filter(x=>x.r>80).map(x=>monthName(x.i))
        const dryMonths     = monthlyRain.map((r,i)=>({r,i})).filter(x=>x.r<20).map(x=>monthName(x.i))

        const type = classifyClimate(location.lat, annualRainfall, parseFloat(avgMax))

        setClimate({
          type,
          design_guide:        designGuide(type),
          annual_rainfall_mm:  annualRainfall,
          max_temp_c:          parseFloat(maxTemp),
          min_temp_c:          parseFloat(minTemp),
          monsoon_months:      monsoonMonths,
          dry_months:          dryMonths,
          growing_season:      monsoonMonths.length > 0
            ? `${monsoonMonths[0]} – ${monsoonMonths[monsoonMonths.length-1]}`
            : 'Year-round with irrigation',
        })
      } catch (e) {
        console.error('Climate fetch failed:', e)
      }
      setLoading(false)
    }
    fetch_climate()
  }, [location])

  return { climate, loading }
}