'use client';

import { useState } from 'react';

interface DateFilterProps {
  onFilterChange: (filter: {
    period: 'day' | 'week' | 'month' | 'year';
    year?: number;
    month?: number;
    day?: number;
  }) => void;
}

export default function DateFilter({ onFilterChange }: DateFilterProps) {
  const [period, setPeriod] = useState<'day' | 'week' | 'month' | 'year'>('month');
  const [year, setYear] = useState(2025);
  const [month, setMonth] = useState(1);
  const [day, setDay] = useState(1);
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [showDayPicker, setShowDayPicker] = useState(false);

  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];

  const handlePeriodChange = (newPeriod: 'day' | 'week' | 'month' | 'year') => {
    setPeriod(newPeriod);
    onFilterChange({
      period: newPeriod,
      year,
      month: newPeriod === 'day' || newPeriod === 'month' ? month : undefined,
      day: newPeriod === 'day' ? day : undefined,
    });
  };

  const handleYearChange = (newYear: number) => {
    setYear(newYear);
    onFilterChange({
      period,
      year: newYear,
      month: period === 'day' || period === 'month' ? month : undefined,
      day: period === 'day' ? day : undefined,
    });
  };

  const handleMonthChange = (newMonth: number) => {
    setMonth(newMonth);
    setShowMonthPicker(false);
    onFilterChange({
      period,
      year,
      month: newMonth,
      day: period === 'day' ? day : undefined,
    });
  };

  const handleDayChange = (newDay: number) => {
    setDay(newDay);
    setShowDayPicker(false);
    onFilterChange({
      period,
      year,
      month,
      day: newDay,
    });
  };

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month, 0).getDate();
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 mb-6 border border-gray-100">
      <div className="flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-[150px]">
          <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
            <span className="mr-2">📅</span>
            ระยะเวลา
          </label>
          <select
            value={period}
            onChange={(e) => handlePeriodChange(e.target.value as any)}
            className="w-full border-2 border-gray-200 rounded-lg px-4 py-2.5 text-gray-700 bg-white hover:border-blue-400 focus:border-blue-500 transition-colors duration-200 cursor-pointer"
          >
            <option value="day">📆 รายวัน</option>
            <option value="week">📅 รายสัปดาห์</option>
            <option value="month">🗓️ รายเดือน</option>
            <option value="year">📆 รายปี</option>
          </select>
        </div>

        <div className="flex-1 min-w-[120px]">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            ปี
          </label>
          <input
            type="number"
            value={year}
            onChange={(e) => handleYearChange(parseInt(e.target.value))}
            className="w-full border-2 border-gray-200 rounded-lg px-4 py-2.5 text-gray-700 bg-white hover:border-blue-400 focus:border-blue-500 transition-colors duration-200"
            min="2020"
            max="2030"
          />
        </div>

        {(period === 'day' || period === 'month') && (
          <div className="relative flex-1 min-w-[150px]">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              เดือน
            </label>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setShowMonthPicker(!showMonthPicker);
              }}
              className="w-full border-2 border-gray-200 rounded-lg px-4 py-2.5 text-left text-gray-700 bg-white hover:border-blue-400 focus:border-blue-500 transition-colors duration-200 flex items-center justify-between"
            >
              <span>{months[month - 1]}</span>
              <span>▼</span>
            </button>
            {showMonthPicker && (
              <>
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={() => setShowMonthPicker(false)}
                ></div>
                <div className="absolute z-20 mt-1 bg-white border-2 border-gray-200 rounded-lg shadow-xl p-3 grid grid-cols-3 gap-2 min-w-[200px]">
                  {months.map((m, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        handleMonthChange(idx + 1);
                      }}
                      className={`px-3 py-2 rounded-lg font-medium transition-colors duration-200 ${
                        month === idx + 1
                          ? 'bg-blue-600 text-white shadow-md'
                          : 'bg-gray-50 text-gray-700 hover:bg-blue-50 hover:text-blue-600'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {period === 'day' && (
          <div className="relative flex-1 min-w-[120px]">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              วัน
            </label>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                setShowDayPicker(!showDayPicker);
              }}
              className="w-full border-2 border-gray-200 rounded-lg px-4 py-2.5 text-left text-gray-700 bg-white hover:border-blue-400 focus:border-blue-500 transition-colors duration-200 flex items-center justify-between"
            >
              <span>{day}</span>
              <span>▼</span>
            </button>
            {showDayPicker && (
              <>
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={() => setShowDayPicker(false)}
                ></div>
                <div className="absolute z-20 mt-1 bg-white border-2 border-gray-200 rounded-lg shadow-xl p-3 max-h-64 overflow-y-auto grid grid-cols-7 gap-2 min-w-[280px]">
                  {Array.from({ length: getDaysInMonth(year, month) }, (_, i) => i + 1).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        handleDayChange(d);
                      }}
                      className={`px-3 py-2 rounded-lg font-medium transition-colors duration-200 ${
                        day === d
                          ? 'bg-blue-600 text-white shadow-md'
                          : 'bg-gray-50 text-gray-700 hover:bg-blue-50 hover:text-blue-600'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

