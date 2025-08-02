import React from 'react';
import { getRouteInfo } from '../utils/roadUtils';

const RoadNetworkInfo: React.FC = () => {
  const routeInfo = getRouteInfo();

  return (
    <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200 mb-6">
      <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
        🗺️ Jaringan Jalan Sleman - Data Real
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {routeInfo.map((route) => (
          <div key={route.id} className="bg-gray-50 rounded-lg p-4 border">
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-3 h-3 rounded-full ${
                route.type === 'Jalan Kolektor' ? 'bg-blue-500' : 'bg-green-500'
              }`}></div>
              <h4 className="font-semibold text-sm text-gray-800">{route.name}</h4>
            </div>
            <p className="text-xs text-gray-600 mb-1">{route.description}</p>
            <span className={`inline-block px-2 py-1 text-xs rounded-full ${
              route.type === 'Jalan Kolektor' 
                ? 'bg-blue-100 text-blue-800' 
                : 'bg-green-100 text-green-800'
            }`}>
              {route.type}
            </span>
          </div>
        ))}
      </div>
      
      <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
        <h4 className="font-semibold text-sm text-blue-800 mb-2">📊 Informasi Sumber Data</h4>
        <div className="text-xs text-blue-700 space-y-1">
          <div><strong>File Sumber:</strong> JALAN_LN_25K.shp</div>
          <div><strong>Format:</strong> Shapefile → GeoJSON</div>
          <div><strong>Wilayah:</strong> Kabupaten Sleman, DI Yogyakarta</div>
          <div><strong>Jenis Jalan:</strong> Kolektor, Lokal, Setapak</div>
          <div><strong>Total Rute Angkot:</strong> {routeInfo.length} rute aktif</div>
        </div>
      </div>
      
      <div className="mt-4 text-xs text-gray-600">
        <strong>Catatan:</strong> Koordinat rute telah disesuaikan dari data polyline jalan sebenarnya di wilayah Sleman
        untuk memberikan simulasi yang realistis sesuai dengan infrastruktur jalan yang ada.
      </div>
    </div>
  );
};

export default RoadNetworkInfo;
