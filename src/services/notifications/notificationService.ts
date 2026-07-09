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
            const { status: existingStatus, canAskAgain } =
                await Notifications.getPermissionsAsync();
            let finalStatus = existingStatus;

            // 1. wenn bereits erlaubt -> durchwinken
            if (existingStatus === 'granted') {
                return true;
            }

            // 2. wenn wir nochmal fragen dürfen, machen wir das auch!
            if (canAskAgain) {
                const { status } =
                    await Notifications.requestPermissionsAsync();
                finalStatus = status;
            }

            // 3. wenn es jetzt immer noch nicht erlaubt ist oder canAskAgain == false -> abbrechen
            if (finalStatus !== 'granted') {
                return false;
            }

            // Android-Kanäle
            if (Platform.OS === 'android') {
                await Notifications.setNotificationChannelAsync('water', {
                    name: 'Gießen',
                    description: 'Erinnerungen zum Gießen',
                    importance: Notifications.AndroidImportance.HIGH,
                    vibrationPattern: [0, 250, 250, 250],
                    lightColor: '#4CAF50',
                });
                await Notifications.setNotificationChannelAsync('fertilise', {
                    name: 'Düngen',
                    description: 'Erinnerungen zum Düngen',
                    importance: Notifications.AndroidImportance.HIGH,
                    vibrationPattern: [0, 250, 250, 250],
                    lightColor: '#4CAF50',
                });
                await Notifications.setNotificationChannelAsync('repot', {
                    name: 'Umtopfen',
                    description: 'Erinnerungen zum Umtopfen',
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

            // --- TEST MODUS ---
            // True -> Test-Benachrichtigungen 5 Sekunden nach dem Start
            const triggerTestNotificationsNow = false;
            let testDelaySeconds = 30;
            // ------------------

            // 7 Tage im Voraus (iOS-Limit 64 Benachrichtigungen)
            const maxDaysAhead = 7;

            const tasksByDate: Record<
                string,
                { water: number; fertilise: number; repot: number }
            > = {};

            // Initialisiere die nächsten 7 Tage
            for (let i = 0; i < maxDaysAhead; i++) {
                const date = new Date(
                    now.getFullYear(),
                    now.getMonth(),
                    now.getDate() + i,
                );
                // Behebe mögliche Zeitzonen-Probleme bei toISOString durch manuelles Formatieren (hs)
                const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
                tasksByDate[dateStr] = { water: 0, fertilise: 0, repot: 0 };
            }

            const getNextDate = (
                lastDateTs: any,
                days: number,
            ): Date | null => {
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
                return new Date(
                    lastDate.getFullYear(),
                    lastDate.getMonth(),
                    lastDate.getDate() + days,
                );
            };

            for (const plant of plants) {
                if (!plant.Alive) continue;

                const nextWaterDate = getNextDate(
                    plant.Last_watered,
                    plant.Days_until_watering,
                );
                const nextFertiliseDate = getNextDate(
                    plant.Last_fertilised,
                    plant.Days_until_fertilising,
                );
                const nextRepotDate = getNextDate(
                    plant.Last_repotted,
                    plant.Days_until_repotting,
                );

                // Für jeden der nächsten 7 Tage prüfen, ob die Pflanze an diesem Tag fällig ist/wird
                for (let i = 0; i < maxDaysAhead; i++) {
                    const currentDate = new Date(
                        now.getFullYear(),
                        now.getMonth(),
                        now.getDate() + i,
                    );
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

                const scheduleForTime = async (
                    hour: number,
                    type: string,
                    count: number,
                    title: string,
                    body: string,
                ) => {
                    if (count === 0) return;

                    let triggerDate = new Date(year, month - 1, day);
                    triggerDate.setHours(hour, 0, 0, 0);

                    if (
                        triggerTestNotificationsNow &&
                        triggerDate.toDateString() === now.toDateString()
                    ) {
                        if (hour === 20) return;

                        triggerDate = new Date(
                            now.getTime() + testDelaySeconds * 1000,
                        );
                        testDelaySeconds += 5; // Die nächste kommt 5 Sekunden später
                    } else if (triggerDate <= now) {
                        return;
                    }

                    await Notifications.scheduleNotificationAsync({
                        content: {
                            title:
                                triggerTestNotificationsNow &&
                                triggerDate.toDateString() ===
                                    now.toDateString()
                                    ? `[TEST] ${title}`
                                    : title,
                            body,
                            sound: true,
                        },
                        trigger: {
                            type: Notifications.SchedulableTriggerInputTypes
                                .DATE,
                            date: triggerDate,
                            channelId:
                                Platform.OS === 'android' ? type : undefined,
                        },
                    });
                };

                if (counts.water > 0) {
                    const title = 'Zeit zum Gießen!';
                    const body =
                        counts.water === 1
                            ? `1 Pflanze muss heute gegossen werden.`
                            : `${counts.water} Pflanzen müssen heute gegossen werden.`;
                    await scheduleForTime(
                        8,
                        'water',
                        counts.water,
                        title,
                        body,
                    );
                    await scheduleForTime(
                        20,
                        'water',
                        counts.water,
                        title,
                        body,
                    );
                }

                if (counts.fertilise > 0) {
                    const title = 'Zeit zum Düngen!';
                    const body =
                        counts.fertilise === 1
                            ? `1 Pflanze muss heute gedüngt werden.`
                            : `${counts.fertilise} Pflanzen müssen heute gedüngt werden.`;
                    await scheduleForTime(
                        8,
                        'fertilise',
                        counts.fertilise,
                        title,
                        body,
                    );
                    await scheduleForTime(
                        20,
                        'fertilise',
                        counts.fertilise,
                        title,
                        body,
                    );
                }

                if (counts.repot > 0) {
                    const title = 'Zeit zum Umtopfen!';
                    const body =
                        counts.repot === 1
                            ? `1 Pflanze muss heute umgetopft werden.`
                            : `${counts.repot} Pflanzen müssen heute umgetopft werden.`;
                    await scheduleForTime(
                        8,
                        'repot',
                        counts.repot,
                        title,
                        body,
                    );
                    await scheduleForTime(
                        20,
                        'repot',
                        counts.repot,
                        title,
                        body,
                    );
                }
            }
        } catch (error) {
            console.error(
                'Fehler beim Synchronisieren der Benachrichtigungen:',
                error,
            );
        }
    },
};
