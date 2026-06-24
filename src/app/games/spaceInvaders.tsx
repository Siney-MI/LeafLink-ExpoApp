import { useRouter } from 'expo-router';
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { colors } from '../../constants/colors';
import saveAmber from './saveAmber';
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
/* const BOTTOM_MARGIN = SCREEN_HEIGHT * 0.255;  */ // Dynamischer Bodenabstand basierend auf Bildschirmgröße

const assets = {
    cannon: require('../../../assets/images/spaceInvaders/cannon.png'),
    enemy: require('../../../assets/images/spaceInvaders/enemy1.png'),
    laser: require('../../../assets/images/spaceInvaders/laser.png'),
    ground: require('../../../assets/images/spaceInvaders/ground.png'),
    enemyFast: require('../../../assets/images/spaceInvaders/enemy2.png'),
    enemyTank: require('../../../assets/images/spaceInvaders/enemy3.png'),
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
const LifeIndicator = ({
    lives,
    bottomMargin,
}: {
    lives: number;
    bottomMargin: number;
}) => (
    <View
        style={[
            styles.livesContainer,
            { top: SCREEN_HEIGHT - bottomMargin + 50 },
        ]}
    >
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
    earnedAmber,
}: {
    visible: boolean;
    upgrades: {
        id: string;
        name: string;
        effect: () => void;
        description: string;
    }[];
    onSelectUpgrade: (upgrade: {
        id: string;
        name: string;
        effect: () => void;
    }) => void;
    earnedAmber: number;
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
                <ThemedText style={styles.earnedAmberText}>
                    +{earnedAmber} Bernstein verdient!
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
    totalEarnedAmber,
}: {
    visible: boolean;
    onRestart: () => void;
    totalEarnedAmber: number;
}) => {
    const router = useRouter();

    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            onRequestClose={() => {}}
        >
            <ThemedView style={styles.modalContainer}>
                <ThemedView style={styles.modalContent}>
                    <ThemedText style={styles.gameOverText}>
                        GAME OVER
                    </ThemedText>
                    <ThemedText style={styles.totalAmberText}>
                        In dieser Runde verdient: {totalEarnedAmber} Bernstein
                    </ThemedText>

                    <View style={styles.buttonContainer}>
                        <Pressable
                            onPress={onRestart}
                            style={styles.restartButton}
                        >
                            <ThemedText style={styles.buttonText}>
                                Neustart
                            </ThemedText>
                        </Pressable>

                        <Pressable
                            onPress={() => router.back()}
                            style={styles.backButton}
                        >
                            <ThemedText style={styles.buttonText}>
                                Zurück zur Übersicht
                            </ThemedText>
                        </Pressable>
                    </View>
                </ThemedView>
            </ThemedView>
        </Modal>
    );
};

export default function SpaceInvadersScreen() {
    const insets = useSafeAreaInsets();
    const BOTTOM_MARGIN = SCREEN_HEIGHT * 0.255 + insets.bottom;

    // Position des Spielers (Tamagotchi)
    const [playerPosition, setPlayerPosition] = useState({
        x: SCREEN_WIDTH / 2 - 25,
        y: SCREEN_HEIGHT - BOTTOM_MARGIN - 10,
    });
    const playerPositionRef = React.useRef(playerPosition);

    type Meteorite = {
        x: number;
        y: number;
        speed: number;
        type: 'normal' | 'fast' | 'tank';
        health: number;
    };

    useEffect(() => {
        playerPositionRef.current = playerPosition;
    }, [playerPosition]);

    const [meteorites, setMeteorites] = useState<Meteorite[]>([]);
    const [lasers, setLasers] = useState<{ x: number; y: number }[]>([]);
    const [lives, setLives] = useState<number>(10);
    const [gameOver, setGameOver] = useState<boolean>(false);
    const [difficultyLevel, setDifficultyLevel] = useState<number>(0);
    const [progress, setProgress] = useState<number>(0);
    const [requiredKills, setRequiredKills] = useState<number>(5);
    const [level, setLevel] = useState<number>(1);
    const [showUpgradeModal, setShowUpgradeModal] = useState<boolean>(false);
    const [availableUpgrades, setAvailableUpgrades] = useState<
        {
            id: string;
            name: string;
            effect: () => void;
            description: string;
        }[]
    >([]);
    const [shootInterval, setShootInterval] = useState<number>(1500); // Standard: 1500ms
    const [multiShotCount, setMultiShotCount] = useState<number>(1);
    const [laserSpeed, setLaserSpeed] = useState<number>(8); // Standard: 8 Pixel pro Frame
    const [healCount, setHealCount] = useState<number>(0);
    const [isFrozen, setIsFrozen] = useState<boolean>(false);
    const [explosionRadius, setExplosionRadius] = useState<number>(0);
    const [hasNuke, setHasNuke] = useState<boolean>(false);
    const [explosions, setExplosions] = useState<
        { x: number; y: number; radius: number }[]
    >([]);
    const [spawnLevel, setSpawnLevel] = useState<number>(0);
    const [isPaused, setIsPaused] = useState<boolean>(false);
    const [earnedAmberThisRound, setEarnedAmberThisRound] = useState(0);

    const [moveLeft, setMoveLeft] = useState(false);
    const [moveRight, setMoveRight] = useState(false);

    // 👇 useEffect für kontinuierliche Bewegung
    useEffect(() => {
        const moveInterval = setInterval(() => {
            if (moveLeft) {
                setPlayerPosition((prev) => ({
                    ...prev,
                    x: Math.max(0, prev.x - 5),
                }));
            } else if (moveRight) {
                setPlayerPosition((prev) => ({
                    ...prev,
                    x: Math.min(SCREEN_WIDTH - 50, prev.x + 5),
                }));
            }
        }, 16);

        return () => clearInterval(moveInterval);
    }, [moveLeft, moveRight]);

    // 👇 Handler für Touch-Steuerung
    const handleScreenPress = (event: any) => {
        const { locationX } = event.nativeEvent;
        const halfScreen = SCREEN_WIDTH / 2;

        if (locationX < halfScreen) {
            setMoveLeft(true);
            setMoveRight(false);
        } else {
            setMoveRight(true);
            setMoveLeft(false);
        }
    };

    const handleScreenRelease = () => {
        setMoveLeft(false);
        setMoveRight(false);
    };

    const freezeRemainingTimeRef = useRef<number>(0);
    const freezeEndTimeRef = useRef<number>(0);
    const requiredKillsRef = useRef<number>(5);

    useEffect(() => {
        requiredKillsRef.current = requiredKills;
    }, [requiredKills]);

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

    // Upgrade-Pool mit Maximalwerten und Bedingungen
    const allUpgrades = [
        {
            id: 'fireRate',
            name: 'Schnellere Schussrate',
            description: 'Verringert den Abstand zwischen den Schüssen',
            maxLevel: 5,
        },
        {
            id: 'multiShot',
            name: 'Mehrfachschuss',
            description: 'Fügt einen zusätzlichen Laser hinzu',
            maxLevel: 5,
        },
        {
            id: 'laserSpeed',
            name: 'Schnellere Laser',
            description: 'Erhöht die Lasergeschwindigkeit',
            maxLevel: 5,
        },
        {
            id: 'heal',
            name: 'Heilung',
            description: 'Gibt 1 Leben zurück',
            condition: () => lives < 10,
            maxLevel: 1,
        },
        {
            id: 'nuke',
            name: 'Wasserstoffbombe',
            description: 'Zerstört alle Gegner auf dem Spielfeld (Einmalig)',
            maxLevel: 1,
        },
        {
            id: 'freeze',
            name: 'Eiszeit',
            description: 'Friert alle Gegner für 10 Sekunden ein',
            maxLevel: 1,
        },
        {
            id: 'explosionRadius',
            name: 'Explosionsradius',
            description: 'Laser verursachen Explosionen',
            maxLevel: 3,
        },
    ];

    // Upgrade-Effekte definieren
    const applyUpgrade = (upgradeId: string) => {
        switch (upgradeId) {
            // --- Schussrate ---
            case 'fireRate':
                if (shootInterval > 600) {
                    setShootInterval((prev) => {
                        if (prev === 1500) return 1200;
                        if (prev === 1200) return 1000;
                        if (prev === 1000) return 800;
                        if (prev === 800) return 700;
                        if (prev === 700) return 600;
                        return Math.max(600, prev - 100);
                    });
                }
                break;

            // --- Mehrfachschuss ---
            case 'multiShot':
                if (multiShotCount < 5) {
                    setMultiShotCount((prev) => prev + 1);
                }
                break;

            // --- Lasergeschwindigkeit ---
            case 'laserSpeed':
                if (laserSpeed < 20) {
                    setLaserSpeed((prev) => {
                        if (prev === 8) return 11;
                        if (prev === 11) return 14;
                        if (prev === 14) return 16;
                        if (prev === 16) return 18;
                        if (prev === 18) return 20;
                        return Math.min(20, prev + 2);
                    });
                }
                break;

            // --- Heilung ---
            case 'heal':
                if (lives < 10) {
                    setLives((prev) => Math.min(10, prev + 1));
                }
                break;

            // --- Wasserstoffbombe ---
            case 'nuke':
                setHasNuke(true);
                setMeteorites([]);
                break;

            // --- Eiszeit ---
            case 'freeze':
                freezeEndTimeRef.current = Date.now() + 10000;
                break;

            case 'explosionRadius':
                if (explosionRadius < 3) {
                    setExplosionRadius((prev) => {
                        if (prev === 0) return 1;
                        if (prev === 1) return 2;
                        if (prev === 2) return 3;
                        return prev;
                    });
                }
                break;

            default:
                break;
        }
    };

    // Upgrade-Auswahl
    const handleSelectUpgrade = (upgrade: {
        id: string;
        name: string;
        effect: () => void;
    }) => {
        applyUpgrade(upgrade.id);
        setShowUpgradeModal(false);
        setSpawnLevel((prev) => prev + 1);
        resumeGame();
    };

    // Upgrade-Modal öffnen
    const openUpgradeModal = () => {
        pauseGame();
        setShowUpgradeModal(true);

        const availableUpgradesPool = allUpgrades.filter((upgrade) => {
            if (upgrade.maxLevel !== undefined) {
                let currentLevel = 0;
                switch (upgrade.id) {
                    case 'fireRate':
                        currentLevel =
                            5 - Math.floor((1500 - shootInterval) / 200);
                        break;
                    case 'multiShot':
                        currentLevel = multiShotCount;
                        break;
                    case 'laserSpeed':
                        currentLevel = Math.floor((laserSpeed - 8) / 2);
                        break;
                    case 'explosionRadius':
                        currentLevel = explosionRadius;
                        break;
                }
                if (currentLevel >= upgrade.maxLevel) {
                    return false; // Upgrade nicht anzeigen, wenn maxLevel erreicht
                }
            }
            if (upgrade.condition && !upgrade.condition()) {
                return false; // Upgrade nicht anzeigen, wenn Bedingung nicht erfüllt
            }
            if (upgrade.id === 'nuke' && hasNuke) {
                return false;
            }
            return true;
        });

        const shuffledUpgrades = [...availableUpgradesPool].sort(
            () => 0.5 - Math.random(),
        );
        const selectedUpgrades = shuffledUpgrades.slice(0, 3);

        const upgrades = selectedUpgrades.map((upgrade) => ({
            id: upgrade.id,
            name: upgrade.name,
            effect: () => applyUpgrade(upgrade.id),
            description: upgrade.description, // Original-Beschreibung
        }));

        setAvailableUpgrades(upgrades);
    };

    // Fortschritt aktualisieren
    const incrementProgressBy = (count: number) => {
        setProgress((prevProgress) => {
            const newProgress = prevProgress + count;
            if (newProgress >= requiredKillsRef.current) {
                setLevel((prevLevel) => {
                    const newLevel = prevLevel + 1;
                    const newRequiredKills = Math.floor(
                        5 * Math.pow(1.2, newLevel),
                    );
                    setRequiredKills(newRequiredKills);
                    setProgress(0);
                    setSpawnLevel((prev) => prev + 1);

                    setEarnedAmberThisRound(newLevel);
                    openUpgradeModal();

                    awardAmberForLevel(newLevel);

                    return newLevel;
                });
                return 0;
            }
            return newProgress;
        });
    };

    //Pause / Fortsetzen Logik
    const pauseGame = () => {
        setIsPaused(true);
        if (spawnIntervalRef.current) {
            clearInterval(spawnIntervalRef.current as number);
            spawnIntervalRef.current = null;
        }
        if (moveIntervalRef.current) {
            clearInterval(moveIntervalRef.current as number);
            moveIntervalRef.current = null;
        }
        if (shootIntervalRef.current) {
            clearInterval(shootIntervalRef.current as number);
            shootIntervalRef.current = null;
        }
        if (laserMoveIntervalRef.current) {
            clearInterval(laserMoveIntervalRef.current as number);
            laserMoveIntervalRef.current = null;
        }
        if (collisionIntervalRef.current) {
            clearInterval(collisionIntervalRef.current as number);
            collisionIntervalRef.current = null;
        }
        if (difficultyIntervalRef.current) {
            clearInterval(difficultyIntervalRef.current as number);
            difficultyIntervalRef.current = null;
        }
        if (difficultySpawnRef.current) {
            clearInterval(difficultySpawnRef.current as number);
            difficultySpawnRef.current = null;
        }
        if (Date.now() < freezeEndTimeRef.current) {
            const remainingFreezeTime = freezeEndTimeRef.current - Date.now();
            freezeEndTimeRef.current = 0; // Freeze deaktivieren
            freezeRemainingTimeRef.current = remainingFreezeTime;
        }
    };

    const resumeGame = () => {
        setIsPaused(false);
        startMoveInterval();
        startShootInterval();
        startLaserMoveInterval();
        startCollisionInterval();
        startSpawnInterval();
        if (freezeRemainingTimeRef.current > 0) {
            freezeEndTimeRef.current =
                Date.now() + freezeRemainingTimeRef.current;
            freezeRemainingTimeRef.current = 0;
        }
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
        setRequiredKills(5);
        requiredKillsRef.current = 5;
        setSpawnLevel(0);
        setShootInterval(1500);
        setMultiShotCount(1);
        setLaserSpeed(8);
        setHealCount(0);
        setIsFrozen(false);
        setExplosionRadius(0);
        setHasNuke(false);
        setIsPaused(false);
        freezeEndTimeRef.current = 0;
        freezeRemainingTimeRef.current = 0;
        setEarnedAmberThisRound(0);
        resumeGame();
    };

    // METEORITEN SPAWN LOGIK
    const startSpawnInterval = () => {
        if (spawnIntervalRef.current) {
            clearInterval(spawnIntervalRef.current);
        }
        const spawnInterval = Math.max(100, 2000 - 100 * spawnLevel);
        spawnIntervalRef.current = window.setInterval(() => {
            if (isPaused || isFrozen) return;
            const randomX = 30 + Math.random() * (SCREEN_WIDTH - 100);

            let newEnemy: Meteorite;
            const randomType = Math.random();

            if (level >= 10 && randomType < 0.1) {
                newEnemy = {
                    x: randomX,
                    y: -20,
                    speed: 1 + Math.random() * 1,
                    type: 'tank',
                    health: 3,
                };
            } else if (level >= 5 && randomType < 0.25) {
                newEnemy = {
                    x: randomX,
                    y: -20,
                    speed: 6 + Math.random() * 2,
                    type: 'fast',
                    health: 1,
                };
            }
            // Standard-Gegner
            else {
                newEnemy = {
                    x: randomX,
                    y: -20,
                    speed: 1 + Math.random() * 2,
                    type: 'normal',
                    health: 1,
                };
            }

            setMeteorites((prev) => [...prev, newEnemy]);
        }, spawnInterval) as unknown as number;
    };

    useEffect(() => {
        startSpawnInterval();
        return () => {
            if (spawnIntervalRef.current)
                clearInterval(spawnIntervalRef.current);
        };
    }, [spawnLevel]);

    // Entferne Explosions-Effekte nach 200ms
    useEffect(() => {
        if (explosions.length > 0) {
            const timer = setTimeout(() => {
                setExplosions((prev) => prev.slice(1));
            }, 50);
            return () => clearTimeout(timer);
        }
    }, [explosions]);

    // METEORITEN BEWEGUNGSLOGIK und KOLLISIONSLOGIK MIT BODEN
    const startMoveInterval = () => {
        moveIntervalRef.current = window.setInterval(() => {
            setMeteorites((prev) => {
                return prev
                    .map((m) => {
                        return {
                            ...m,
                            y:
                                m.y +
                                (Date.now() < freezeEndTimeRef.current
                                    ? 0
                                    : m.speed),
                        };
                    })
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

    const applyExplosionToMeteorite = (
        meteoriteIndex: number,
        hitMeteoriteIndices: Set<number>,
        newExplosions: { x: number; y: number; radius: number }[],
    ) => {
        const meteorite = meteoritesRef.current[meteoriteIndex];
        if (explosionRadius > 0) {
            // Prüfe alle anderen Meteoriten
            for (let j = 0; j < meteoritesRef.current.length; j++) {
                if (hitMeteoriteIndices.has(j)) continue; // Überspringe bereits getroffene
                const otherMeteorite = meteoritesRef.current[j];
                const distance = Math.sqrt(
                    Math.pow(meteorite.x - otherMeteorite.x, 2) +
                        Math.pow(meteorite.y - otherMeteorite.y, 2),
                );
                if (distance <= explosionRadius * 30) {
                    hitMeteoriteIndices.add(j);
                    applyExplosionToMeteorite(
                        j,
                        hitMeteoriteIndices,
                        newExplosions,
                    );
                }
            }
            // Füge Explosions-Effekt hinzu (nur für den ursprünglichen Meteoriten)
            if (
                !newExplosions.some(
                    (e) => e.x === meteorite.x + 30 && e.y === meteorite.y + 35,
                )
            ) {
                newExplosions.push({
                    x: meteorite.x + 30,
                    y: meteorite.y + 35,
                    radius: explosionRadius,
                });
            }
        }
    };

    // SCHWIERIGKEITSANPASSUNG
    const startDifficultyInterval = () => {
        // Altes Difficulty-Intervall löschen
        if (difficultyIntervalRef.current) {
            clearInterval(difficultyIntervalRef.current);
        }

        // Neues Difficulty-Intervall starten
        difficultyIntervalRef.current = window.setInterval(() => {
            setDifficultyLevel((prev) => {
                const newLevel = prev + 1;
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
        if (shootIntervalRef.current) {
            clearInterval(shootIntervalRef.current);
        }
        shootIntervalRef.current = window.setInterval(() => {
            const newLasers: { x: number; y: number }[] = [];
            for (let i = 0; i < multiShotCount; i++) {
                newLasers.push({
                    x:
                        playerPositionRef.current.x +
                        25 -
                        10 * (multiShotCount - 1) +
                        20 * i,
                    y: playerPositionRef.current.y + 25,
                });
            }
            setLasers((prev) => [...prev, ...newLasers]);
        }, shootInterval) as unknown as number;
    };

    useEffect(() => {
        startShootInterval();
        return () => {
            if (shootIntervalRef.current)
                clearInterval(shootIntervalRef.current);
        };
    }, [shootInterval, multiShotCount]);

    // LASER BEWEGUNGSLOGIK
    const startLaserMoveInterval = () => {
        laserMoveIntervalRef.current = window.setInterval(() => {
            setLasers((prev) =>
                prev
                    .map((l) => ({ ...l, y: l.y - laserSpeed }))
                    .filter((l) => l.y > 0),
            );
        }, 10) as unknown as number;
    };

    useEffect(() => {
        startLaserMoveInterval();
        return () => {
            if (laserMoveIntervalRef.current)
                clearInterval(laserMoveIntervalRef.current);
        };
    }, [laserSpeed]);

    const meteoritesRef = useRef<
        { x: number; y: number; speed: number; health: number }[]
    >([]);

    useEffect(() => {
        meteoritesRef.current = meteorites;
    }, [meteorites]);

    // KOLLISIONSLOGIK
    const startCollisionInterval = () => {
        collisionIntervalRef.current = window.setInterval(() => {
            meteoritesRef.current = meteorites;

            setLasers((prevLasers) => {
                const hitMeteoriteIndices: Set<number> = new Set();
                const newExplosions: {
                    x: number;
                    y: number;
                    radius: number;
                }[] = [];

                const newLasers = prevLasers.filter((laser) => {
                    let hit = false;
                    for (let i = 0; i < meteoritesRef.current.length; i++) {
                        const meteorite = meteoritesRef.current[i];
                        if (
                            laser.x - 10 < meteorite.x + 50 &&
                            laser.x > meteorite.x &&
                            laser.y < meteorite.y + 70 &&
                            laser.y + 22 > meteorite.y
                        ) {
                            hitMeteoriteIndices.add(i);
                            hit = true;
                        }
                    }
                    return !hit;
                });

                if (hitMeteoriteIndices.size > 0) {
                    setMeteorites((prev) => {
                        const updatedMeteorites = prev.map(
                            (meteorite, index) => {
                                if (hitMeteoriteIndices.has(index)) {
                                    return {
                                        ...meteorite,
                                        health: meteorite.health - 1,
                                    };
                                }
                                return meteorite;
                            },
                        );

                        const destroyedIndices: Set<number> = new Set();
                        updatedMeteorites.forEach((meteorite, index) => {
                            if (meteorite.health <= 0) {
                                destroyedIndices.add(index);
                            }
                        });

                        if (destroyedIndices.size > 0) {
                            incrementProgressBy(destroyedIndices.size);
                        }

                        // Nur Meteoriten mit health > 0 behalten
                        return updatedMeteorites.filter(
                            (_, index) => !destroyedIndices.has(index),
                        );
                    });
                }

                // 4. Explosionsradius-Logik für ALLE getroffenen Meteoriten
                if (explosionRadius > 0 && hitMeteoriteIndices.size > 0) {
                    hitMeteoriteIndices.forEach((index) => {
                        const meteorite = meteoritesRef.current[index];
                        if (!meteorite) return;

                        newExplosions.push({
                            x: meteorite.x + 30,
                            y: meteorite.y + 35,
                            radius: explosionRadius,
                        });

                        // Finde benachbarte Meteoriten im Explosionsradius
                        for (let j = 0; j < meteoritesRef.current.length; j++) {
                            if (hitMeteoriteIndices.has(j)) continue;
                            const otherMeteorite = meteoritesRef.current[j];
                            const distance = Math.sqrt(
                                Math.pow(meteorite.x - otherMeteorite.x, 2) +
                                    Math.pow(meteorite.y - otherMeteorite.y, 2),
                            );
                            if (distance <= explosionRadius * 30) {
                                hitMeteoriteIndices.add(j);
                            }
                        }
                    });
                }

                if (newExplosions.length > 0) {
                    setExplosions((prev) => [...prev, ...newExplosions]);
                }

                return newLasers;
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

    const awardAmberForLevel = async (newLevel: number) => {
        try {
            await saveAmber(newLevel);
        } catch (error) {
            console.error('Fehler beim Speichern der Bernsteine:', error);
        }
    };

    return (
        <ThemedView style={[styles.container]}>
            {/* Fortschrittsleiste */}
            <ProgressBar progress={progress} requiredKills={requiredKills} />
            <ThemedText style={styles.debugText}>
                Nächstes Level: {requiredKills - progress} von {requiredKills}{' '}
                Kills
            </ThemedText>
            {/* spielerfigur mit Touch-Steuerung */}
            <View
                style={styles.gameArea}
                onStartShouldSetResponder={() => true}
                onResponderStart={handleScreenPress}
                onResponderRelease={handleScreenRelease}
            >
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
                <LifeIndicator lives={lives} bottomMargin={BOTTOM_MARGIN} />

                {/* Explosions-Effekte */}
                {explosions.map((explosion, index) => (
                    <View
                        key={`explosion-${index}`}
                        style={[
                            styles.explosion,
                            {
                                left: explosion.x - explosionRadius * 30,
                                top: explosion.y - explosionRadius * 30,
                                width: explosionRadius * 60,
                                height: explosionRadius * 60,
                                borderRadius: explosionRadius * 30,
                            },
                        ]}
                    />
                ))}
                {/* Meteoriten */}
                {meteorites.map((m, i) => (
                    <Image
                        key={i}
                        source={
                            m.type === 'tank'
                                ? assets.enemyTank
                                : m.type === 'fast'
                                  ? assets.enemyFast
                                  : assets.enemy
                        }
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
                earnedAmber={earnedAmberThisRound}
            />

            <GameOverModal
                visible={gameOver}
                onRestart={restartGame}
                totalEarnedAmber={earnedAmberThisRound}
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
        width: '85%',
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
    explosion: {
        position: 'absolute',
        backgroundColor: 'rgba(0, 100, 255, 0.3)', // Blau mit Transparenz
        borderWidth: 2,
        borderColor: '#32B4F4',
        zIndex: 10, // Über den Meteoriten rendern
    },
    earnedAmberText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.green.success300,
        marginBottom: 15,
        textAlign: 'center',
    },
    totalAmberText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.green.success300,
        marginBottom: 20,
        textAlign: 'center',
    },
});
