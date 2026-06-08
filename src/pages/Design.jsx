import React, { useState, useEffect } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const Design = () => {
  const [map, setMap] = useState(null);
  const [farmLocation, setFarmLocation] = useState(null);
  const [selectedZone, setSelectedZone] = useState(null);

  // Hanamkonda, Telangana coordinates
  const defaultLocation = { lat: 17.6869, lng: 78.1618, name: 'Hanamkonda, Telangana' };

  // Permaculture zone definitions (radii in meters, approximate)
  const zones = [
    { zone: 0, radius: 50, color: '#FF6B6B', label: 'Zone 0: Home & Intensive', description: 'High-frequency visits, herbs, flowers' },
    { zone: 1, radius: 150, color: '#4ECDC4', label: 'Zone 1: Frequent Access', description: 'Kitchen gardens, perennials, small animals' },
    { zone: 2, radius: 300, color: '#45B7D1', label: 'Zone 2: Regular Maintenance', description: 'Fruit trees, berries, pasture' },
    { zone: 3, radius: 600, color: '#96CEB4', label: 'Zone 3: Occasional Visit', description: 'Larger animals, timber, fuel wood' },
    { zone: 4, radius: 1200, color: '#FFEAA7', label: 'Zone 4: Rare Visit', description: 'Hunting, fishing, wild harvest' },
    { zone: 5, radius: 2000, color: '#DFE6E9', label: 'Zone 5: Wilderness', description: 'Unmanaged nature, observation' },
  ];

  // Sector definitions (compass directions + functional areas)
  const sectors = [
    { name: 'North', angle: 0, color: 'rgba(255, 107, 107, 0.15)', description: 'Sun exposure, winter winds' },
    { name: 'Northeast', angle: 45, color: 'rgba(78, 205, 196, 0.15)', description: 'Morning sun, cooling' },
    { name: 'East', angle: 90, color: 'rgba(69, 183, 209, 0.15)', description: 'Sunrise, morning warmth' },
    { name: 'Southeast', angle: 135, color: 'rgba(150, 206, 180, 0.15)', description: 'Afternoon sun, air flow' },
    { name: 'South', angle: 180, color: 'rgba(255, 234, 167, 0.15)', description: 'Maximum sun, summer heat' },
    { name: 'Southwest', angle: 225, color: 'rgba(223, 230, 233, 0.15)', description: 'Afternoon heat, dry winds' },
    { name: 'West', angle: 270, color: 'rgba(255, 107, 107, 0.15)', description: 'Afternoon exposure, heat' },
    { name: 'Northwest', angle: 315, color: 'rgba(78, 205, 196, 0.15)', description: 'Afternoon sun, cool evening' },
  ];

  // Initialize map
  useEffect(() => {
    if (map) return;

    const leafletMap = L.map('map').setView([defaultLocation.lat, defaultLocation.lng], 15);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(leafletMap);

    // Add center marker
    const centerIcon = L.divIcon({
      className: 'center-marker',
      html: `
        <div class="w-4 h-4 bg-red-600 border-2 border-white rounded-full shadow-lg" 
             style="box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.2);">
        </div>
      `,
      iconSize: [16, 16],
      iconAnchor: [8, 8],
    });

    L.marker([defaultLocation.lat, defaultLocation.lng], { icon: centerIcon })
      .bindPopup(`<strong>${defaultLocation.name}</strong><br>Farm Center (Zone 0)`)
      .addTo(leafletMap);

    setFarmLocation(defaultLocation);
    setMap(leafletMap);

    return () => {
      leafletMap.remove();
    };
  }, []);

  // Draw zones and sectors
  useEffect(() => {
    if (!map || !farmLocation) return;

    // Clear existing zone/sector layers
    map.eachLayer((layer) => {
      if (layer instanceof L.Circle || layer instanceof L.Polygon) {
        map.removeLayer(layer);
      }
    });

    // Draw sector wedges first (background)
    sectors.forEach((sector) => {
      const startAngle = sector.angle - 22.5;
      const endAngle = sector.angle + 22.5;

      // Draw wedge for each zone
      zones.forEach((zone) => {
        const points = [];
        const step = 2;

        // Center point
        points.push([farmLocation.lat, farmLocation.lng]);

        // Outer arc
        for (let angle = startAngle; angle <= endAngle; angle += step) {
          const rad = (angle * Math.PI) / 180;
          const latDelta = (zone.radius / 111000) * Math.cos(rad);
          const lngDelta = (zone.radius / (111000 * Math.cos((farmLocation.lat * Math.PI) / 180))) * Math.sin(rad);
          points.push([farmLocation.lat + latDelta, farmLocation.lng + lngDelta]);
        }

        // Inner arc (if not zone 0)
        if (zone.zone > 0) {
          const innerRadius = zones[zone.zone - 1].radius;
          for (let angle = endAngle; angle >= startAngle; angle -= step) {
            const rad = (angle * Math.PI) / 180;
            const latDelta = (innerRadius / 111000) * Math.cos(rad);
            const lngDelta = (innerRadius / (111000 * Math.cos((farmLocation.lat * Math.PI) / 180))) * Math.sin(rad);
            points.push([farmLocation.lat + latDelta, farmLocation.lng + lngDelta]);
          }
        }

        const polygon = L.polygon(points, {
          color: 'none',
          fillColor: sector.color,
          fillOpacity: 0.2,
          weight: 0,
        }).addTo(map);

        // Add hover effect
        polygon.on('mouseover', () => {
          polygon.setStyle({ fillOpacity: 0.35 });
        });
        polygon.on('mouseout', () => {
          polygon.setStyle({ fillOpacity: 0.2 });
        });
      });
    });

    // Draw zone circles
    zones.forEach((zone) => {
      const circle = L.circle([farmLocation.lat, farmLocation.lng], {
        radius: zone.radius,
        color: zone.color,
        weight: 2,
        fillColor: zone.color,
        fillOpacity: 0.1,
      });

      circle.bindPopup(`
        <div class="bg-white p-3 rounded">
          <strong>${zone.label}</strong>
          <p class="text-sm text-gray-600 mt-1">${zone.description}</p>
          <p class="text-xs text-gray-400 mt-2">Radius: ${zone.radius}m</p>
        </div>
      `);

      circle.on('click', () => {
        setSelectedZone(zone.zone);
      });

      circle.addTo(map);
    });
  }, [map, farmLocation]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-green-800 mb-2">Farm Design</h1>
          <p className="text-gray-600">Permaculture Zones & Sectors for {farmLocation?.name || 'Your Farm'}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Map */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div
                id="map"
                className="w-full h-96 lg:h-[600px]"
                style={{ backgroundColor: '#e8f4f8' }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">Click zones to view details • Hover sectors for emphasis</p>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Zone Legend */}
            <div className="bg-white rounded-lg shadow-lg p-4">
              <h2 className="font-bold text-green-800 mb-3">Zones</h2>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {zones.map((zone) => (
                  <button
                    key={zone.zone}
                    onClick={() => setSelectedZone(zone.zone)}
                    className={`w-full text-left p-2 rounded text-sm transition-all ${
                      selectedZone === zone.zone ? 'bg-green-100 border-l-4' : 'hover:bg-gray-50'
                    }`}
                    style={selectedZone === zone.zone ? { borderLeftColor: zone.color } : {}}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: zone.color }}
                      />
                      <span className="font-semibold">Zone {zone.zone}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{zone.description}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Sector Legend */}
            <div className="bg-white rounded-lg shadow-lg p-4">
              <h2 className="font-bold text-green-800 mb-3">Sectors</h2>
              <div className="space-y-1 text-xs">
                {sectors.map((sector) => (
                  <div key={sector.name} className="flex justify-between">
                    <span className="font-medium text-gray-700">{sector.name}</span>
                    <span className="text-gray-500">{sector.angle}°</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-3 italic">
                Sectors represent climate, wind, sun, and water flow patterns.
              </p>
            </div>

            {/* Selected Zone Details */}
            {selectedZone !== null && (
              <div className="bg-green-50 border-2 border-green-300 rounded-lg p-4">
                <h3 className="font-bold text-green-800 mb-2">
                  Zone {selectedZone} Details
                </h3>
                <p className="text-sm text-gray-700">
                  {zones[selectedZone].description}
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  Radius: {zones[selectedZone].radius}m
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h2 className="font-bold text-green-800 mb-3">About Permaculture Design</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
            <div>
              <p className="font-semibold text-green-700 mb-1">Zones</p>
              <p>
                Concentric circles representing frequency of human interaction. Zone 0 (home) receives daily visits, while Zone 5 is wild wilderness.
              </p>
            </div>
            <div>
              <p className="font-semibold text-green-700 mb-1">Sectors</p>
              <p>
                Pie-shaped divisions representing external forces like sun, wind, water, and fire. Planning around sectors optimizes energy flows.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Design;
