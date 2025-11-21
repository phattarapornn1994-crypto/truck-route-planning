'use client';

import { useEffect, useRef } from 'react';
import { Route } from '@/utils/vrp-algorithm';
import { TRUCKS_MASTER } from '@/data/masters';

interface TruckLayoutViewProps {
  route: Route;
}

export default function TruckLayoutView({ route }: TruckLayoutViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const truck = TRUCKS_MASTER.find((t) => t.type === route.truckType);

  useEffect(() => {
    if (!canvasRef.current || !truck) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // ตั้งค่าขนาด canvas
    canvas.width = 800;
    canvas.height = 600;

    // ล้าง canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // ขนาดรถ (pixels)
    const truckWidth = 600;
    const truckHeight = 300;
    const truckX = (canvas.width - truckWidth) / 2;
    const truckY = (canvas.height - truckHeight) / 2;

    // วาดตัวรถ
    ctx.fillStyle = '#4B5563';
    ctx.fillRect(truckX, truckY, truckWidth, truckHeight);

    // วาดหน้าต่าง
    ctx.fillStyle = '#1F2937';
    ctx.fillRect(truckX + 20, truckY + 20, 80, 60);

    // วาดล้อ
    ctx.fillStyle = '#000000';
    const wheelRadius = 30;
    const wheelY = truckY + truckHeight;
    
    // ล้อหน้า
    ctx.beginPath();
    ctx.arc(truckX + 150, wheelY, wheelRadius, 0, Math.PI * 2);
    ctx.fill();
    
    // ล้อหลัง
    ctx.beginPath();
    ctx.arc(truckX + 450, wheelY, wheelRadius, 0, Math.PI * 2);
    ctx.fill();

    if (route.truckType === '10-wheel') {
      // ล้อเพิ่มเติมสำหรับ 10 ล้อ
      ctx.beginPath();
      ctx.arc(truckX + 350, wheelY, wheelRadius, 0, Math.PI * 2);
      ctx.fill();
    }

    // คำนวณการจัดวางสินค้า
    const totalBales = route.points
      .filter((p) => p.type === 'customer')
      .reduce((sum, p) => sum + p.demand, 0);

    const balesPerRow = Math.floor(Math.sqrt(totalBales)) || 1;
    const baleSize = Math.min(
      (truckWidth - 40) / balesPerRow,
      (truckHeight - 40) / Math.ceil(totalBales / balesPerRow)
    );

    // วาดสินค้า (ก้อน)
    let baleIndex = 0;
    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 2;

    for (let row = 0; row < Math.ceil(totalBales / balesPerRow); row++) {
      for (let col = 0; col < balesPerRow && baleIndex < totalBales; col++) {
        const x = truckX + 20 + col * (baleSize + 5);
        const y = truckY + 20 + row * (baleSize + 5);

        // วาดก้อน
        ctx.fillRect(x, y, baleSize, baleSize);
        ctx.strokeRect(x, y, baleSize, baleSize);

        // วาดหมายเลข
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(
          `${baleIndex + 1}`,
          x + baleSize / 2,
          y + baleSize / 2 + 4
        );
        ctx.fillStyle = '#F59E0B';

        baleIndex++;
      }
    }

    // แสดงข้อมูล
    ctx.fillStyle = '#000000';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(
      `รถ${route.truckType === '6-wheel' ? '6 ล้อ' : '10 ล้อ'}`,
      20,
      30
    );
    ctx.font = '14px Arial';
    ctx.fillText(`จำนวนก้อน: ${totalBales} ก้อน`, 20, 50);
    ctx.fillText(`ความจุ: ${truck.capacity} ก้อน`, 20, 70);
    ctx.fillText(
      `อัตราการใช้: ${((totalBales / truck.capacity) * 100).toFixed(1)}%`,
      20,
      90
    );
  }, [route, truck]);

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-4">การจัดวางสินค้าในรถ</h2>
      <div className="flex justify-center">
        <canvas
          ref={canvasRef}
          className="border rounded-lg bg-gray-50"
          style={{ maxWidth: '100%', height: 'auto' }}
        />
      </div>
      <div className="mt-4 text-sm text-gray-600">
        <p>สีส้ม = ก้อนสินค้า | สีเทา = ตัวรถ</p>
      </div>
    </div>
  );
}

