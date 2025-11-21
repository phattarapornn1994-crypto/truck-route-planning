'use client';

import { RouteSolution } from '@/utils/vrp-algorithm';

interface RouteComparisonProps {
  solution: RouteSolution;
}

export default function RouteComparison({ solution }: RouteComparisonProps) {
  const { comparison, routes, totalDistance, totalCost, totalTime } = solution;

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <h2 className="text-3xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent flex items-center">
        <span className="mr-3">📊</span>
        สรุปผลการวางแผนเส้นทาง
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-xl border border-blue-200 shadow-md hover:shadow-lg transition-shadow duration-200">
          <div className="text-sm font-semibold text-gray-600 mb-2 flex items-center">
            <span className="mr-2">🛣️</span>
            ระยะทางรวม
          </div>
          <div className="text-3xl font-bold text-blue-600">
            {totalDistance.toFixed(2)} <span className="text-lg">km</span>
          </div>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-xl border border-green-200 shadow-md hover:shadow-lg transition-shadow duration-200">
          <div className="text-sm font-semibold text-gray-600 mb-2 flex items-center">
            <span className="mr-2">💰</span>
            ต้นทุนรวม
          </div>
          <div className="text-3xl font-bold text-green-600">
            {totalCost.toFixed(2)} <span className="text-lg">บาท</span>
          </div>
        </div>
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-xl border border-purple-200 shadow-md hover:shadow-lg transition-shadow duration-200">
          <div className="text-sm font-semibold text-gray-600 mb-2 flex items-center">
            <span className="mr-2">⏱️</span>
            เวลาใช้
          </div>
          <div className="text-3xl font-bold text-purple-600">
            {(totalTime / 60).toFixed(1)} <span className="text-lg">ชั่วโมง</span>
          </div>
        </div>
      </div>

      <div className="border-t pt-6">
        <h3 className="text-xl font-semibold mb-4">เปรียบเทียบต้นทุน</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            className={`p-4 rounded-lg border-2 ${
              comparison.recommendation === 'own'
                ? 'border-green-500 bg-green-50'
                : 'border-gray-300 bg-gray-50'
            }`}
          >
            <div className="font-semibold text-lg mb-2">รถลานของเรา</div>
            <div className="text-3xl font-bold text-green-600 mb-2">
              {comparison.ownTrucks.cost.toFixed(2)} บาท
            </div>
            <div className="text-sm text-gray-600">
              จำนวนเส้นทาง: {comparison.ownTrucks.routes} เส้นทาง
            </div>
          </div>

          <div
            className={`p-4 rounded-lg border-2 ${
              comparison.recommendation === 'external'
                ? 'border-green-500 bg-green-50'
                : 'border-gray-300 bg-gray-50'
            }`}
          >
            <div className="font-semibold text-lg mb-2">จ้างผู้รับเหมาภายนอก</div>
            <div className="text-3xl font-bold text-blue-600 mb-2">
              {comparison.externalContractor.cost.toFixed(2)} บาท
            </div>
            <div className="text-sm text-gray-600">
              จำนวนเส้นทาง: {comparison.externalContractor.routes} เส้นทาง
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <svg
              className="h-5 w-5 text-yellow-400"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="ml-3">
            <h4 className="text-lg font-semibold text-yellow-800">คำแนะนำ</h4>
            <p className="text-yellow-700 mt-1">
              {comparison.recommendation === 'own'
                ? `แนะนำให้ใช้รถลานของเรา เพราะประหยัดกว่า ${comparison.savings.toFixed(2)} บาท`
                : `แนะนำให้จ้างผู้รับเหมาภายนอก เพราะประหยัดกว่า ${comparison.savings.toFixed(2)} บาท`}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <h3 className="text-xl font-semibold mb-4">รายละเอียดเส้นทาง</h3>
        <div className="space-y-4">
          {routes.map((route, index) => (
            <div
              key={index}
              className="border rounded-lg p-4 hover:bg-gray-50 transition"
            >
              <div className="flex justify-between items-start mb-2">
                <div>
                  <div className="font-semibold">
                    เส้นทางที่ {index + 1} - รถ{route.truckType === '6-wheel' ? '6 ล้อ' : '10 ล้อ'}
                  </div>
                  <div className="text-sm text-gray-600">
                    {route.isOwnTruck ? 'รถลาน' : 'จ้างภายนอก'}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-blue-600">
                    {route.totalCost.toFixed(2)} บาท
                  </div>
                  <div className="text-sm text-gray-600">
                    {route.totalDistance.toFixed(2)} km
                  </div>
                </div>
              </div>
              <div className="text-sm text-gray-700 mt-2">
                <div>จำนวนจุดส่ง: {route.points.length - 2} จุด</div>
                <div>เวลาใช้: {(route.totalTime / 60).toFixed(1)} ชั่วโมง</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

