import { Link } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    Dimensions,
    Image,
    Modal,
    PanResponder,
    Pressable,
    StyleSheet,
    View,
} from 'react-native';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { colors } from '../../constants/colors';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const BOTTOM_MARGIN = SCREEN_HEIGHT * 0.255; // Dynamischer Bodenabstand basierend auf Bildschirmgröße

const assets = {
    cannon: require('../../../assets/images/spaceInvaders/cannon.png'),
    enemy: require('../../../assets/images/spaceInvaders/enemy1.png'),
    laser: require('../../../assets/images/spaceInvaders/laser.png'),
    ground: require('../../../assets/images/spaceInvaders/ground.png'),
};

// Upgrade Typen
type Upgrade = {
    id: string;
    name: string;
    description: string;
    effect: () => void;
};

// Spielerfigur mit Asset
const Player = ({ x, y, ...panHandlers }: { x: number; y: number }) => (
    <View
        style={[
            styles.playerHitbox,
            { left: x - 100, top: y - 100 }, // Zentriert die Hitbox um die Kanone
        ]}
        {...panHandlers}
    >
        <Image source={assets.cannon} style={styles.player} />
    </View>
);

// Lebenspunkte
const LifeIndicator = ({ lives }: { lives: number }) => (
    <View style={styles.livesContainer}>
        {Array.from({ length: 10 }).map((_, i) => (
            <View
                key={i}
                style={[
                    styles.life,
                    {
                        backgroundColor:
                            i < lives ? colors.green.success300 : 'gray',
                    },
                ]}
            />
        ))}
    </View>
);

// Fortschrittsleiste für Upgrades
const ProgressBar = ({
    progress,
    requiredKills,
}: {
    progress: number;
    requiredKills: number;
}) => {
    const percentage = (progress / requiredKills) * 100;
    return (
        <View style={styles.progressBarContainer}>
            <View style={[styles.progressBar, { width: `${percentage}%` }]} />
        </View>
    );
};

// Upgrade-Modal
const UpgradeModal = ({
    visible,
    upgrades,
    onSelectUpgrade,
}: {
    visible: boolean;
    upgrades: Upgrade[];
    onSelectUpgrade: (upgrade: Upgrade) => void;
}) => (
    <Modal
        visible={visible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => {}}
    >
        <ThemedView style={styles.modalContainer}>
            <ThemedView style={styles.upgradeModalContent}>
                <ThemedText style={styles.upgradeTitle}>
                    Wähle ein Upgrade
                </ThemedText>
                <View style={styles.upgradesContainer}>
                    {upgrades.map((upgrade, index) => (
                        <Pressable
                            key={index}
                            onPress={() => onSelectUpgrade(upgrade)}
                            style={styles.upgradeButton}
                        >
                            <ThemedText style={styles.upgradeName}>
                                {upgrade.name}
                            </ThemedText>
                            <ThemedText style={styles.upgradeDescription}>
                                {upgrade.description}
                            </ThemedText>
                        </Pressable>
                    ))}
                </View>
            </ThemedView>
        </ThemedView>
    </Modal>
);

const GameOverModal = ({
    visible,
    onRestart,
    onBackToGames,
}: {
    visible: boolean;
    onRestart: () => void;
    onBackToGames: () => void;
}) => (
    <Modal
        visible={visible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => {}}
    >
        <ThemedView style={styles.modalContainer}>
            <ThemedView style={styles.modalContent}>
                <ThemedText style={styles.gameOverText}>GAME OVER</ThemedText>

                <View style={styles.buttonContainer}>
                    <Pressable onPress={onRestart} style={styles.restartButton}>
                        <ThemedText style={styles.buttonText}>
                            Neustart
                        </ThemedText>
                    </Pressable>

                    <Link href="/games" asChild>
                        <Pressable
                            onPress={onBackToGames}
                            style={styles.backButton}
                        >
                            <ThemedText style={styles.buttonText}>
                                Zurück zur Übersicht
                            </ThemedText>
                        </Pressable>
                    </Link>
                </View>
            </ThemedView>
        </ThemedView>
    </Modal>
);

export default function SpaceInvadersScreen() {
    // Position des Spielers (Tamagotchi)
    const [playerPosition, setPlayerPosition] = useState({
        x: SCREEN_WIDTH / 2 - 25,
        y: SCREEN_HEIGHT - BOTTOM_MARGIN - 10,
    });
    const playerPositionRef = React.useRef(playerPosition);

    useEffect(() => {
        playerPositionRef.current = playerPosition;
    }, [playerPosition]);

    const [meteorites, setMeteorites] = useState<
        { x: number; y: number; speed: number }[]
    >([]);
    const [lasers, setLasers] = useState<{ x: number; y: number }[]>([]);
    const [lives, setLives] = useState<number>(10);
    const [gameOver, setGameOver] = useState<boolean>(false);
    const [difficultyLevel, setDifficultyLevel] = useState<number>(0);
    const [progress, setProgress] = useState<number>(0);
    const [requiredKills, setRequiredKills] = useState<number>(10);
    const [level, setLevel] = useState<number>(1);
    const [showUpgradeModal, setShowUpgradeModal] = useState<boolean>(false);
    const [availableUpgrades, setAvailableUpgrades] = useState<Upgrade[]>([]);
    const [shootInterval, setShootInterval] = useState<number>(1500); // Standard: 1500ms

    // PanResponder für Touch-Steuerung
    const panResponder = PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderMove: (_, gestureState) => {
            const newX = playerPosition.x + gestureState.dx;
            setPlayerPosition({
                x: Math.max(0, Math.min(newX, SCREEN_WIDTH - 50)),
                y: playerPosition.y,
            });
        },
    });

    // Interval Referenzen für Pause Funktion
    const spawnIntervalRef = useRef<number | null>(null);
    const moveIntervalRef = useRef<number | null>(null);
    const shootIntervalRef = useRef<number | null>(null);
    const laserMoveIntervalRef = useRef<number | null>(null);
    const collisionIntervalRef = useRef<number | null>(null);
    const difficultyIntervalRef = useRef<number | null>(null);
    const difficultySpawnRef = useRef<number | null>(null);

    // Upgrade-Effekte definieren
    const applyUpgrade = (upgradeId: string) => {
        switch (upgradeId) {
            case 'fireRate':
                setShootInterval((prev) => {
                    const newInterval = Math.max(600, prev - 200);
                    console.log(
                        'Aktuelles Schussintervall:',
                        newInterval,
                        'ms',
                    );

                    return newInterval;
                });
                break;
            default:
                break;
        }
    };

    // Upgrade-Auswahl
    const handleSelectUpgrade = (upgrade: Upgrade) => {
        applyUpgrade(upgrade.id);
        setShowUpgradeModal(false);
        resumeGame();
    };

    // Upgrade-Modal öffnen
    const openUpgradeModal = () => {
        pauseGame();
        setShowUpgradeModal(true);
        // 3 Upgrades für das aktuelle Level generieren
        const upgrades: Upgrade[] = [
            {
                id: 'fireRate',
                name: 'Schnellere Schussrate',
                description: 'Verringert den Abstand zwischen den Schüssen',
                effect: () => applyUpgrade('fireRate'),
            },
            {
                id: 'placeholder1',
                name: 'Upgrade 2',
                description: 'Platzhalter für ein zukünftiges Upgrade',
                effect: () => {},
            },
            {
                id: 'placeholder2',
                name: 'Upgrade 3',
                description: 'Platzhalter für ein zukünftiges Upgrade',
                effect: () => {},
            },
        ];
        setAvailableUpgrades(upgrades);
    };

    // Fortschritt aktualisieren
    const incrementProgress = () => {
        setProgress((prev) => {
            const newProgress = prev + 1;
            if (newProgress >= requiredKills) {
                // Level-Up!
                setLevel((prevLevel) => {
                    const newLevel = prevLevel + 1;
                    setRequiredKills(newLevel + 9); // 10, 12, 15, 18, ... (10 + 2 + 0, 10 + 2 + 1, 10 + 2 + 2, ...)
                    setProgress(0);
                    openUpgradeModal();
                    return newLevel;
                });
                return 0;
            }
            return newProgress;
        });
    };

    //Pause / Fortsetzen Logik
    const pauseGame = () => {
        spawnIntervalRef.current &&
            clearInterval(spawnIntervalRef.current as number);
        moveIntervalRef.current &&
            clearInterval(moveIntervalRef.current as number);
        shootIntervalRef.current &&
            clearInterval(shootIntervalRef.current as number);
        laserMoveIntervalRef.current &&
            clearInterval(laserMoveIntervalRef.current as number);
        collisionIntervalRef.current &&
            clearInterval(collisionIntervalRef.current as number);
        difficultyIntervalRef.current &&
            clearInterval(difficultyIntervalRef.current as number);
        difficultySpawnRef.current &&
            clearInterval(difficultySpawnRef.current as number);
    };

    const resumeGame = () => {
        // Startet alle Intervals neu
        startSpawnInterval();
        startMoveInterval();
        startShootInterval();
        startLaserMoveInterval();
        startCollisionInterval();
    };

    // Neustart Logik
    const restartGame = () => {
        pauseGame();
        setLives(10);
        setMeteorites([]);
        setLasers([]);
        setGameOver(false);
        setDifficultyLevel(0);
        setProgress(0);
        setLevel(1);
        setRequiredKills(10);
        setShootInterval(2000);
        resumeGame();
    };

    // METEORITEN SPAWN LOGIK
    const startSpawnInterval = () => {
        spawnIntervalRef.current = window.setInterval(() => {
            const randomX = 30 + Math.random() * (SCREEN_WIDTH - 100);
            setMeteorites((prev) => [
                ...prev,
                { x: randomX, y: -20, speed: 2 + Math.random() * 2 },
            ]);
        }, 2000) as unknown as number;
    };

    useEffect(() => {
        startSpawnInterval();
        return () => {
            if (spawnIntervalRef.current)
                clearInterval(spawnIntervalRef.current);
        };
    }, []);

    // METEORITEN BEWEGUNGSLOGIK und KOLLISIONSLOGIK MIT BODEN
    const startMoveInterval = () => {
        moveIntervalRef.current = window.setInterval(() => {
            setMeteorites((prev) => {
                return prev
                    .map((m) => ({ ...m, y: m.y + m.speed }))
                    .filter((m) => {
                        if (m.y + 70 >= SCREEN_HEIGHT - 170) {
                            setLives((prevLives) => {
                                const newLives = Math.max(0, prevLives - 1);
                                if (newLives === 0) {
                                    setGameOver(true);
                                    pauseGame();
                                }
                                return newLives;
                            });
                            return false;
                        }
                        return true;
                    });
            });
        }, 30) as unknown as number;
    };

    useEffect(() => {
        startMoveInterval();
        return () => {
            if (moveIntervalRef.current) clearInterval(moveIntervalRef.current);
        };
    }, []);

    // SCHWIERIGKEITSANPASSUNG
    const startDifficultyInterval = () => {
        // Altes Difficulty-Intervall löschen (falls vorhanden)
        if (difficultyIntervalRef.current) {
            clearInterval(difficultyIntervalRef.current);
        }
        // Altes Spawn-Intervall löschen (falls vorhanden)
        if (difficultySpawnRef.current) {
            clearInterval(difficultySpawnRef.current);
        }

        // Neues Difficulty-Intervall starten
        difficultyIntervalRef.current = window.setInterval(() => {
            setDifficultyLevel((prev) => {
                const newLevel = prev + 1;
                console.log('[DEBUG] Difficulty-Level erhöht auf:', newLevel);

                // Neues Spawn-Intervall berechnen (mindestens 500ms)
                const newSpawnInterval = Math.max(500, 2000 - 100 * newLevel);
                console.log(
                    '[DEBUG] Neues Spawn-Intervall:',
                    newSpawnInterval,
                    'ms',
                );

                // Altes Spawn-Intervall löschen
                if (difficultySpawnRef.current) {
                    clearInterval(difficultySpawnRef.current);
                }

                // Neues Spawn-Intervall starten
                difficultySpawnRef.current = window.setInterval(() => {
                    const randomX = 30 + Math.random() * (SCREEN_WIDTH - 100);
                    setMeteorites((prev) => [
                        ...prev,
                        { x: randomX, y: -20, speed: 2 + Math.random() * 5 },
                    ]);
                    console.log(
                        '[DEBUG] Neuer Meteorit gespawnt (Difficulty-Level:',
                        newLevel,
                        ')',
                    );
                }, newSpawnInterval) as unknown as number;

                return newLevel;
            });
        }, 20000) as unknown as number;
    };

    useEffect(() => {
        startDifficultyInterval();
        return () => {
            if (difficultyIntervalRef.current)
                clearInterval(difficultyIntervalRef.current);
        };
    }, []);

    // LASER AUTO SHOOT
    const startShootInterval = () => {
        // Altes Intervall löschen (falls vorhanden)
        if (shootIntervalRef.current) {
            clearInterval(shootIntervalRef.current);
        }
        // Neues Intervall mit aktuellem shootInterval starten
        shootIntervalRef.current = window.setInterval(() => {
            setLasers((prev) => [
                ...prev,
                {
                    x: playerPositionRef.current.x + 25,
                    y: playerPositionRef.current.y + 25,
                },
            ]);
        }, shootInterval) as unknown as number;
    };

    useEffect(() => {
        startShootInterval();
        return () => {
            if (shootIntervalRef.current)
                clearInterval(shootIntervalRef.current);
        };
    }, [shootInterval]);

    // LASER BEWEGUNGSLOGIK
    const startLaserMoveInterval = () => {
        laserMoveIntervalRef.current = window.setInterval(() => {
            setLasers((prev) =>
                prev.map((l) => ({ ...l, y: l.y - 8 })).filter((l) => l.y > 0),
            );
        }, 10) as unknown as number;
    };

    useEffect(() => {
        startLaserMoveInterval();
        return () => {
            if (laserMoveIntervalRef.current)
                clearInterval(laserMoveIntervalRef.current);
        };
    }, []);

    const meteoritesRef = useRef<{ x: number; y: number; speed: number }[]>([]);

    useEffect(() => {
        meteoritesRef.current = meteorites;
    }, [meteorites]);

    // KOLLISIONSLOGIK
    const startCollisionInterval = () => {
        collisionIntervalRef.current = window.setInterval(() => {
            setLasers((prevLasers) => {
                return prevLasers.filter((laser) => {
                    const hitMeteoriteIndex = meteoritesRef.current.findIndex(
                        (meteorite) => {
                            // Korrekte Hitbox-Prüfung
                            const laserRight = laser.x;
                            const laserBottom = laser.y;
                            const meteoriteRight = meteorite.x + 50;
                            const meteoriteBottom = meteorite.y + 70;

                            return (
                                laser.x - 10 < meteoriteRight &&
                                laserRight > meteorite.x &&
                                laser.y < meteoriteBottom &&
                                laserBottom > meteorite.y
                            );
                        },
                    );

                    if (hitMeteoriteIndex !== -1) {
                        setMeteorites((prev) => {
                            const newMeteorites = [...prev];
                            newMeteorites.splice(hitMeteoriteIndex, 1);
                            return newMeteorites;
                        });
                        incrementProgress();
                        return false;
                    }
                    return true;
                });
            });
        }, 1) as unknown as number;
    };

    useEffect(() => {
        startCollisionInterval();
        return () => {
            if (collisionIntervalRef.current)
                clearInterval(collisionIntervalRef.current);
        };
    }, [meteorites]);

    return (
        <ThemedView style={styles.container}>
            {/* Fortschrittsleiste */}
            <ProgressBar progress={progress} requiredKills={requiredKills} />
            {/* spielerfigur mit Touch-Steuerung */}
            <View style={styles.gameArea}>
                <Player
                    x={playerPosition.x}
                    y={playerPosition.y}
                    {...panResponder.panHandlers}
                />
                {/* Boden */}
                <Image
                    source={assets.ground}
                    style={[
                        styles.ground,
                        { left: 0, top: SCREEN_HEIGHT - BOTTOM_MARGIN },
                    ]}
                />
                {/* Lebensanzeige */}
                <LifeIndicator lives={lives} />
                {/* Meteoriten */}
                {meteorites.map((m, i) => (
                    <Image
                        key={i}
                        source={assets.enemy}
                        style={[styles.meteorite, { left: m.x, top: m.y }]}
                    />
                ))}
                {/* Laser */}
                {lasers.map((l, i) => (
                    <Image
                        key={i}
                        source={assets.laser}
                        style={[styles.laser, { left: l.x, top: l.y - 12 }]}
                    />
                ))}
            </View>

            <UpgradeModal
                visible={showUpgradeModal}
                upgrades={availableUpgrades}
                onSelectUpgrade={handleSelectUpgrade}
            />

            <GameOverModal
                visible={gameOver}
                onRestart={restartGame}
                onBackToGames={() => {}}
            />
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.background,
    },
    gameArea: {
        flex: 1,
        position: 'relative',
        overflow: 'hidden',
    },
    ground: {
        position: 'absolute',
        width: SCREEN_WIDTH,
        height: 80,
        resizeMode: 'repeat',
    },
    livesContainer: {
        position: 'absolute',
        top: SCREEN_HEIGHT - BOTTOM_MARGIN + 50,
        left: SCREEN_WIDTH / 2 - 150,
        flexDirection: 'row',
        gap: 10,
    },
    life: {
        width: 20,
        height: 20,
        borderRadius: 10,
    },
    debugText: {
        position: 'absolute',
        top: 20,
        left: 20,
        color: colors.text.main,
        fontSize: 12,
    },
    meteorite: {
        position: 'absolute',
        width: 60,
        height: 70,
    },
    laser: {
        position: 'absolute',
        width: 8,
        height: 22,
        resizeMode: 'contain',
        transform: [{ scale: 15.0 }],
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
    },
    modalContent: {
        backgroundColor: colors.background.background,
        padding: 40,
        borderRadius: 20,
        alignItems: 'center',
        width: '80%',
    },
    gameOverText: {
        fontSize: 36,
        fontWeight: 'bold',
        color: colors.text.main,
        marginBottom: 30,
    },
    buttonContainer: {
        flexDirection: 'row',
        gap: 20,
    },
    restartButton: {
        padding: 15,
        backgroundColor: colors.green.success300,
        borderRadius: 10,
        minWidth: 120,
    },
    backButton: {
        padding: 15,
        backgroundColor: colors.blue.greyBlue,
        borderRadius: 10,
        minWidth: 120,
    },
    buttonText: {
        color: colors.text.main,
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    playerHitbox: {
        position: 'absolute',
        width: 250, // Größe der "Hitbox" der Kanone
        height: 250, // Größe der "Hitbox" der Kanone
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(189, 252, 201, 0.2)',
        borderWidth: 1,
        borderColor: 'rgba(22, 223, 59, 0.8)',
    },
    player: {
        position: 'absolute',
        width: 10,
        height: 10,
        resizeMode: 'contain',
        transform: [{ scale: 15.0 }],
    },
    progressBarContainer: {
        height: 10,
        width: '100%',
        backgroundColor: colors.background.background,
        borderBottomWidth: 1,
        borderBottomColor: colors.green.success300,
    },
    progressBar: {
        height: '100%',
        backgroundColor: colors.green.success300,
    },
    upgradeModalContent: {
        backgroundColor: colors.background.background,
        padding: 30,
        borderRadius: 20,
        alignItems: 'center',
        width: '90%',
    },
    upgradeTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.text.main,
        marginBottom: 20,
    },
    upgradesContainer: {
        flexDirection: 'column',
        gap: 15,
        width: '100%',
    },
    upgradeButton: {
        padding: 20,
        backgroundColor: colors.blue.greyBlue,
        borderRadius: 10,
        alignItems: 'center',
    },
    upgradeName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.text.main,
        marginBottom: 5,
    },
    upgradeDescription: {
        fontSize: 14,
        color: colors.text.secondary,
        textAlign: 'center',
    },
});
