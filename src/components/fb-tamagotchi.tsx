import {
  collection,
  doc,
  getFirestore,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
} from '@react-native-firebase/firestore';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';

// Hilfsfunktion, da serverTimestamp() lokal kurzzeitig null sein kann, bevor der Server antwortet
const getMillis = (ts: any) => {
  if (!ts) return Date.now();
  if (typeof ts.toMillis === 'function') return ts.toMillis();
  if (ts.seconds) return ts.seconds * 1000;
  return Date.now();
};

export default function FBTamagotchi() {
  const [data, setData] = useState<any>(null);
  const [docId, setDocId] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const db = getFirestore();
    // Verwenden der neuen Collection 'statemachine-test'
    const q = query(collection(db, 'statemachine-test'), limit(1));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (!snapshot.empty) {
          const docSnap = snapshot.docs[0];
          setData(docSnap.data());
          setDocId(docSnap.id);
        } else {
          setError('Kein Tamagotchi in der Datenbank gefunden.');
        }
      },
      (err) => {
        console.error('Firestore Error:', err);
        setError(err.message);
      },
    );
    return () => unsubscribe();
  }, []);

  // Timer für das minütliche Update im Firestore (simuliert den Zahn der Zeit)
  useEffect(() => {
    if (!docId) return;

    const interval = setInterval(() => {
      setNow(Date.now());
      const db = getFirestore();
      const docRef = doc(db, 'statemachine-test', docId);

      // Verringere Wasser und Dünger um 1 (simulierter Tag pro Minute)
      // Wenn die Werte schon unter 0 sind, ziehe Health ab.
      updateDoc(docRef, {
        Days_until_watering: increment(-1),
        Days_until_fertilising: increment(-1),
      }).catch(console.error);
    }, 60000); // 60.000 ms = 1 Minute

    return () => clearInterval(interval);
  }, [docId]);

  if (error) {
    return (
      <View className="flex-1 bg-neutral-900 justify-center items-center p-4">
        <Text className="text-red-500 font-bold">{error}</Text>
      </View>
    );
  }

  if (!data || !docId) {
    return (
      <View className="flex-1 bg-neutral-900 justify-center items-center p-4">
        <ActivityIndicator size="large" color="#4ade80" />
      </View>
    );
  }

  const name = data.Name || 'Twink';
  const description = data.Description || 'Dein kleiner Pflanzen-Begleiter';
  const level = typeof data.Level === 'number' ? data.Level.toFixed(1) : '1.0';

  // Naive Berechnung der Gesundheit:
  // Basis-Health aus DB, reduziert sich, falls Watering/Fertilising < 0
  let health = Number(data.Health) ?? 100;
  if (data.Days_until_watering < 0) {
    health += data.Days_until_watering * 2; // Zieht z.B. 2 Health pro überfälligem Tag ab
  }
  if (data.Days_until_fertilising < 0) {
    health += data.Days_until_fertilising * 1;
  }
  health = Math.max(0, Math.min(100, health));

  // Fun / Happiness aus last-playtime
  const lastPlaytimeMillis = getMillis(data['last-playtime']);
  const minutesSincePlay = Math.floor((now - lastPlaytimeMillis) / 60000);
  const fun = Math.max(0, Math.min(100, 100 - minutesSincePlay * 3));

  const waterDays = data.Days_until_watering ?? 0;
  const fertilizerDays = data.Days_until_fertilising ?? 0;

  // Stirbt, wenn Gesundheit auf 0 fällt oder das Alive flag false ist
  const isDead = health <= 0 || data.Alive === false;
  const status = isDead ? 'dead' : 'alive';

  const handleWater = () => {
    if (isDead) return;
    const db = getFirestore();
    updateDoc(doc(db, 'statemachine-test', docId), {
      Days_until_watering: 14,
      Health: increment(2), // Leichtes Heilen durch Gießen
      Level: increment(0.1),
    }).catch(console.error);
  };

  const handleFertilise = () => {
    if (isDead) return;
    const db = getFirestore();
    updateDoc(doc(db, 'statemachine-test', docId), {
      Days_until_fertilising: 30,
      Health: increment(5),
      Level: increment(0.2),
    }).catch(console.error);
  };

  const handlePlay = () => {
    if (isDead) return;
    const db = getFirestore();
    updateDoc(doc(db, 'statemachine-test', docId), {
      'last-playtime': serverTimestamp(),
      Level: increment(0.1),
    })
      .then(() => setNow(Date.now()))
      .catch(console.error);
  };

  const handleRepot = () => {
    if (isDead) return;
    const db = getFirestore();
    updateDoc(doc(db, 'statemachine-test', docId), {
      Days_until_repotting: 365,
      Level: increment(0.5), // Gibt viel XP
    }).catch(console.error);
  };

  const handleReset = () => {
    const db = getFirestore();
    updateDoc(doc(db, 'statemachine-test', docId), {
      Health: 100,
      Alive: true,
      Days_until_watering: 14,
      Days_until_fertilising: 30,
      Days_until_repotting: 365,
      Level: 1.0,
      'last-playtime': serverTimestamp(),
    })
      .then(() => setNow(Date.now()))
      .catch(console.error);
  };

  // Prozentwerte für Balken (auf Basis von typischen Maximaltagen)
  const waterPercent = Math.max(0, Math.min(100, (waterDays / 14) * 100));
  const fertPercent = Math.max(0, Math.min(100, (fertilizerDays / 30) * 100));

  return (
    <View className="flex-1 bg-neutral-900 justify-center items-center p-4">
      <View className="bg-neutral-800 p-8 rounded-3xl w-full max-w-sm shadow-xl border border-neutral-700">
        <View className="flex-row justify-between items-end mb-2">
          <Text className="text-3xl font-bold text-white">{name}</Text>
          <Text className="text-emerald-400 font-bold text-lg mb-1">
            Lvl {level}
          </Text>
        </View>
        <Text className="text-neutral-400 mb-6 text-sm italic">
          {description}
        </Text>

        <View className="bg-neutral-900 p-6 rounded-2xl mb-8 items-center border border-neutral-700">
          <Text className="text-6xl mb-4">
            {isDead ? '💀' : fun > 50 && health > 50 ? '🌱' : '🥀'}
          </Text>
          <Text
            className={`text-xl font-bold uppercase tracking-widest ${isDead ? 'text-red-500' : 'text-emerald-400'}`}
          >
            {status}
          </Text>
        </View>

        <View className="flex-col gap-4 mb-8">
          <View>
            <View className="flex-row justify-between mb-1">
              <Text className="text-neutral-400 font-semibold">Gesundheit</Text>
              <Text className="text-white font-bold">
                {Math.round(health)}%
              </Text>
            </View>
            <View className="h-3 w-full bg-neutral-700 rounded-full overflow-hidden">
              <View
                className="h-full bg-red-500"
                style={{ width: `${health}%` }}
              />
            </View>
          </View>

          <View>
            <View className="flex-row justify-between mb-1">
              <Text className="text-neutral-400 font-semibold">Spaß (Fun)</Text>
              <Text className="text-white font-bold">{fun}%</Text>
            </View>
            <View className="h-3 w-full bg-neutral-700 rounded-full overflow-hidden">
              <View
                className="h-full bg-yellow-400"
                style={{ width: `${fun}%` }}
              />
            </View>
          </View>

          <View>
            <View className="flex-row justify-between mb-1">
              <Text className="text-neutral-400 font-semibold">Wasser</Text>
              <Text className="text-white font-bold">{waterDays} Tage</Text>
            </View>
            <View className="h-3 w-full bg-neutral-700 rounded-full overflow-hidden">
              <View
                className="h-full bg-blue-400"
                style={{ width: `${waterPercent}%` }}
              />
            </View>
          </View>

          <View>
            <View className="flex-row justify-between mb-1">
              <Text className="text-neutral-400 font-semibold">Dünger</Text>
              <Text className="text-white font-bold">
                {fertilizerDays} Tage
              </Text>
            </View>
            <View className="h-3 w-full bg-neutral-700 rounded-full overflow-hidden">
              <View
                className="h-full bg-green-500"
                style={{ width: `${fertPercent}%` }}
              />
            </View>
          </View>
        </View>

        <View className="flex-row flex-wrap gap-3 justify-center">
          <TouchableOpacity
            className={`flex-1 min-w-[45%] py-3 px-4 rounded-xl items-center ${isDead ? 'bg-neutral-700' : 'bg-blue-500/20 border border-blue-500/50'}`}
            onPress={handleWater}
            disabled={isDead}
          >
            <Text
              className={`font-bold ${isDead ? 'text-neutral-500' : 'text-blue-400'}`}
            >
              💧 Gießen
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className={`flex-1 min-w-[45%] py-3 px-4 rounded-xl items-center ${isDead ? 'bg-neutral-700' : 'bg-green-500/20 border border-green-500/50'}`}
            onPress={handleFertilise}
            disabled={isDead}
          >
            <Text
              className={`font-bold ${isDead ? 'text-neutral-500' : 'text-green-400'}`}
            >
              🍎 Düngen
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className={`flex-1 min-w-[45%] py-3 px-4 rounded-xl items-center ${isDead ? 'bg-neutral-700' : 'bg-yellow-500/20 border border-yellow-500/50'}`}
            onPress={handlePlay}
            disabled={isDead}
          >
            <Text
              className={`font-bold ${isDead ? 'text-neutral-500' : 'text-yellow-400'}`}
            >
              ⚽ Spielen
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className={`flex-1 min-w-[45%] py-3 px-4 rounded-xl items-center ${isDead ? 'bg-neutral-700' : 'bg-amber-700/20 border border-amber-700/50'}`}
            onPress={handleRepot}
            disabled={isDead}
          >
            <Text
              className={`font-bold ${isDead ? 'text-neutral-500' : 'text-amber-500'}`}
            >
              🪴 Umtopfen
            </Text>
          </TouchableOpacity>
        </View>

        {isDead && (
          <TouchableOpacity
            className="w-full mt-4 py-4 rounded-xl items-center bg-white"
            onPress={handleReset}
          >
            <Text className="font-bold text-neutral-900 text-lg">
              Neues Leben einhauchen
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
