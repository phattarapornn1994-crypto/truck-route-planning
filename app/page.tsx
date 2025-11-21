'use client';

import { useState, useEffect } from 'react';
import DateFilter from '@/components/DateFilter';
import MapView from '@/components/MapView';
import RouteComparison from '@/components/RouteComparison';
import TruckLayoutView from '@/components/TruckLayoutView';
import {
  solveVRP,
  compareCosts,
  DeliveryPoint,
  RouteSolution,
} from '@/utils/vrp-algorithm';
import {
  parseCSV,
  filterSalesData,
  convertSalesDataToDeliveryPoints,
  getYardByName,
} from '@/utils/csv-parser';
import { YARDS_MASTER, TRUCKS_MASTER, EXTERNAL_CONTRACTOR_COST } from '@/data/masters';

export default function Home() {
  const [salesData, setSalesData] = useState<any[]>([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);
  const [solution, setSolution] = useState<RouteSolution | null>(null);
  const [selectedRouteIndex, setSelectedRouteIndex] = useState<number | undefined>();
  const [selectedYard, setSelectedYard] = useState<string>('ลานบางบาล');
  const [selectedTruck, setSelectedTruck] = useState<'6-wheel' | '10-wheel'>('10-wheel');
  const [loading, setLoading] = useState(false);

  // โหลดข้อมูล CSV
  useEffect(() => {
    fetch('/ยอดขายกระดาษภายใน.csv')
      .then((res) => {
        if (!res.ok) {
          throw new Error('Failed to load CSV file');
        }
        return res.text();
      })
      .then((text) => {
        // Parse CSV manually (เนื่องจาก Papa.parse อาจมีปัญหาใน client)
        const lines = text.split('\n').filter(line => line.trim());
        if (lines.length < 2) {
          console.warn('CSV file is empty or has no data');
          return;
        }

        const data: any[] = [];

        for (let i = 1; i < lines.length; i++) {
          if (!lines[i].trim()) continue;
          
          // Handle CSV with quoted fields (location field มี comma อยู่ข้างใน)
          const line = lines[i];
          const values: string[] = [];
          let current = '';
          let inQuotes = false;

          for (let j = 0; j < line.length; j++) {
            const char = line[j];
            if (char === '"') {
              inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
              values.push(current.trim());
              current = '';
            } else {
              current += char;
            }
          }
          values.push(current.trim());

          // ตรวจสอบว่า parse ถูกต้อง (ควรมี 9 fields)
          if (values.length >= 9) {
            try {
              // values[5] คือ location field ที่มี lat,lng
              const locationStr = values[5].replace(/"/g, '').trim();
              const [latStr, lngStr] = locationStr.split(',').map(s => s.trim());
              const lat = parseFloat(latStr);
              const lng = parseFloat(lngStr);

              if (!isNaN(lat) && !isNaN(lng)) {
                data.push({
                  year: parseInt(values[0]) || 2025,
                  month: parseInt(values[2]) || 1,
                  monthName: values[1] || '',
                  customerCode: values[3] || '',
                  customerName: values[4] || '',
                  location: locationStr,
                  plant: values[6] || '',
                  quantity: parseInt(values[7]) || 0,
                  unit: (values[8] || 'ก้อน').trim(),
                  lat,
                  lng,
                });
              } else {
                console.warn('Invalid coordinates on line', i, ':', latStr, lngStr);
              }
            } catch (err) {
              console.warn('Error parsing line:', i, err, 'Values:', values);
            }
          } else {
            console.warn('Invalid CSV format on line', i, 'Expected 9 fields, got', values.length, 'Values:', values);
          }
        }

        if (data.length > 0) {
          setSalesData(data);
          setFilteredData(data);
        } else {
          console.warn('No valid data found in CSV');
        }
      })
      .catch((err) => {
        console.error('Error loading CSV:', err);
        // Set empty data to prevent infinite loading
        setSalesData([]);
        setFilteredData([]);
      });
  }, []);

  // คำนวณเส้นทางเมื่อข้อมูลเปลี่ยน
  useEffect(() => {
    if (filteredData.length === 0) return;

    setLoading(true);

    // แปลงข้อมูลเป็น DeliveryPoints
    const customerPoints = convertSalesDataToDeliveryPoints(filteredData);
    const yardPoint = getYardByName(selectedYard);

    if (!yardPoint || customerPoints.length === 0) {
      setLoading(false);
      return;
    }

    // เลือกรถ
    const truck = TRUCKS_MASTER.find((t) => t.type === selectedTruck);
    if (!truck) {
      setLoading(false);
      return;
    }

    // แก้ปัญหา VRP
    const routes = solveVRP(yardPoint, customerPoints, truck, false);

    // เปรียบเทียบต้นทุน
    const externalCost =
      selectedTruck === '6-wheel'
        ? EXTERNAL_CONTRACTOR_COST['6-wheel']
        : EXTERNAL_CONTRACTOR_COST['10-wheel'];

    const routeSolution = compareCosts(routes, truck, externalCost);
    setSolution(routeSolution);
    setLoading(false);
  }, [filteredData, selectedYard, selectedTruck]);

  const handleFilterChange = (filter: {
    period: 'day' | 'week' | 'month' | 'year';
    year?: number;
    month?: number;
    day?: number;
  }) => {
    let filtered = [...salesData];

    if (filter.year) {
      filtered = filtered.filter((d) => d.year === filter.year);
    }
    if (filter.month) {
      filtered = filtered.filter((d) => d.month === filter.month);
    }

    setFilteredData(filtered);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold mb-3 bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
            ระบบวางแผนเส้นทางขนส่งอัจฉริยะ
          </h1>
          <p className="text-gray-600 text-lg">Truck Route Planning System</p>
        </div>

        <DateFilter onFilterChange={handleFilterChange} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-4">
            {/* Yard Selection */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-200">
              <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center">
                <span className="mr-2">📍</span>
                เลือกลาน
              </label>
              <select
                value={selectedYard}
                onChange={(e) => setSelectedYard(e.target.value)}
                className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 text-gray-700 bg-white hover:border-blue-400 focus:border-blue-500 transition-colors duration-200 cursor-pointer"
              >
                {YARDS_MASTER.map((yard) => (
                  <option key={yard.name} value={yard.name}>
                    {yard.name} ({yard.region})
                  </option>
                ))}
              </select>
            </div>

            {/* Truck Selection */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow duration-200">
              <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center">
                <span className="mr-2">🚚</span>
                เลือกประเภทรถ
              </label>
              <select
                value={selectedTruck}
                onChange={(e) =>
                  setSelectedTruck(e.target.value as '6-wheel' | '10-wheel')
                }
                className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 text-gray-700 bg-white hover:border-blue-400 focus:border-blue-500 transition-colors duration-200 cursor-pointer"
              >
                <option value="6-wheel">🚛 รถ 6 ล้อ (ความจุ 200 ก้อน)</option>
                <option value="10-wheel">🚛 รถ 10 ล้อ (ความจุ 400 ก้อน)</option>
              </select>
            </div>

            {/* Data Summary */}
            {filteredData.length > 0 && (
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl shadow-lg p-6 border border-blue-100">
                <div className="text-sm font-semibold text-gray-600 mb-3 flex items-center">
                  <span className="mr-2">📊</span>
                  สรุปข้อมูล
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">จำนวนรายการ:</span>
                    <span className="text-2xl font-bold text-blue-600">
                      {filteredData.length}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-blue-200">
                    <span className="text-gray-600">รวมจำนวนก้อน:</span>
                    <span className="text-2xl font-bold text-indigo-600">
                      {filteredData.reduce((sum, d) => sum + (d.quantity || 0), 0)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Loading Indicator */}
            {loading && (
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <div className="flex items-center justify-center space-x-3">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                  <span className="text-gray-600 font-medium">กำลังคำนวณเส้นทาง...</span>
                </div>
              </div>
            )}
          </div>

          {/* Map View */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden" style={{ height: '500px' }}>
              {loading ? (
                <div className="flex items-center justify-center h-full bg-gray-50">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <div className="text-gray-600 font-medium">กำลังคำนวณเส้นทาง...</div>
                    <div className="text-sm text-gray-500 mt-2">กรุณารอสักครู่</div>
                  </div>
                </div>
              ) : solution ? (
                <MapView
                  routes={solution.routes}
                  selectedRouteIndex={selectedRouteIndex}
                  onRouteSelect={setSelectedRouteIndex}
                />
              ) : (
                <div className="flex items-center justify-center h-full bg-gray-50">
                  <div className="text-center text-gray-500">
                    <div className="text-6xl mb-4">🗺️</div>
                    <div className="text-lg font-medium mb-2">ไม่มีข้อมูลสำหรับแสดงแผนที่</div>
                    <div className="text-sm">กรุณาเลือกข้อมูลและลานเพื่อเริ่มวางแผน</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {solution && (
          <>
            <RouteComparison solution={solution} />

            <div className="mt-6">
              <div className="bg-white rounded-xl shadow-lg p-6 mb-4 border border-gray-100">
                <h3 className="text-2xl font-bold mb-6 text-gray-800 flex items-center">
                  <span className="mr-3">🗺️</span>
                  เลือกเส้นทางเพื่อดูการจัดวางสินค้า
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {solution.routes.map((route, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setSelectedRouteIndex(index);
                      }}
                      className={`p-5 rounded-xl border-2 transition-all duration-200 text-left hover:shadow-lg ${
                        selectedRouteIndex === index
                          ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-md'
                          : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50'
                      }`}
                    >
                      <div className="font-bold text-lg mb-2 text-gray-800">
                        เส้นทาง {index + 1}
                      </div>
                      <div className="text-sm text-gray-600 mb-1 flex items-center">
                        <span className="mr-1">📍</span>
                        {route.points.length - 2} จุดส่ง
                      </div>
                      <div className="text-lg font-bold text-blue-600 mt-2">
                        {route.totalCost.toFixed(0)} บาท
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {route.totalDistance.toFixed(1)} km
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {selectedRouteIndex !== undefined && solution.routes[selectedRouteIndex] && (
                <TruckLayoutView route={solution.routes[selectedRouteIndex]} />
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

