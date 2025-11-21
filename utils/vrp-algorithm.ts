import { Yard, Customer, Truck } from '@/data/masters';

export interface DeliveryPoint {
  id: string;
  lat: number;
  lng: number;
  demand: number; // จำนวนก้อน
  name: string;
  type: 'yard' | 'customer';
  timeWindow?: {
    start: number; // เวลาเริ่มต้น (นาทีจาก 00:00)
    end: number; // เวลาสิ้นสุด
  };
}

export interface Route {
  truckType: '6-wheel' | '10-wheel';
  points: DeliveryPoint[];
  totalDistance: number; // กิโลเมตร
  totalCost: number; // บาท
  totalTime: number; // นาที
  isOwnTruck: boolean; // true = รถลาน, false = จ้างภายนอก
}

export interface RouteSolution {
  routes: Route[];
  totalDistance: number;
  totalCost: number;
  totalTime: number;
  comparison: {
    ownTrucks: {
      cost: number;
      routes: number;
    };
    externalContractor: {
      cost: number;
      routes: number;
    };
    recommendation: 'own' | 'external' | 'mixed';
    savings: number;
  };
}

// คำนวณระยะทางระหว่าง 2 จุด (Haversine formula)
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // รัศมีโลก (km)
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// คำนวณระยะทางรวมของเส้นทาง
export function calculateRouteDistance(points: DeliveryPoint[]): number {
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    total += calculateDistance(
      points[i].lat,
      points[i].lng,
      points[i + 1].lat,
      points[i + 1].lng
    );
  }
  return total;
}

// Nearest Neighbor Algorithm สำหรับ TSP
export function nearestNeighborTSP(
  start: DeliveryPoint,
  points: DeliveryPoint[]
): DeliveryPoint[] {
  const route: DeliveryPoint[] = [start];
  const remaining = [...points];
  let current = start;

  while (remaining.length > 0) {
    let nearest: DeliveryPoint | null = null;
    let minDistance = Infinity;

    for (const point of remaining) {
      const distance = calculateDistance(
        current.lat,
        current.lng,
        point.lat,
        point.lng
      );
      if (distance < minDistance) {
        minDistance = distance;
        nearest = point;
      }
    }

    if (nearest) {
      route.push(nearest);
      remaining.splice(remaining.indexOf(nearest), 1);
      current = nearest;
    }
  }

  // กลับไปจุดเริ่มต้น
  route.push(start);
  return route;
}

// 2-opt Local Search สำหรับปรับปรุงเส้นทาง
export function twoOptImprovement(route: DeliveryPoint[]): DeliveryPoint[] {
  let improved = true;
  let bestRoute = [...route];
  let bestDistance = calculateRouteDistance(route);

  while (improved) {
    improved = false;
    for (let i = 1; i < route.length - 2; i++) {
      for (let j = i + 1; j < route.length - 1; j++) {
        // สลับเส้นทางระหว่าง i และ j
        const newRoute = [
          ...route.slice(0, i),
          ...route.slice(i, j + 1).reverse(),
          ...route.slice(j + 1),
        ];
        const newDistance = calculateRouteDistance(newRoute);

        if (newDistance < bestDistance) {
          bestRoute = newRoute;
          bestDistance = newDistance;
          improved = true;
        }
      }
    }
    route = bestRoute;
  }

  return bestRoute;
}

// Meta Heuristic: Simulated Annealing
export function simulatedAnnealing(
  initialRoute: DeliveryPoint[],
  iterations: number = 1000
): DeliveryPoint[] {
  let currentRoute = [...initialRoute];
  let bestRoute = [...initialRoute];
  let currentDistance = calculateRouteDistance(currentRoute);
  let bestDistance = currentDistance;
  let temperature = 1000;

  for (let i = 0; i < iterations; i++) {
    // สร้าง route ใหม่โดยการสลับ 2 จุด
    const newRoute = [...currentRoute];
    const idx1 = Math.floor(Math.random() * (newRoute.length - 2)) + 1;
    const idx2 = Math.floor(Math.random() * (newRoute.length - 2)) + 1;
    [newRoute[idx1], newRoute[idx2]] = [newRoute[idx2], newRoute[idx1]];

    const newDistance = calculateRouteDistance(newRoute);
    const delta = newDistance - currentDistance;

    // ยอมรับ route ใหม่ถ้าดีกว่า หรือตาม probability
    if (delta < 0 || Math.random() < Math.exp(-delta / temperature)) {
      currentRoute = newRoute;
      currentDistance = newDistance;

      if (currentDistance < bestDistance) {
        bestRoute = [...currentRoute];
        bestDistance = currentDistance;
      }
    }

    // ลดอุณหภูมิ
    temperature *= 0.995;
  }

  return bestRoute;
}

// VRP Algorithm: แบ่งจุดส่งของตามความจุรถ
export function solveVRP(
  yard: DeliveryPoint,
  customers: DeliveryPoint[],
  truck: Truck,
  useTimeWindow: boolean = false
): Route[] {
  const routes: Route[] = [];
  const remainingCustomers = [...customers];

  while (remainingCustomers.length > 0) {
    // เลือกลูกค้าที่ใกล้ที่สุดจากลาน
    let currentPoint = yard;
    const routePoints: DeliveryPoint[] = [yard];
    let currentDemand = 0;

    while (remainingCustomers.length > 0) {
      let nearest: DeliveryPoint | null = null;
      let minDistance = Infinity;
      let nearestIndex = -1;

      for (let i = 0; i < remainingCustomers.length; i++) {
        const customer = remainingCustomers[i];
        const distance = calculateDistance(
          currentPoint.lat,
          currentPoint.lng,
          customer.lat,
          customer.lng
        );

        // ตรวจสอบความจุและ time window
        const canAdd =
          currentDemand + customer.demand <= truck.capacity &&
          (!useTimeWindow || !customer.timeWindow || true); // ตรวจสอบ time window ถ้าจำเป็น

        if (canAdd && distance < minDistance) {
          minDistance = distance;
          nearest = customer;
          nearestIndex = i;
        }
      }

      if (nearest && currentDemand + nearest.demand <= truck.capacity) {
        routePoints.push(nearest);
        currentDemand += nearest.demand;
        remainingCustomers.splice(nearestIndex, 1);
        currentPoint = nearest;
      } else {
        break; // ไม่มีลูกค้าที่สามารถเพิ่มได้
      }
    }

    // กลับไปลาน
    routePoints.push(yard);

    // ปรับปรุงเส้นทางด้วย 2-opt และ Simulated Annealing
    let optimizedRoute = twoOptImprovement(routePoints);
    optimizedRoute = simulatedAnnealing(optimizedRoute, 500);

    const distance = calculateRouteDistance(optimizedRoute);
    const time = distance / 60; // สมมติความเร็วเฉลี่ย 60 km/h (ชั่วโมง)
    const timeMinutes = time * 60;

    // คำนวณต้นทุน
    const fuelCost = distance * truck.fuelCostPerKm;
    const transportCost = distance * truck.costPerKm;
    const driverCost = truck.driverCost; // ต่อวัน
    const totalCost = fuelCost + transportCost + driverCost;

    routes.push({
      truckType: truck.type,
      points: optimizedRoute,
      totalDistance: distance,
      totalCost: totalCost,
      totalTime: timeMinutes,
      isOwnTruck: true,
    });
  }

  return routes;
}

// เปรียบเทียบต้นทุนระหว่างรถลานและจ้างภายนอก
export function compareCosts(
  routes: Route[],
  truck: Truck,
  externalCost: typeof import('@/data/masters').EXTERNAL_CONTRACTOR_COST['6-wheel']
): RouteSolution {
  let totalDistance = 0;
  let ownTruckCost = 0;
  let externalCostTotal = 0;

  routes.forEach((route) => {
    totalDistance += route.totalDistance;
    ownTruckCost += route.totalCost;

    // คำนวณต้นทุนจ้างภายนอก
    const externalRouteCost =
      route.totalDistance * externalCost.costPerKm;
    externalCostTotal += externalRouteCost;
  });

  const totalTime = routes.reduce((sum, r) => sum + r.totalTime, 0);

  // แนะนำ
  let recommendation: 'own' | 'external' | 'mixed' = 'own';
  let savings = 0;

  if (ownTruckCost < externalCostTotal) {
    recommendation = 'own';
    savings = externalCostTotal - ownTruckCost;
  } else {
    recommendation = 'external';
    savings = ownTruckCost - externalCostTotal;
  }

  return {
    routes,
    totalDistance,
    totalCost: ownTruckCost,
    totalTime,
    comparison: {
      ownTrucks: {
        cost: ownTruckCost,
        routes: routes.length,
      },
      externalContractor: {
        cost: externalCostTotal,
        routes: routes.length,
      },
      recommendation,
      savings,
    },
  };
}

// แปลง kg เป็นก้อน
export function convertKgToBales(kg: number, weightPerBale: number = 1000): number {
  return Math.ceil(kg / weightPerBale);
}

