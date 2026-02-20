import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Loader2, Satellite, MapPin, Calendar, Download } from 'lucide-react';
import type { SatelliteData } from '../../types';

export default function SatellitePage() {
  const [data, setData] = useState<SatelliteData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSatelliteData();
  }, []);

  const loadSatelliteData = async () => {
    try {
      const { data: satelliteData, error } = await supabase
        .from('satellite_data')
        .select('*, project:projects(name, project_code)')
        .order('capture_date', { ascending: false });

      if (error) throw error;
      setData(satelliteData || []);
    } catch (error) {
      console.error('Error loading satellite data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Satellite Data</h1>
        <p className="text-gray-600 mt-1">Geospatial data and imagery for projects</p>
      </div>

      {data.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <Satellite className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No satellite data available</h3>
          <p className="text-gray-600">Satellite imagery and data will appear here</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {data.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 hover:border-blue-300 hover:shadow-md transition p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">
                    {item.project?.name || 'Unknown Project'}
                  </h3>
                  <p className="text-sm text-gray-500">{item.project?.project_code}</p>
                </div>
                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium capitalize">
                  {item.data_type}
                </span>
              </div>

              {item.metadata && (
                <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-2">
                    <strong>Resolution:</strong> {(item.metadata as any).resolution || 'N/A'}
                  </p>
                  <p className="text-sm text-gray-600">
                    <strong>Cloud Cover:</strong> {(item.metadata as any).cloudCover || 'N/A'}%
                  </p>
                </div>
              )}

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin className="w-4 h-4" />
                  <span>
                    Lat: {item.latitude?.toFixed(4)}, Long: {item.longitude?.toFixed(4)}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(item.capture_date).toLocaleDateString()}</span>
                </div>
              </div>

              <button className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition">
                <Download className="w-4 h-4" />
                Download Data
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
