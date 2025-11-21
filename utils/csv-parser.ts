import Papa from 'papaparse';
import { DeliveryPoint } from './vrp-algorithm';
import { YARDS_MASTER, CUSTOMERS_MASTER, STANDARD_WEIGHT_PER_BALE } from '@/data/masters';

export interface SalesData {
  year: number;
  month: number;
  monthName: string;
  customerCode: string;
  customerName: string;
  location: string;
  plant: string;
  quantity: number;
  unit: string;
}

export function parseCSV(csvContent: string): SalesData[] {
  const results: SalesData[] = [];
  
  Papa.parse(csvContent, {
    header: true,
    skipEmptyLines: true,
    complete: (parseResults) => {
      parseResults.data.forEach((row: any) => {
        if (row['รหัสลูกค้า'] && row['จำนวนก้อน']) {
          const [lat, lng] = row['สถานที่'].split(',').map((s: string) => parseFloat(s.trim()));
          
          results.push({
            year: parseInt(row['Year']) || 2025,
            month: parseInt(row['Month']) || 1,
            monthName: row['Month'] || '',
            customerCode: row['รหัสลูกค้า'],
            customerName: row['ชื่อลูกค้า'],
            location: row['สถานที่'],
            plant: row['Plant'],
            quantity: parseInt(row['จำนวนก้อน']) || 0,
            unit: row['หน่วย'] || 'ก้อน',
          });
        }
      });
    },
  });

  return results;
}

export function filterSalesData(
  data: SalesData[],
  filter: {
    year?: number;
    month?: number;
    day?: number;
    plant?: string;
    customerCode?: string;
  }
): SalesData[] {
  return data.filter((item) => {
    if (filter.year && item.year !== filter.year) return false;
    if (filter.month && item.month !== filter.month) return false;
    if (filter.plant && item.plant !== filter.plant) return false;
    if (filter.customerCode && item.customerCode !== filter.customerCode) return false;
    // สำหรับ day filter ต้องมีข้อมูลวันใน CSV
    return true;
  });
}

export function aggregateByPeriod(
  data: SalesData[],
  period: 'day' | 'week' | 'month' | 'year'
): Map<string, SalesData[]> {
  const grouped = new Map<string, SalesData[]>();

  data.forEach((item) => {
    let key = '';
    switch (period) {
      case 'year':
        key = `${item.year}`;
        break;
      case 'month':
        key = `${item.year}-${item.month.toString().padStart(2, '0')}`;
        break;
      case 'week':
        // สมมติว่า week 1 = เดือนแรก
        const week = Math.ceil(item.month / 4);
        key = `${item.year}-W${week}`;
        break;
      case 'day':
        // ต้องมีข้อมูลวันใน CSV
        key = `${item.year}-${item.month.toString().padStart(2, '0')}-01`;
        break;
    }

    if (!grouped.has(key)) {
      grouped.set(key, []);
    }
    grouped.get(key)!.push(item);
  });

  return grouped;
}

export function convertSalesDataToDeliveryPoints(
  salesData: SalesData[]
): DeliveryPoint[] {
  const deliveryPoints: DeliveryPoint[] = [];
  const customerMap = new Map<string, { lat: number; lng: number; name: string }>();

  // สร้าง map ของลูกค้า
  CUSTOMERS_MASTER.forEach((customer) => {
    customerMap.set(customer.code, {
      lat: customer.lat,
      lng: customer.lng,
      name: customer.name,
    });
  });

  // รวมข้อมูลตามลูกค้า
  const aggregated = new Map<string, { quantity: number; customer: any }>();

  salesData.forEach((item) => {
    const customer = customerMap.get(item.customerCode);
    if (customer) {
      if (!aggregated.has(item.customerCode)) {
        aggregated.set(item.customerCode, {
          quantity: 0,
          customer,
        });
      }
      aggregated.get(item.customerCode)!.quantity += item.quantity;
    }
  });

  // แปลงเป็น DeliveryPoint
  aggregated.forEach((value, code) => {
    deliveryPoints.push({
      id: code,
      lat: value.customer.lat,
      lng: value.customer.lng,
      demand: value.quantity, // จำนวนก้อน
      name: value.customer.name,
      type: 'customer',
    });
  });

  return deliveryPoints;
}

export function getYardByName(name: string): DeliveryPoint | null {
  const yard = YARDS_MASTER.find((y) => y.name === name);
  if (!yard) return null;

  return {
    id: yard.name,
    lat: yard.lat,
    lng: yard.lng,
    demand: 0,
    name: yard.name,
    type: 'yard',
  };
}

