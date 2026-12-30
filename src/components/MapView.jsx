import { useEffect, useRef } from 'react';
import * as mapboxgl from 'mapbox-gl/esm';
import 'mapbox-gl/dist/mapbox-gl.css';
import MapboxGeocoder from '@mapbox/mapbox-gl-geocoder';
import '@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css';

const HCM = [106.7009, 10.7769]; // [longitude, latitude]

async function fetchGeneralArea(lng, lat, token) {
  try {
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?types=locality,district,place,region&language=vi&access_token=${token}`;
    const response = await fetch(url);
    if (!response.ok) return 'Khu vực chung';
    const data = await response.json();
    const rawName = data.features?.[0]?.place_name;
    if (!rawName) return 'Khu vực chung';
    const parts = rawName
      .split(',')
      .map((part) => part.trim())
      .filter((part) => part && part !== 'Việt Nam' && part !== 'Vietnam');
    return parts.slice(0, 2).join(', ') || 'Khu vực chung';
  } catch {
    return 'Khu vực chung';
  }
}

function MapView({ onLocationChange }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const callbackRef = useRef(onLocationChange);
  const token = import.meta.env.VITE_MAPBOX_TOKEN;

  useEffect(() => {
    callbackRef.current = onLocationChange;
  }, [onLocationChange]);

  useEffect(() => {
    if (!token || !containerRef.current) return;

    const map = new mapboxgl.Map({
      accessToken: token,
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: HCM,
      zoom: 11,
    });
    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl());

    const marker = new mapboxgl.Marker({ color: '#e63946' })
      .setLngLat(HCM)
      .addTo(map);
    markerRef.current = marker;

    function updateLocation(lng, lat) {
      marker.setLngLat([lng, lat]);
      callbackRef.current?.({ lng, lat, label: 'Khu vực chung' });
      fetchGeneralArea(lng, lat, token).then((label) => {
        callbackRef.current?.({ lng, lat, label });
      });
    }

    const geocoder = new MapboxGeocoder({
      accessToken: token,
      mapboxgl,
      marker: false,
      placeholder: 'Tìm địa chỉ, địa điểm ...',
    });
    map.addControl(geocoder, 'top-left');

    const geolocate = new mapboxgl.GeolocateControl({
      positionOptions: { enableHighAccuracy: true },
      trackUserLocation: true,
      showUserHeading: true,
    });
    map.addControl(geolocate, 'top-right');
    geolocate.on('geolocate', (event) => {
      const { longitude: lng, latitude: lat } = event.coords;
      updateLocation(lng, lat);
    });
    geocoder.on('result', (event) => {
      const [lng, lat] = event.result.center;
      updateLocation(lng, lat);
    });

    function selectPoint(event) {
      const { lng, lat } = event.lngLat;
      updateLocation(lng, lat);
    }
    map.on('click', selectPoint);

    return () => {
      map.off('click', selectPoint);
      marker.remove();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [token]);

  if (!token) {
    return <p role="alert">Chưa cấu hình VITE_MAPBOX_TOKEN.</p>;
  }

  return (
    <div
      ref={containerRef}
      className="map-container"
      aria-label="Bản đồ chọn vị trí"
    />
  );
}

export default MapView;
