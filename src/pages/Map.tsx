import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import '../styles/mapStyles.css';
import { createAngkotRoutes, getRouteInfo } from '../utils/roadUtils';
import RoadNetworkInfo from '../components/RoadNetworkInfo';

// Fix for default markers in React Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icons for different types
const currentUserIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Car icon for drivers using a custom SVG
const driverIcon = new L.DivIcon({
  html: `<div style="
    background-color: #10b981;
    border-radius: 50%;
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 3px solid white;
    box-shadow: 0 2px 6px rgba(0,0,0,0.3);
    font-size: 20px;
  ">🚗</div>`,
  className: 'custom-car-icon',
  iconSize: [40, 40],
  iconAnchor: [20, 20],
  popupAnchor: [0, -20]
});

interface Position {
  id: string;
  name: string;
  lat: number;
  lng: number;
  type: 'driver' | 'currentUser';
  info?: string;
  route?: number[][];
  tarif?: number;
  capacity?: number;
  rating?: number;
  estimatedTime?: number;
  distance?: number;
}

// Real routes in Sleman using actual road network data
const slemanRoutes = createAngkotRoutes();
const routeInfo = getRouteInfo();

// MCDM Algorithm - Simple Additive Weighting (SAW)
const calculateMCDMScore = (driver: Position, userLat: number, userLng: number) => {
  if (!driver.tarif || !driver.capacity || !driver.rating || !driver.estimatedTime) {
    return 0;
  }

  // Calculate distance
  const distance = Math.sqrt(
    Math.pow(driver.lat - userLat, 2) + Math.pow(driver.lng - userLng, 2)
  ) * 111000; // Convert to meters

  // Normalize criteria (0-1 scale)
  const normalizedDistance = Math.max(0, 1 - (distance / 5000)); // Closer is better
  const normalizedTarif = Math.max(0, 1 - ((driver.tarif - 3000) / 2000)); // Lower tariff is better
  const normalizedCapacity = driver.capacity / 12; // Higher capacity is better
  const normalizedRating = driver.rating / 5; // Higher rating is better
  const normalizedTime = Math.max(0, 1 - ((driver.estimatedTime - 5) / 15)); // Shorter time is better

  // Weights for each criteria
  const weights = {
    distance: 0.3,
    tarif: 0.2,
    capacity: 0.15,
    rating: 0.2,
    time: 0.15
  };

  // Calculate weighted score
  const score = 
    (normalizedDistance * weights.distance) +
    (normalizedTarif * weights.tarif) +
    (normalizedCapacity * weights.capacity) +
    (normalizedRating * weights.rating) +
    (normalizedTime * weights.time);

  return score;
};

const Map: React.FC = () => {
  const [positions, setPositions] = useState<Position[]>([
    {
      id: '1',
      name: 'Driver - Pak Slamet',
      lat: slemanRoutes.kaliurangJogja[0][0],
      lng: slemanRoutes.kaliurangJogja[0][1],
      type: 'driver',
      info: `Angkot 02 - Rute: ${routeInfo[0]?.name || 'Kaliurang - Yogya'}`,
      route: slemanRoutes.kaliurangJogja,
      tarif: 4000,
      capacity: 12,
      rating: 4.5,
      estimatedTime: 8,
      distance: 0
    },
    {
      id: '2',
      name: 'Driver - Mas Agus',
      lat: slemanRoutes.selokanMataram[0][0],
      lng: slemanRoutes.selokanMataram[0][1],
      type: 'driver',
      info: `Angkot 04 - Rute: ${routeInfo[1]?.name || 'Selokan Mataram'}`,
      route: slemanRoutes.selokanMataram,
      tarif: 3500,
      capacity: 10,
      rating: 4.2,
      estimatedTime: 12,
      distance: 0
    },
    {
      id: '3',
      name: 'Driver - Pak Bambang',
      lat: slemanRoutes.pakemDepok[0][0],
      lng: slemanRoutes.pakemDepok[0][1],
      type: 'driver',
      info: `Angkot 06 - Rute: ${routeInfo[2]?.name || 'Pakem - Depok'}`,
      route: slemanRoutes.pakemDepok,
      tarif: 3000,
      capacity: 8,
      rating: 4.0,
      estimatedTime: 10,
      distance: 0
    },
    {
      id: '4',
      name: 'Driver - Mas Eko',
      lat: slemanRoutes.depokMlati[0][0],
      lng: slemanRoutes.depokMlati[0][1],
      type: 'driver',
      info: `Angkot 03 - Rute: ${routeInfo[3]?.name || 'Depok - Mlati'}`,
      route: slemanRoutes.depokMlati,
      tarif: 3500,
      capacity: 9,
      rating: 4.7,
      estimatedTime: 6,
      distance: 0
    },
    {
      id: '5',
      name: 'Driver - Pak Hadi',
      lat: slemanRoutes.mlatiGamping[0][0],
      lng: slemanRoutes.mlatiGamping[0][1],
      type: 'driver',
      info: `Angkot 08 - Rute: ${routeInfo[4]?.name || 'Mlati - Gamping'}`,
      route: slemanRoutes.mlatiGamping,
      tarif: 4500,
      capacity: 11,
      rating: 3.8,
      estimatedTime: 15,
      distance: 0
    }
  ]);

  const [userLocation, setUserLocation] = useState<Position | null>(null);
  const [locationError, setLocationError] = useState<string>('');
  const [isLoadingLocation, setIsLoadingLocation] = useState<boolean>(false);
  const [center, setCenter] = useState<[number, number]>([-7.7, 110.4]); // Center of Sleman
  const [recommendations, setRecommendations] = useState<Position[]>([]);
  const [currentRouteIndex, setCurrentRouteIndex] = useState<{[key: string]: number}>({});

  // Get user's current location
  const getCurrentLocation = () => {

    setIsLoadingLocation(true);
    setLocationError('');

    if (!navigator.geolocation) {
      setLocationError('Geolocation tidak didukung oleh browser ini');
      setIsLoadingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const newUserLocation: Position = {
          id: 'currentUser',
          name: 'Lokasi Anda',
          lat: latitude,
          lng: longitude,
          type: 'currentUser',
          info: 'Posisi Anda saat ini'
        };
        
        setUserLocation(newUserLocation);
        setCenter([latitude, longitude]);
        setIsLoadingLocation(false);
        
        // Calculate MCDM recommendations when user location is found
        calculateRecommendations(latitude, longitude);
      },
      (error) => {
        let errorMessage = '';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Akses lokasi ditolak oleh pengguna';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Informasi lokasi tidak tersedia';
            break;
          case error.TIMEOUT:
            errorMessage = 'Permintaan lokasi timeout';
            break;
          default:
            errorMessage = 'Terjadi kesalahan yang tidak diketahui';
            break;
        }
        setLocationError(errorMessage);
        setIsLoadingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0
      }
    );
  };

  // Calculate MCDM recommendations
  const calculateRecommendations = (userLat: number, userLng: number) => {
    const scoredDrivers = positions.map(driver => ({
      ...driver,
      mcdmScore: calculateMCDMScore(driver, userLat, userLng)
    })).sort((a, b) => b.mcdmScore - a.mcdmScore);
    
    setRecommendations(scoredDrivers.slice(0, 3)); // Top 3 recommendations
  };

  // Auto-get location on component mount
  useEffect(() => {
    getCurrentLocation();
  }, []);

  // Simulate real-time position updates for drivers following routes
  useEffect(() => {
    const interval = setInterval(() => {
      setPositions(prevPositions => 
        prevPositions.map(pos => {
          if (pos.type === 'driver' && pos.route) {
            const currentIndex = currentRouteIndex[pos.id] || 0;
            const nextIndex = (currentIndex + 1) % pos.route.length;
            
            setCurrentRouteIndex(prev => ({
              ...prev,
              [pos.id]: nextIndex
            }));
            
            const [newLat, newLng] = pos.route[nextIndex];
            return {
              ...pos,
              lat: newLat,
              lng: newLng
            };
          }
          return pos;
        })
      );
      
      // Recalculate recommendations if user location exists
      if (userLocation) {
        calculateRecommendations(userLocation.lat, userLocation.lng);
      }
    }, 3000); // Move every 3 seconds for smoother movement along roads

    return () => clearInterval(interval);
  }, [currentRouteIndex, userLocation]);

  // Combine all positions
  const allPositions = userLocation ? [...positions, userLocation] : positions;

  return (
    <div className="p-4 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Peta Angkot Sleman Real-time</h1>
          <p className="text-gray-600">Pantau posisi driver angkot di wilayah Sleman secara real-time menggunakan data jalan aktual</p>
        </div>

        {/* Road Network Information */}
        <RoadNetworkInfo />

        {/* Location Controls */}
        <div className="mb-4 flex flex-wrap gap-3 items-center">
          <button
            onClick={getCurrentLocation}
            disabled={isLoadingLocation}
            className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center gap-2 ${
              isLoadingLocation
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-500 hover:bg-blue-600 text-white shadow-md hover:shadow-lg'
            }`}
          >
            {isLoadingLocation ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                Mencari lokasi...
              </>
            ) : (
              <>
                📍 Dapatkan Lokasi Saya
              </>
            )}
          </button>

          {locationError && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded-lg">
              ⚠️ {locationError}
            </div>
          )}

          {userLocation && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded-lg">
              ✅ Lokasi berhasil ditemukan!
            </div>
          )}
        </div>

        {/* MCDM Recommendations */}
        {recommendations.length > 0 && (
          <div className="mb-6 bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              🎯 Rekomendasi Angkot Terbaik (MCDM Algorithm)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {recommendations.map((driver, index) => (
                <div key={driver.id} className={`p-4 rounded-lg border-2 ${
                  index === 0 ? 'border-gold bg-yellow-50' :
                  index === 1 ? 'border-silver bg-gray-50' :
                  'border-bronze bg-orange-50'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">
                      {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                    </span>
                    <h4 className="font-bold text-sm">{driver.name}</h4>
                  </div>
                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span>Tarif:</span>
                      <span className="font-medium">Rp {driver.tarif?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Kapasitas:</span>
                      <span className="font-medium">{driver.capacity} orang</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Rating:</span>
                      <span className="font-medium">⭐ {driver.rating}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Est. Waktu:</span>
                      <span className="font-medium">{driver.estimatedTime} menit</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Score MCDM:</span>
                      <span className="font-bold text-blue-600">
                        {((driver as any).mcdmScore * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 text-xs text-gray-600">
              <p><strong>Kriteria MCDM:</strong> Jarak (30%), Tarif (20%), Rating (20%), Waktu (15%), Kapasitas (15%)</p>
            </div>
          </div>
        )}

        {/* Route Control Panel */}
        <div className="mb-6 bg-white rounded-xl shadow-md p-6 border border-gray-200">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            🛣️ Kontrol Tampilan Rute
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {positions.map((driver, index) => {
              const colors = ['#ef4444', '#10b981', '#3b82f6', '#f59e0b', '#8b5cf6'];
              const routeNames = ['Kaliurang - Yogya', 'Selokan Mataram', 'Pakem - Depok', 'Depok - Mlati', 'Mlati - Gamping'];
              
              return (
                <div key={driver.id} className="route-card border rounded-lg p-3 border-gray-200 hover:border-gray-300">
                  <div className="flex items-center gap-2 mb-2">
                    <div 
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: colors[index] }}
                    ></div>
                    <span className="font-semibold text-sm">{driver.name}</span>
                  </div>
                  <div className="text-xs text-gray-600 space-y-1">
                    <div className="flex justify-between">
                      <span>Rute:</span>
                      <span className="font-medium">{routeNames[index]}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Titik Rute:</span>
                      <span className="font-medium">{driver.route?.length || 0} titik</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <span className="text-green-600 font-medium">● Aktif</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 p-3 bg-gray-50 rounded-lg text-xs text-gray-600">
            <strong>Info:</strong> Setiap rute ditampilkan dengan warna berbeda. Klik pada polyline di peta untuk melihat informasi detail rute.
          </div>
        </div>

        {/* Statistics */}
        <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
            <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white text-sm">🚗</div>
            <div>
              <p className="text-sm text-green-600 font-medium">Driver Angkot</p>
              <p className="text-xl font-bold text-green-800">
                {allPositions.filter(p => p.type === 'driver').length}
              </p>
            </div>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
            <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white text-sm">📍</div>
            <div>
              <p className="text-sm text-red-600 font-medium">Lokasi Anda</p>
              <p className="text-xs font-bold text-red-800">
                {userLocation
                  ? `Lat: ${userLocation.lat.toFixed(6)}, Lng: ${userLocation.lng.toFixed(6)}`
                  : 'Belum ditemukan'}
              </p>
            </div>
          </div>
        </div>

        {/* Map Container */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-200 map-container">
          <div className="h-96 md:h-[500px] lg:h-[600px] w-full">
            <MapContainer
              center={center}
              zoom={13}
              style={{ height: '100%', width: '100%' }}
              className="z-0"
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              
              {/* Draw routes for each driver with enhanced styling */}
              {positions.map((position, index) => {
                const colors = ['#ef4444', '#10b981', '#3b82f6', '#f59e0b', '#8b5cf6'];
                const routeNames = ['Kaliurang - Yogya', 'Selokan Mataram', 'Pakem - Depok', 'Depok - Mlati', 'Mlati - Gamping'];
                
                return position.route && (
                  <Polyline
                    key={`route-${position.id}`}
                    positions={position.route as [number, number][]}
                    color={colors[index]}
                    weight={4}
                    opacity={0.8}
                    dashArray="8, 12"
                    className="route-polyline"
                  >
                    <Popup>
                      <div className="min-w-[200px] p-2">
                        <h4 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
                          <div 
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: colors[index] }}
                          ></div>
                          {routeNames[index]}
                        </h4>
                        <div className="space-y-1 text-xs text-gray-600">
                          <div className="flex justify-between">
                            <span>Driver:</span>
                            <span className="font-medium">{position.name}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Jumlah Titik:</span>
                            <span className="font-medium">{position.route.length} titik</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Tarif:</span>
                            <span className="font-medium">Rp {position.tarif?.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Kapasitas:</span>
                            <span className="font-medium">{position.capacity} orang</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Rating:</span>
                            <span className="font-medium">⭐ {position.rating}/5</span>
                          </div>
                        </div>
                        <div className="mt-2 text-xs text-gray-500">
                          Klik pada driver 🚗 untuk info lebih detail
                        </div>
                      </div>
                    </Popup>
                  </Polyline>
                );
              })}

              {/* Add route markers for start and end points */}
              {positions.map((position, index) => {
                const colors = ['#ef4444', '#10b981', '#3b82f6', '#f59e0b', '#8b5cf6'];
                const routeNames = ['Kaliurang - Yogya', 'Selokan Mataram', 'Pakem - Depok', 'Depok - Mlati', 'Mlati - Gamping'];
                
                return position.route && position.route.length > 1 && (
                  <React.Fragment key={`route-markers-${position.id}`}>
                    {/* Start point marker */}
                    <Marker
                      position={position.route[0] as [number, number]}
                      icon={new L.DivIcon({
                        html: `<div style="
                          background-color: ${colors[index]};
                          border-radius: 50%;
                          width: 20px;
                          height: 20px;
                          display: flex;
                          align-items: center;
                          justify-content: center;
                          border: 2px solid white;
                          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                          font-size: 10px;
                          color: white;
                          font-weight: bold;
                        ">S</div>`,
                        className: 'route-start-marker',
                        iconSize: [20, 20],
                        iconAnchor: [10, 10]
                      })}
                    >
                      <Popup>
                        <div className="text-xs">
                          <strong>Start: {routeNames[index]}</strong><br/>
                          Driver: {position.name}<br/>
                          Koordinat: {position.route[0][0].toFixed(6)}, {position.route[0][1].toFixed(6)}
                        </div>
                      </Popup>
                    </Marker>
                    
                    {/* End point marker */}
                    <Marker
                      position={position.route[position.route.length - 1] as [number, number]}
                      icon={new L.DivIcon({
                        html: `<div style="
                          background-color: ${colors[index]};
                          border-radius: 50%;
                          width: 20px;
                          height: 20px;
                          display: flex;
                          align-items: center;
                          justify-content: center;
                          border: 2px solid white;
                          box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                          font-size: 10px;
                          color: white;
                          font-weight: bold;
                        ">E</div>`,
                        className: 'route-end-marker',
                        iconSize: [20, 20],
                        iconAnchor: [10, 10]
                      })}
                    >
                      <Popup>
                        <div className="text-xs">
                          <strong>End: {routeNames[index]}</strong><br/>
                          Driver: {position.name}<br/>
                          Koordinat: {position.route[position.route.length - 1][0].toFixed(6)}, {position.route[position.route.length - 1][1].toFixed(6)}
                        </div>
                      </Popup>
                    </Marker>
                  </React.Fragment>
                );
              })}
              
              {allPositions.map((position) => (
                <Marker
                  key={position.id}
                  position={[position.lat, position.lng]}
                  icon={position.type === 'currentUser' ? currentUserIcon : driverIcon}
                >
                  <Popup className="custom-popup">
                    <div className="min-w-[250px] p-2">
                      <h3 className="text-lg font-bold text-gray-800 mb-2">
                        {position.name}
                      </h3>
                      <div className="mb-2">
                        <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full ${
                          position.type === 'currentUser' 
                            ? 'bg-red-100 text-red-800'
                            : 'bg-green-100 text-green-800'
                        }`}>
                          {position.type === 'currentUser' ? 'Lokasi Anda' : 'Driver Angkot'}
                        </span>
                      </div>
                      
                      {position.info && (
                        <p className="text-sm text-gray-600 mb-3">
                          {position.info}
                        </p>
                      )}
                      
                      {/* Driver specific information */}
                      {position.type === 'driver' && (
                        <div className="bg-gray-50 p-2 rounded mb-3 space-y-1 text-sm">
                          <div className="flex justify-between">
                            <span>💰 Tarif:</span>
                            <span className="font-medium">Rp {position.tarif?.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>👥 Kapasitas:</span>
                            <span className="font-medium">{position.capacity} orang</span>
                          </div>
                          <div className="flex justify-between">
                            <span>⭐ Rating:</span>
                            <span className="font-medium">{position.rating}/5</span>
                          </div>
                          <div className="flex justify-between">
                            <span>⏱️ Est. Waktu:</span>
                            <span className="font-medium">{position.estimatedTime} menit</span>
                          </div>
                          {userLocation && (
                            <div className="flex justify-between border-t pt-1 mt-1">
                              <span>🎯 MCDM Score:</span>
                              <span className="font-bold text-blue-600">
                                {(calculateMCDMScore(position, userLocation.lat, userLocation.lng) * 100).toFixed(1)}%
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                      
                      <div className="text-xs text-gray-400 border-t pt-2">
                        <div>Lat: {position.lat.toFixed(6)}</div>
                        <div>Lng: {position.lng.toFixed(6)}</div>
                      </div>
                    </div>
                  </Popup>
                  
                  {/* Coverage area for drivers */}
                  {position.type === 'driver' && (
                    <Circle
                      center={[position.lat, position.lng]}
                      radius={300}
                      fillColor="#10b981"
                      fillOpacity={0.1}
                      color="#10b981"
                      weight={2}
                      opacity={0.4}
                    />
                  )}

                  {/* Accuracy circle for current user */}
                  {position.type === 'currentUser' && (
                    <Circle
                      center={[position.lat, position.lng]}
                      radius={100}
                      fillColor="#ef4444"
                      fillOpacity={0.1}
                      color="#ef4444"
                      weight={2}
                      opacity={0.6}
                    />
                  )}
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>

        {/* Legend/Information */}
        <div className="mt-6 bg-white rounded-xl shadow-md p-6 border border-gray-200">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            ℹ️ Informasi Peta & Sistem Rekomendasi
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-700">Legenda Peta:</h4>
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs">📍</div>
                <span className="text-sm text-gray-700">Lokasi Anda saat ini</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white text-xs">🚗</div>
                <span className="text-sm text-gray-700">Driver angkot aktif</span>
              </div>
              <div className="space-y-2">
                <span className="text-sm text-gray-700 font-medium">Rute Angkot:</span>
                <div className="grid grid-cols-1 gap-1 ml-4">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-1 bg-red-500" style={{borderStyle: 'dashed'}}></div>
                    <span className="text-xs text-gray-600">Kaliurang - Yogya</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-1 bg-green-500" style={{borderStyle: 'dashed'}}></div>
                    <span className="text-xs text-gray-600">Selokan Mataram</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-1 bg-blue-500" style={{borderStyle: 'dashed'}}></div>
                    <span className="text-xs text-gray-600">Pakem - Depok</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-1 bg-amber-500" style={{borderStyle: 'dashed'}}></div>
                    <span className="text-xs text-gray-600">Depok - Mlati</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-1 bg-purple-500" style={{borderStyle: 'dashed'}}></div>
                    <span className="text-xs text-gray-600">Mlati - Gamping</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 border-2 border-green-500 rounded-full"></div>
                <span className="text-sm text-gray-700">Area jangkauan driver (300m)</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-white text-xs">S</div>
                <span className="text-sm text-gray-700">Start point rute</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-white text-xs">E</div>
                <span className="text-sm text-gray-700">End point rute</span>
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-700">Algoritma MCDM (Multi-Criteria Decision Making):</h4>
              <div className="text-sm text-gray-600 space-y-2">
                <div><strong>Kriteria & Bobot:</strong></div>
                <ul className="text-xs space-y-1 ml-4">
                  <li>• Jarak dari lokasi Anda (30%)</li>
                  <li>• Tarif perjalanan (20%)</li>
                  <li>• Rating driver (20%)</li>
                  <li>• Estimasi waktu tempuh (15%)</li>
                  <li>• Kapasitas angkot (15%)</li>
                </ul>
                <div className="mt-2 p-2 bg-blue-50 rounded text-xs">
                  <strong>Metode:</strong> Simple Additive Weighting (SAW)<br/>
                  Memberikan rekomendasi 3 angkot terbaik berdasarkan lokasi Anda.
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 text-xs text-gray-600 border-t pt-3">
            ⏱️ Posisi driver diperbarui setiap 3 detik mengikuti rute jalan sebenarnya di Sleman<br/>
            🛣️ Rute mengikuti jalanan: Jl. Kaliurang, Selokan Mataram, Jl. Pakem-Depok, dll. (Data dari Shapefile JALAN_LN_25K.shp)
          </div>
        </div>
      </div>
    </div>
  );
};

export default Map;
