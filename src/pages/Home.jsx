import { Link } from 'react-router-dom'
import useUserLocation from '../hooks/useUserLocation'
import useClimate from '../hooks/useClimate'

export default function Home() {
  const { location, loading: locLoading, error: locError, getLocation } = useUserLocation()
  const { climate, loading: climLoading } = useClimate(location)

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">

      {/* Hero */}
      <div className="text-center mb-10">
        <div className="text-6xl mb-4">🌿</div>
        <h1 className="text-4xl font-bold text-green-900 mb-2">Vrindavanam</h1>
        <p className="text-xl text-green-700 mb-2">वृन्दावनम्</p>
        <p className="text-stone-600 max-w-xl mx-auto leading-relaxed">
          Design your permaculture farm using your land, your soil,
          and plants that belong to your place.
        </p>
        <p className="text-xs text-stone-400 mt-2 italic">
          Rooted in Indian farming wisdom · Powered by permaculture design science
        </p>
      </div>

      {/* Location */}
      <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6 mb-6">
        <h2 className="text-xl font-semibold text-green-900 mb-1">Step 1 — Detect your location</h2>
        <p className="text-stone-500 text-sm mb-4">
          We use your GPS to find your climate zone and native plants.
          Your location never leaves your device.
        </p>

        {!location && !locLoading && (
          <button
            onClick={getLocation}
            className="bg-green-700 hover:bg-green-800 text-white font-medium px-6 py-3 rounded-xl transition-all flex items-center gap-2"
          >
            <span>📍</span>
            <span>Detect my location</span>
          </button>
        )}

        {locLoading && (
          <div className="flex items-center gap-3 text-green-700">
            <div className="animate-spin text-xl">🌀</div>
            <span>Finding your location...</span>
          </div>
        )}

        {locError && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
            <strong>Could not detect location:</strong> {locError}
          </div>
        )}

        {location && (
          <div className="mt-4 bg-green-50 border border-green-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <span className="text-2xl">📍</span>
              <div className="flex-1">
                <div className="font-semibold text-green-900 mb-1">Location detected</div>
                <div className="text-stone-600 text-sm mb-3">
                  {location.village && <span className="font-medium">{location.village}, </span>}
                  {location.district && <span>{location.district}, </span>}
                  {location.state}
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { label: 'Latitude',  value: `${location.lat.toFixed(4)}° N` },
                    { label: 'Longitude', value: `${location.lng.toFixed(4)}° E` },
                    { label: 'Accuracy',  value: `±${location.accuracy_m} m`      },
                    { label: 'Country',   value: location.country                 },
                  ].map(item => (
                    <div key={item.label} className="bg-white rounded-lg px-3 py-2 border border-green-100">
                      <span className="text-stone-400 block">{item.label}</span>
                      <span className="font-semibold text-green-800">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Climate */}
      {location && (
        <div className="bg-white rounded-2xl shadow-sm border border-stone-200 p-6 mb-6">
          <h2 className="text-xl font-semibold text-green-900 mb-1">Step 2 — Your climate profile</h2>
          {climLoading ? (
            <div className="flex items-center gap-3 text-green-700 mt-3">
              <div className="animate-spin text-xl">🌀</div>
              <span>Reading climate data from satellites...</span>
            </div>
          ) : climate ? (
            <div className="mt-3">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-2xl">🌤️</span>
                <div>
                  <div className="font-semibold text-green-900">{climate.type}</div>
                  <div className="text-xs text-green-700 italic">{climate.design_guide}</div>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                {[
                  { label: 'Annual Rainfall', value: `${climate.annual_rainfall_mm} mm`, icon: '🌧️' },
                  { label: 'Hottest',         value: `${climate.max_temp_c}°C`,          icon: '🌡️' },
                  { label: 'Coolest',         value: `${climate.min_temp_c}°C`,          icon: '❄️'  },
                  { label: 'Growing Season',  value: climate.growing_season,             icon: '🌱'  },
                ].map(item => (
                  <div key={item.label} className="bg-stone-50 border border-stone-200 rounded-xl p-3">
                    <div className="text-lg mb-1">{item.icon}</div>
                    <div className="text-xs text-stone-400 mb-0.5">{item.label}</div>
                    <div className="text-sm font-semibold text-stone-700">{item.value}</div>
                  </div>
                ))}
              </div>
              {climate.monsoon_months?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-2">
                  <span className="text-xs text-stone-500 self-center">Monsoon:</span>
                  {climate.monsoon_months.map(m => (
                    <span key={m} className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{m}</span>
                  ))}
                </div>
              )}
              {climate.dry_months?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  <span className="text-xs text-stone-500 self-center">Dry months:</span>
                  {climate.dry_months.map(m => (
                    <span key={m} className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full">{m}</span>
                  ))}
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}

      {/* CTA */}
      {location && !climLoading && (
        <div className="bg-green-900 rounded-2xl p-6 text-center text-white mb-10">
          <div className="text-4xl mb-3">🗺️</div>
          <h3 className="text-xl font-bold mb-2">Ready to design your farm</h3>
          <p className="text-green-200 text-sm mb-4">Draw your land, place zones, and choose your plants.</p>
          <Link
            to="/design"
            className="inline-block bg-white text-green-900 font-bold px-8 py-3 rounded-xl hover:bg-green-50 transition-all"
          >
            Start designing →
          </Link>
        </div>
      )}

      {/* 3 principle cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: '🔵', title: 'Zone Planning',    desc: 'Place each element by how often you visit it — from home outward to the wild zone' },
          { icon: '☀️', title: 'Sector Analysis',  desc: 'Map sun, wind, water and fire directions before placing anything' },
          { icon: '🌱', title: 'Native Guilds',    desc: 'Traditional plant combinations that support each other in your soil and climate' },
        ].map(card => (
          <div key={card.title} className="bg-white border border-stone-200 rounded-xl p-5">
            <div className="text-3xl mb-2">{card.icon}</div>
            <div className="font-semibold text-green-900 mb-1">{card.title}</div>
            <div className="text-stone-500 text-sm leading-relaxed">{card.desc}</div>
          </div>
        ))}
      </div>

    </div>
  )
}