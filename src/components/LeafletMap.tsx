import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Business } from '../types';

interface LeafletMapProps {
  businesses: Business[];
  userLocation: { lat: number; lng: number } | null;
  onSelectBusiness: (biz: Business) => void;
}

export const LeafletMap: React.FC<LeafletMapProps> = ({
  businesses,
  userLocation,
  onSelectBusiness,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const center: [number, number] = userLocation
      ? [userLocation.lat, userLocation.lng]
      : [12.9716, 77.6100];

    const map = L.map(containerRef.current, {
      center,
      zoom: 12,
      scrollWheelZoom: false,
    });
    mapRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    if (userLocation) {
      L.circleMarker([userLocation.lat, userLocation.lng], {
        radius: 9,
        color: '#FF5B62',
        fillColor: '#FF5B62',
        fillOpacity: 0.9,
        weight: 3,
      })
        .addTo(map)
        .bindPopup('<strong>Your Current Location</strong>');
    }

    businesses.forEach((biz) => {
      const marker = L.circleMarker([biz.lat, biz.lng], {
        radius: 10,
        color: '#17243B',
        fillColor: '#42BDEB',
        fillOpacity: 0.92,
        weight: 2,
      }).addTo(map);

      marker.bindPopup(`
        <div style="min-width:170px;font-family:sans-serif">
          <div style="font-weight:700;font-size:13px;margin-bottom:2px">${biz.name}</div>
          <div style="font-size:11px;color:#4B5A73">${biz.category} · ★ ${biz.rating}</div>
          <div style="font-size:11px;margin-top:4px">${biz.address}</div>
          <div style="font-size:10px;color:#0E9F8D;margin-top:4px">${biz.isSample ? 'Sample Location' : 'Registered Store'}</div>
        </div>
      `);
      marker.on('click', () => onSelectBusiness(biz));
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [businesses, userLocation, onSelectBusiness]);

  return (
    <div className="relative w-full h-[380px] rounded-2xl overflow-hidden border border-[var(--border-subtle)] shadow-sm">
      <div ref={containerRef} className="w-full h-full" />
      <div className="absolute bottom-3 left-3 z-[400] px-3 py-1.5 rounded-full text-xs font-medium bg-white/90 dark:bg-slate-900/90 text-[var(--text-primary)] shadow backdrop-blur border border-[var(--border-subtle)]">
        OpenStreetMap · {businesses.length} pinned stores {userLocation ? '· GPS Active' : '· Sample Bengaluru Grid'}
      </div>
    </div>
  );
};
