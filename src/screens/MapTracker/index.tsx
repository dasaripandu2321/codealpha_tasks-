import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, Alert, StyleSheet, Dimensions } from 'react-native';
import MapView, { Polyline, Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../theme/ThemeContext';
import { useStore } from '../../store';
import { caloriesFromSteps } from '../../core/engines/HealthCalculator';

interface Coord { latitude: number; longitude: number; }

function haversineKm(a: Coord, b: Coord): number {
  const R = 6371;
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;
  const dLon = ((b.longitude - a.longitude) * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos((a.latitude * Math.PI) / 180) * Math.cos((b.latitude * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function formatTime(sec: number) {
  const m = Math.floor(sec / 60).toString().padStart(2, '0');
  const s = (sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export function MapTrackerScreen() {
  const { theme: t } = useTheme();
  const { user } = useStore();
  const [tracking, setTracking]   = useState(false);
  const [route, setRoute]         = useState<Coord[]>([]);
  const [current, setCurrent]     = useState<Coord | null>(null);
  const [distanceKm, setDistance] = useState(0);
  const [elapsed, setElapsed]     = useState(0);
  const mapRef = useRef<MapView>(null);
  const locationSub = useRef<Location.LocationSubscription | null>(null);
  const timerRef    = useRef<ReturnType<typeof setInterval> | null>(null);

  const weightKg = user?.weightKg ?? 70;
  const steps    = Math.round(distanceKm * 1280);
  const calories = caloriesFromSteps(steps, weightKg);
  const pace     = distanceKm > 0 && elapsed > 0 ? (elapsed / 60 / distanceKm).toFixed(1) : '--';

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Location access is needed for map tracking.');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const coord = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
      setCurrent(coord);
    })();
    return () => stopTracking();
  }, []);

  async function startTracking() {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Enable location access in Settings.');
      return;
    }
    setRoute([]); setDistance(0); setElapsed(0);
    setTracking(true);

    locationSub.current = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 3, timeInterval: 1500 },
      (loc) => {
        const coord = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
        setCurrent(coord);
        setRoute((prev) => {
          if (prev.length > 0) {
            const added = haversineKm(prev[prev.length - 1], coord);
            setDistance((d) => d + added);
          }
          return [...prev, coord];
        });
        // Auto-follow user
        mapRef.current?.animateToRegion({ ...coord, latitudeDelta: 0.003, longitudeDelta: 0.003 }, 500);
      }
    );

    timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
  }

  function stopTracking() {
    locationSub.current?.remove();
    if (timerRef.current) clearInterval(timerRef.current);
    setTracking(false);
    if (distanceKm > 0.01) {
      Alert.alert('Route Saved! 🗺️', `Distance: ${distanceKm.toFixed(2)} km\nTime: ${formatTime(elapsed)}\nCalories: ${calories.toFixed(0)} kcal`);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#000' }}>
      <View style={{ flex: 1 }}>
        {current ? (
          <MapView
            ref={mapRef}
            provider={PROVIDER_GOOGLE}
            style={StyleSheet.absoluteFillObject}
            initialRegion={{ ...current, latitudeDelta: 0.003, longitudeDelta: 0.003 }}
            showsUserLocation
            showsMyLocationButton
            showsCompass
            mapType="standard"
            zoomEnabled
            rotateEnabled
            pitchEnabled
          >
            {route.length > 1 && (
              <Polyline
                coordinates={route}
                strokeColor="#7C6FFF"
                strokeWidth={6}
                lineCap="round"
                lineJoin="round"
              />
            )}
            {route.length > 0 && (
              <Marker coordinate={route[0]} title="Start" pinColor="#06D6A0" />
            )}
          </MapView>
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#000' }}>
            <Text style={{ color: '#fff', fontSize: 16, marginBottom: 8 }}>📍</Text>
            <Text style={{ color: '#aaa', fontSize: 14 }}>Getting your location…</Text>
          </View>
        )}

        {/* Stats overlay */}
        <View style={{ position: 'absolute', top: 60, left: 16, right: 16 }}>
          <LinearGradient colors={['rgba(0,0,0,0.85)', 'rgba(0,0,0,0.75)']} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }}
            style={{ borderRadius: 20, padding: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
              {[
                { label: 'Distance', value: `${distanceKm.toFixed(2)} km`, icon: '📏' },
                { label: 'Time',     value: formatTime(elapsed), icon: '⏱️' },
                { label: 'Calories', value: `${calories.toFixed(0)} kcal`, icon: '🔥' },
                { label: 'Pace',     value: `${pace} min/km`, icon: '⚡' },
              ].map(({ label, value, icon }) => (
                <View key={label} style={{ alignItems: 'center' }}>
                  <Text style={{ fontSize: 16, marginBottom: 2 }}>{icon}</Text>
                  <Text style={{ color: '#fff', fontSize: 16, fontWeight: '900' }}>{value}</Text>
                  <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 10, marginTop: 2, textTransform: 'uppercase' }}>{label}</Text>
                </View>
              ))}
            </View>
          </LinearGradient>
        </View>

        {/* Start/Stop button */}
        <View style={{ position: 'absolute', bottom: 40, left: 24, right: 24 }}>
          <TouchableOpacity onPress={tracking ? stopTracking : startTracking} activeOpacity={0.85}
            style={{ borderRadius: 20, overflow: 'hidden', elevation: 12, shadowColor: tracking ? '#FF6B9D' : '#7C6FFF', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.6, shadowRadius: 16 }}>
            <LinearGradient
              colors={tracking ? ['#FF6B9D', '#FF4444'] : ['#7C6FFF', '#4CC9F0']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={{ padding: 20, alignItems: 'center' }}>
              <Text style={{ color: '#fff', fontSize: 18, fontWeight: '900' }}>
                {tracking ? '⏹  Stop & Save Route' : '▶  Start Route Tracking'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
