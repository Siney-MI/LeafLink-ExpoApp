import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Plant } from '../../database/types/Plants';

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
    }),
});

export const NotificationService = {
    async requestPermissionsAndRegister(): Promise<boolean> {
        try {
            const { status: existingStatus } = await Notifications.getPermissionsAsync();
            let finalStatus = existingStatus;

            if (existingStatus !== 'granted') {
                const { status } = await Notifications.requestPermissionsAsync();
                finalStatus = status;
            }

            if (finalStatus !== 'granted') return false;

            // Android-Kanal
            if (Platform.OS === 'android') {
                await Notifications.setNotificationChannelAsync('watering-reminders', {
                    name: 'Erinnerungen',
                    description: 'Erinnerungen zur Pflanzenpflege',
                    importance: Notifications.AndroidImportance.HIGH,
                    vibrationPattern: [0, 250, 250, 250],
                    lightColor: '#4CAF50',
                });
            }

            return true;
        } catch (error) {
            console.error('Fehler bei Notification-Registrierung:', error);
            return false;
        }
    },

    async syncPlantNotifications(plants: Plant[]): Promise<void> {
        try {
            // Alle alten Benachrichtigungen löschen
            await Notifications.cancelAllScheduledNotificationsAsync();

            const now = new Date();
            // Wir planen für die nächsten 7 Tage im Voraus (um das iOS-Limit von 64 Benachrichtigungen nicht zu überschreiten)
            const maxDaysAhead = 7;
            
            const tasksByDate: Record<string, { water: number, fertilise: number, repot: number }> = {};

            // Initialisiere die nächsten 7 Tage
            for (let i = 0; i < maxDaysAhead; i++) {
                const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
                // Behebe mögliche Zeitzonen-Probleme bei toISOString durch manuelles Formatieren
                const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
                tasksByDate[dateStr] = { water: 0, fertilise: 0, repot: 0 };
            }

            const getNextDate = (lastDateTs: any, days: number): Date | null => {
                if (!lastDateTs || !days || days <= 0) return null;
                let lastDate = new Date();
                if (typeof lastDateTs.toDate === 'function') {
                    lastDate = lastDateTs.toDate();
                } else if (lastDateTs.seconds) {
                    lastDate = new Date(lastDateTs.seconds * 1000);
                } else {
                    lastDate = new Date(lastDateTs);
                }
                // Wir setzen die Uhrzeit auf 00:00, um nur Tage zu vergleichen
                return new Date(lastDate.getFullYear(), lastDate.getMonth(), lastDate.getDate() + days);
            };

            for (const plant of plants) {
                if (!plant.Alive) continue;

                const nextWaterDate = getNextDate(plant.Last_watered, plant.Days_until_watering);
                const nextFertiliseDate = getNextDate(plant.Last_fertilised, plant.Days_until_fertilising);
                const nextRepotDate = getNextDate(plant.Last_repotted, plant.Days_until_repotting);

                // Für jeden der nächsten 7 Tage prüfen, ob die Pflanze an diesem Tag fällig/überfällig ist
                for (let i = 0; i < maxDaysAhead; i++) {
                    const currentDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
                    const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;

                    if (nextWaterDate && nextWaterDate <= currentDate) {
                        tasksByDate[dateStr].water++;
                    }
                    if (nextFertiliseDate && nextFertiliseDate <= currentDate) {
                        tasksByDate[dateStr].fertilise++;
                    }
                    if (nextRepotDate && nextRepotDate <= currentDate) {
                        tasksByDate[dateStr].repot++;
                    }
                }
            }

            for (const [dateStr, counts] of Object.entries(tasksByDate)) {
                const [year, month, day] = dateStr.split('-').map(Number);
                
                const scheduleForTime = async (hour: number, type: string, count: number, title: string, body: string) => {
                    if (count === 0) return;
                    
                    const triggerDate = new Date(year, month - 1, day);
                    triggerDate.setHours(hour, 0, 0, 0);
                    
                    if (triggerDate <= now) {
                        return; // Zeit bereits vergangen, keine Benachrichtigung in der Vergangenheit planen
                    }

                    await Notifications.scheduleNotificationAsync({
                        content: {
                            title,
                            body,
                            sound: true,
                        },
                        trigger: {
                            type: Notifications.SchedulableTriggerInputTypes.DATE,
                            date: triggerDate,
                        },
                    });
                };

                if (counts.water > 0) {
                    const title = 'Zeit zum Gießen!';
                    const body = counts.water === 1 ? `1 Pflanze muss heute gegossen werden.` : `${counts.water} Pflanzen müssen heute gegossen werden.`;
                    await scheduleForTime(8, 'water', counts.water, title, body);
                    await scheduleForTime(20, 'water', counts.water, title, body);
                }

                if (counts.fertilise > 0) {
                    const title = 'Zeit zum Düngen!';
                    const body = counts.fertilise === 1 ? `1 Pflanze muss heute gedüngt werden.` : `${counts.fertilise} Pflanzen müssen heute gedüngt werden.`;
                    await scheduleForTime(8, 'fertilise', counts.fertilise, title, body);
                    await scheduleForTime(20, 'fertilise', counts.fertilise, title, body);
                }

                if (counts.repot > 0) {
                    const title = 'Zeit zum Umtopfen!';
                    const body = counts.repot === 1 ? `1 Pflanze muss heute umgetopft werden.` : `${counts.repot} Pflanzen müssen heute umgetopft werden.`;
                    await scheduleForTime(8, 'repot', counts.repot, title, body);
                    await scheduleForTime(20, 'repot', counts.repot, title, body);
                }
            }
        } catch (error) {
            console.error('Fehler beim Synchronisieren der Benachrichtigungen:', error);
        }
    },
};
