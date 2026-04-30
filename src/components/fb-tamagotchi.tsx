import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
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
  runTransaction,
} from '@react-native-firebase/firestore';

interface FBTamagotchiProps {
  plantId?: string;
}

export default function FBTamagotchi({ plantId }: FBTamagotchiProps) {
  const [data, setData] = useState<any>(null);
  const [docId, setDocId] = useState<string | null>(null);
  const [now, setNow] = useState<number>(Date.now());
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const db = getFirestore();
    const q = query(collection(db, 'statemachine-test'), limit(1));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (!snapshot.empty) {
          const docSnap = snapshot.docs[0];
          setData(docSnap.data());
          setDocId(docSnap.id);
          setIsLoading(false);
        } else {
          setError('Kein Tamagotchi in der Datenbank gefunden.');
          setIsLoading(false);
        }
      },
      (err) => {
        console.error('Firestore Error:', err);
        setError(err.message);
        setIsLoading(false);
      },
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!docId) return;
    const interval = setInterval(() => {
      setNow(Date.now());
      const db = getFirestore();
      const docRef = doc(db, 'statemachine-test', docId);
      updateDoc(docRef, {
        Days_until_watering: increment(-1),
        Days_until_fertilising: increment(-1),
      }).catch(console.error);
    }, 60000);
    return () => clearInterval(interval);
  }, [docId]);

  const handleWater = async () => {
    if (!docId || !data) return;
    if (data.Days_until_watering > 0) {
      Alert.alert('Info', 'Diese Pflanze muss noch nicht gegossen werden.');
      return;
    }
    const db = getFirestore();
    const docRef = doc(db, 'statemachine-test', docId);
    try {
      await runTransaction(db, async (transaction) => {
        const plantDoc = await transaction.get(docRef);
        if (!plantDoc.exists()) throw new Error('Pflanze nicht gefunden');
        transaction.update(docRef, {
          Days_until_watering: 14,
          Health: increment(5),
          Level: increment(0.1),
          lastWateredAt: serverTimestamp(),
        });
      });
    } catch (error: any) {
      console.error('Gießen fehlgeschlagen:', error);
      Alert.alert('Fehler', error.message);
    }
  };

  const handleFertilise = async () => {
    if (!docId || !data) return;
    if (data.Days_until_fertilising > 0) {
      Alert.alert('Info', 'Diese Pflanze muss noch nicht gedüngt werden.');
      return;
    }
    const db = getFirestore();
    const docRef = doc(db, 'statemachine-test', docId);
    try {
      await runTransaction(db, async (transaction) => {
        const plantDoc = await transaction.get(docRef);
        if (!plantDoc.exists()) throw new Error('Pflanze nicht gefunden');
        transaction.update(docRef, {
          Days_until_fertilising: 30,
          Health: increment(10),
          Level: increment(0.2),
          lastFertilisedAt: serverTimestamp(),
        });
      });
    } catch (error: any) {
      console.error('Düngen fehlgeschlagen:', error);
      Alert.alert('Fehler', error.message);
    }
  };

  const handlePlay = async () => {
    if (!docId || !data) return;
    const db = getFirestore();
    updateDoc(doc(db, 'statemachine-test', docId), {
      'last-playtime': serverTimestamp(),
      Level: increment(0.1),
    }).catch((error) => {
      console.error('Spielen fehlgeschlagen:', error);
      Alert.alert('Fehler', 'Etwas ist schiefgelaufen.');
    });
  };

  const handleRepot = async () => {
    if (!docId || !data) return;
    const db = getFirestore();
    updateDoc(doc(db, 'statemachine-test', docId), {
      Days_until_repotting: 365,
      Level: increment(0.5),
    }).catch((error) => {
      console.error('Umtopfen fehlgeschlagen:', error);
      Alert.alert('Fehler', 'Etwas ist schiefgelaufen.');
    });
  };

  const handleReset = async () => {
    if (!docId) return;
    const db = getFirestore();
    updateDoc(doc(db, 'statemachine-test', docId), {
      Health: 100,
      Alive: true,
      Days_until_watering: 14,
      Days_until_fertilising: 30,
      Days_until_repotting: 365,
      Level: 1.0,
      'last-playtime': serverTimestamp(),
    }).catch((error) => {
      console.error('Neu starten fehlgeschlagen:', error);
      Alert.alert('Fehler', 'Etwas ist schiefgelaufen.');
    });
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#7FB069" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (!data) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Keine Pflanzendaten verfügbar.</Text>
      </View>
    );
  }

  const name = data.Name || 'Lonk';
  const level = typeof data.Level === 'number' ? data.Level.toFixed(1) : '1.0';

  let health = Number(data.Health) ?? 100;
  if (data.Days_until_watering < 0) health += data.Days_until_watering * 2;
  if (data.Days_until_fertilising < 0)
    health += data.Days_until_fertilising * 1;
  health = Math.max(0, Math.min(100, health));

  const isDead = health <= 0 || data.Alive === false;
  const isThirsty = data.Days_until_watering <= 0;
  const isHungry = data.Days_until_fertilising <= 0;
  const isSick = health < 30;

  let moodText = 'Glücklich';
  if (isDead) moodText = 'Tot';
  else if (isSick) moodText = 'Krank';
  else if (isThirsty) moodText = 'Durstig';
  else if (isHungry) moodText = 'Hungrig';

  const thirstPercent = Math.max(
    0,
    Math.min(100, (data.Days_until_watering / 14) * 100),
  );
  const hungerPercent = Math.max(
    0,
    Math.min(100, (data.Days_until_fertilising / 30) * 100),
  );
  const experiencePercent = Math.min(100, (data.Level % 1) * 100);

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>LeafLink</Text>
      </View>

      <View style={styles.plantContainer}>
        <Text style={styles.plantEmoji}>🌿</Text>
        <Text style={styles.plantName}>{name}</Text>
        <Text style={styles.plantStatus}>
          {moodText} • Lvl {level}
        </Text>
      </View>

      <View style={styles.progressContainer}>
        <View style={styles.progressItem}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressIcon}>💧</Text>
            <Text style={styles.progressLabel}>Durst</Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[styles.progressFill, { width: `${thirstPercent}%` }]}
            />
          </View>
        </View>

        <View style={styles.progressItem}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressIcon}>🍎</Text>
            <Text style={styles.progressLabel}>Hunger</Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[styles.progressFill, { width: `${hungerPercent}%` }]}
            />
          </View>
        </View>

        <View style={styles.progressItem}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressIcon}>⭐</Text>
            <Text style={styles.progressLabel}>Erfahrung</Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[styles.progressFill, { width: `${experiencePercent}%` }]}
            />
          </View>
        </View>
      </View>

      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleWater}
          disabled={isDead}
        >
          <Text style={styles.actionButtonText}>❤️ Streicheln</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handlePlay}
          disabled={isDead}
        >
          <Text style={styles.actionButtonText}>▶️ Spielen</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.careContainer}>
        <TouchableOpacity style={styles.careTab}>
          <Text style={styles.careTabText}>Pflège</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.careTab}>
          <Text style={styles.careTabText}>Licht</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.careTab}>
          <Text style={styles.careTabText}>Krankheiten</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.careInfoContainer}>
        <View style={styles.careInfoHeader}>
          <Text style={styles.careInfoIcon}>🌱</Text>
          <Text style={styles.careInfoTitle}>Krankheiten & Schädlinge</Text>
        </View>
        <View style={styles.careInfoContent}>
          <Text style={styles.careInfoCheckIcon}>✅</Text>
          <Text style={styles.careInfoText}>Alles gesund</Text>
          <Text style={styles.careInfoSubtext}>
            Keine Krankheiten erfasst. Über "Hinzufügen" kannst du eine
            eintragen.
          </Text>
        </View>
      </View>

      <View style={styles.careReminders}>
        <View style={styles.reminderItem}>
          <Text style={styles.reminderIcon}>📅</Text>
          <View style={styles.reminderTextContainer}>
            <Text style={styles.reminderTitle}>Alter</Text>
            <Text style={styles.reminderSubtitle}>1 Tag</Text>
          </View>
        </View>

        <View style={styles.reminderItem}>
          <Text style={styles.reminderIcon}>💦</Text>
          <View style={styles.reminderTextContainer}>
            <Text style={styles.reminderTitle}>Gegossen</Text>
            <Text style={styles.reminderSubtitle}>vor 9 Tagen</Text>
          </View>
        </View>

        <View style={styles.reminderItem}>
          <Text style={styles.reminderIcon}>🌿</Text>
          <View style={styles.reminderTextContainer}>
            <Text style={styles.reminderTitle}>Gedüngt</Text>
            <Text style={styles.reminderSubtitle}>vor 1 Stunde</Text>
          </View>
        </View>
      </View>

      <View style={styles.potContainer}>
        <Text style={styles.potTitle}>Hut wählen</Text>
        <View style={styles.potOptions}>
          <View style={styles.potOption}>
            <View style={styles.potOptionImage}>
              <Text>🟩</Text>
            </View>
            <Text style={styles.potOptionText}>Kein Hut</Text>
          </View>
          <View style={styles.potOption}>
            <View style={styles.potOptionImage}>
              <Text>🌸</Text>
            </View>
            <Text style={styles.potOptionText}>Blütenblatt</Text>
          </View>
          <View style={styles.potOption}>
            <View style={styles.potOptionImage}>
              <Text>🌸</Text>
            </View>
            <Text style={styles.potOptionText}>Blütenblatt</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#A8E6A3',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  scrollContainer: {
    backgroundColor: '#A8E6A3',
    padding: 16,
    paddingBottom: 80,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2D5A3D',
  },
  plantContainer: {
    backgroundColor: '#7FB069',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  plantEmoji: {
    fontSize: 100,
    marginBottom: 8,
  },
  plantName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  plantStatus: {
    fontSize: 16,
    color: '#FFFFFF',
  },
  progressContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  progressItem: {
    marginBottom: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  progressIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  progressLabel: {
    fontSize: 16,
    color: '#374151',
  },
  progressBar: {
    height: 12,
    backgroundColor: '#E5E7EB',
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#A8E6A3',
    borderRadius: 6,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 16,
  },
  actionButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#7FB069',
  },
  careContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  careTab: {
    flex: 1,
    backgroundColor: '#A8E6A3',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  careTabText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  careInfoContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  careInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  careInfoIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  careInfoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D5A3D',
  },
  careInfoContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  careInfoCheckIcon: {
    fontSize: 20,
    marginRight: 8,
    color: '#10B981',
  },
  careInfoText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2D5A3D',
    marginRight: 8,
  },
  careInfoSubtext: {
    fontSize: 14,
    color: '#6B7280',
    flex: 1,
  },
  careReminders: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  reminderItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  reminderIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  reminderTextContainer: {
    flex: 1,
  },
  reminderTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2D5A3D',
  },
  reminderSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  potContainer: {
    marginBottom: 16,
  },
  potTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D5A3D',
    marginBottom: 12,
  },
  potOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  potOption: {
    alignItems: 'center',
    flex: 1,
  },
  potOptionImage: {
    backgroundColor: '#7FB069',
    borderRadius: 12,
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    fontSize: 30,
  },
  potOptionText: {
    fontSize: 14,
    color: '#2D5A3D',
    textAlign: 'center',
  },
  navBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  navItem: {
    alignItems: 'center',
  },
  navIcon: {
    fontSize: 24,
    color: '#7FB069',
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    textAlign: 'center',
  },
});
