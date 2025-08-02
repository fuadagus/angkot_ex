import React, { useState } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  getAllRoadCoordinates, 
  getRoadsByType, 
  getAvailableRoadTypes, 
  getRouteStatistics,
  createAngkotRoutesFromGeoJSON 
} from '../utils/geoJsonUtils';

// Fix for default markers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const GeoJSONMap: React.FC = () => {
  const [showAllRoads, setShowAllRoads] = useState(true);
  const [selectedRoadType, setSelectedRoadType] = useState<string>('all');
  const [showAngkotRoutes, setShowAngkotRoutes] = useState(false);

  // Get data
  const allRoads = getAllRoadCoordinates();
  const roadTypes = getAvailableRoadTypes();
  const statistics = getRouteStatistics();
  const angkotRoutes = createAngkotRoutesFromGeoJSON();

  // Default center (Sleman area)
  const defaultCenter: [number, number] = [-7.7, 110.42];

  // Road type colors
  const getRoadColor = (roadType: string) => {
    switch (roadType) {
      case 'Jalan Lokal': return '#3b82f6';
      case 'Jalan Lain': return '#ef4444';
      case 'Jalan Setapak': return '#10b981';
      default: return '#6b7280';
    }
  };

  // Angkot route colors
  const angkotColors = ['#ef4444', '#10b981', '#3b82f6', '#f59e0b', '#8b5cf6'];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">
            Visualisasi Data Jalan Sleman (GeoJSON)
          </h1>
          <p className="text-gray-600 mt-1">
            Data jalan dari file JALAN_LN_25K.shp yang telah dikonversi ke GeoJSON
          </p>
        </div>
      </div>

      {/* Statistics Panel */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900">Total Features</h3>
            <p className="text-3xl font-bold text-blue-600">{statistics.totalFeatures}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900">Total Panjang</h3>
            <p className="text-3xl font-bold text-green-600">
              {(statistics.totalLength * 111320).toFixed(0)}m
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900">Tipe Jalan</h3>
            <p className="text-3xl font-bold text-purple-600">{statistics.roadTypes.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900">Total Ruas</h3>
            <p className="text-3xl font-bold text-orange-600">{allRoads.length}</p>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Kontrol Tampilan</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={showAllRoads}
                  onChange={(e) => setShowAllRoads(e.target.checked)}
                  className="rounded"
                />
                <span>Tampilkan Semua Jalan</span>
              </label>
            </div>

            <div>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={showAngkotRoutes}
                  onChange={(e) => setShowAngkotRoutes(e.target.checked)}
                  className="rounded"
                />
                <span>Tampilkan Rute Angkot</span>
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Filter Tipe Jalan
              </label>
              <select
                value={selectedRoadType}
                onChange={(e) => setSelectedRoadType(e.target.value)}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="all">Semua Tipe</option>
                {roadTypes.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Road Type Legend */}
          <div className="mt-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Legenda Tipe Jalan:</h4>
            <div className="flex flex-wrap gap-4">
              {roadTypes.map((type) => (
                <div key={type} className="flex items-center space-x-2">
                  <div 
                    className="w-4 h-1 rounded"
                    style={{ backgroundColor: getRoadColor(type) }}
                  ></div>
                  <span className="text-sm text-gray-600">{type}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Map Container */}
        <div className="bg-white rounded-lg shadow overflow-hidden" style={{ height: '600px' }}>
          <MapContainer
            center={defaultCenter}
            zoom={12}
            style={{ height: '100%', width: '100%' }}
            className="z-0"
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />

            {/* Display all roads or filtered roads */}
            {showAllRoads && (
              <>
                {selectedRoadType === 'all' 
                  ? allRoads.map((roadCoords, index) => (
                      <Polyline
                        key={`road-${index}`}
                        positions={roadCoords as [number, number][]}
                        color="#6b7280"
                        weight={2}
                        opacity={0.7}
                      >
                        <Popup>
                          <div className="text-sm">
                            <strong>Jalan #{index + 1}</strong><br/>
                            Koordinat: {roadCoords.length} titik<br/>
                            Tipe: Mixed Roads
                          </div>
                        </Popup>
                      </Polyline>
                    ))
                  : getRoadsByType(selectedRoadType).map((roadCoords, index) => (
                      <Polyline
                        key={`filtered-road-${index}`}
                        positions={roadCoords as [number, number][]}
                        color={getRoadColor(selectedRoadType)}
                        weight={3}
                        opacity={0.8}
                      >
                        <Popup>
                          <div className="text-sm">
                            <strong>{selectedRoadType} #{index + 1}</strong><br/>
                            Koordinat: {roadCoords.length} titik<br/>
                            Tipe: {selectedRoadType}
                          </div>
                        </Popup>
                      </Polyline>
                    ))
                }
              </>
            )}

            {/* Display angkot routes */}
            {showAngkotRoutes && (
              <>
                {Object.entries(angkotRoutes).map(([routeName, routeCoords], index) => (
                  routeCoords.length > 0 && (
                    <React.Fragment key={`angkot-${routeName}`}>
                      <Polyline
                        positions={routeCoords as [number, number][]}
                        color={angkotColors[index]}
                        weight={4}
                        opacity={0.9}
                        dashArray="10, 5"
                      >
                        <Popup>
                          <div className="text-sm">
                            <strong>Rute Angkot {index + 1}</strong><br/>
                            Route: {routeName}<br/>
                            Titik: {routeCoords.length} koordinat<br/>
                            Warna: {angkotColors[index]}
                          </div>
                        </Popup>
                      </Polyline>
                      
                      {/* Start and end markers for angkot routes */}
                      {routeCoords.length > 1 && (
                        <>
                          <Marker position={routeCoords[0] as [number, number]}>
                            <Popup>
                              <div className="text-sm">
                                <strong>Start: Rute {index + 1}</strong><br/>
                                {routeName}
                              </div>
                            </Popup>
                          </Marker>
                          <Marker position={routeCoords[routeCoords.length - 1] as [number, number]}>
                            <Popup>
                              <div className="text-sm">
                                <strong>End: Rute {index + 1}</strong><br/>
                                {routeName}
                              </div>
                            </Popup>
                          </Marker>
                        </>
                      )}
                    </React.Fragment>
                  )
                ))}
              </>
            )}
          </MapContainer>
        </div>

        {/* Additional Info */}
        <div className="mt-6 bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Informasi Dataset</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-700 mb-2">Source:</h4>
              <p className="text-gray-600">JALAN_LN_25K.shp (Shapefile Sleman)</p>
            </div>
            <div>
              <h4 className="font-medium text-gray-700 mb-2">Coordinate System:</h4>
              <p className="text-gray-600">urn:ogc:def:crs:OGC:1.3:CRS84 (WGS84)</p>
            </div>
            <div>
              <h4 className="font-medium text-gray-700 mb-2">Tipe Jalan Tersedia:</h4>
              <ul className="text-gray-600">
                {roadTypes.map((type) => (
                  <li key={type}>• {type}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-700 mb-2">Fitur:</h4>
              <ul className="text-gray-600">
                <li>• Visualisasi semua ruas jalan</li>
                <li>• Filter berdasarkan tipe jalan</li>
                <li>• Simulasi rute angkot</li>
                <li>• Interactive popups</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GeoJSONMap;
