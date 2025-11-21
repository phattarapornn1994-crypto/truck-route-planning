'use client';

import { useEffect, useRef, useState } from 'react';
import { DeliveryPoint, Route } from '@/utils/vrp-algorithm';

interface MapViewProps {
  routes: Route[];
  selectedRouteIndex?: number;
  onRouteSelect?: (index: number) => void;
}

declare global {
  interface Window {
    longdo: any;
  }
}

export default function MapView({ routes, selectedRouteIndex, onRouteSelect }: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!mapRef.current || isLoaded) return;

    // ตรวจสอบว่า longdo ถูกโหลดแล้วหรือยัง
    if (window.longdo && mapRef.current) {
      try {
        const map = new window.longdo.Map({
          placeholder: mapRef.current,
          zoom: 6,
          center: { lon: 100.5, lat: 14.0 },
        });

        mapInstanceRef.current = map;
        setIsLoaded(true);
        return;
      } catch (err) {
        console.error('Error initializing map:', err);
      }
    }

    // โหลด Longdo Map API
    const script = document.createElement('script');
    script.src = 'https://api.longdo.com/map3/?key=be18ff5b483db0626748b0c4d17ee5a9';
    script.async = true;
    script.onload = () => {
      if (window.longdo && mapRef.current) {
        try {
          const map = new window.longdo.Map({
            placeholder: mapRef.current,
            zoom: 6,
            center: { lon: 100.5, lat: 14.0 },
          });

          mapInstanceRef.current = map;
          setIsLoaded(true);
        } catch (err) {
          console.error('Error initializing map after script load:', err);
        }
      }
    };
    script.onerror = () => {
      console.error('Failed to load Longdo Map API');
    };
    document.head.appendChild(script);

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, [isLoaded]);

  useEffect(() => {
    if (!isLoaded || !mapInstanceRef.current || routes.length === 0) return;

    const map = mapInstanceRef.current;

    // ล้าง markers และ routes เก่า
    try {
      map.Overlays.clear();
      map.Route.clear();
    } catch (e) {
      console.warn('Error clearing map:', e);
    }

    // เพิ่ม markers สำหรับแต่ละจุด
    routes.forEach((route, routeIndex) => {
      route.points.forEach((point, pointIndex) => {
        try {
          const marker = new window.longdo.Marker(
            { lon: point.lng, lat: point.lat },
            {
              title: point.name,
              detail: `จำนวน: ${point.demand} ก้อน`,
              icon: {
                url: 'https://api.longdo.com/map/static/longdo-marker.png',
                offset: { x: 12, y: 45 },
              },
              weight: selectedRouteIndex === routeIndex ? 5 : 2,
              draggable: false,
            }
          );
          map.Overlays.add(marker);
        } catch (e) {
          console.warn('Error adding marker:', e);
        }
      });
    });

    // เพิ่มเส้นทางสำหรับเส้นทางที่เลือก (หรือเส้นทางแรก)
    const routeToShow = selectedRouteIndex !== undefined 
      ? routes[selectedRouteIndex] 
      : routes[0];

    if (routeToShow && routeToShow.points.length > 1) {
      try {
        routeToShow.points.forEach((point) => {
          map.Route.add(
            new window.longdo.Marker({ lon: point.lng, lat: point.lat })
          );
        });
        map.Route.search();
      } catch (e) {
        console.warn('Error adding route:', e);
      }
    }

    // Fit bounds เพื่อแสดงทุกจุด
    if (routes.length > 0 && routes[0].points.length > 0) {
      try {
        const bounds = new window.longdo.LatLngBounds();
        routes.forEach((route) => {
          route.points.forEach((point) => {
            bounds.extend({ lat: point.lat, lon: point.lng });
          });
        });
        map.bounds(bounds);
      } catch (e) {
        console.warn('Error setting bounds:', e);
      }
    }
  }, [isLoaded, routes, selectedRouteIndex]);

  return (
    <div className="w-full h-full relative">
      <div ref={mapRef} className="w-full h-full" />
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <div className="text-gray-600">กำลังโหลดแผนที่...</div>
        </div>
      )}
    </div>
  );
}

