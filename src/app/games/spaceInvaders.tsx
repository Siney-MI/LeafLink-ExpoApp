import React, { useEffect, useRef, useState } from 'react';
import {
    Dimensions,
    PanResponder,
    StyleSheet,
    View,
    Image,
} from 'react-native';
import { ThemedView } from '../../components/themed-view';
import { colors } from '../../constants/colors';
import { ThemedText } from '../../components/themed-text';
import { Modal, Pressable } from 'react-native';
import { Link } from 'expo-router';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const BOTTOM_MARGIN = SCREEN_HEIGHT * 0.255; // Dynamischer Bodenabstand basierend auf Bildschirmgröße

const assets = {
    cannon: require('../../../assets/images/spaceInvaders/cannon.png'),
    enemy: require('../../../assets/images/spaceInvaders/enemy1.png'),
    laser: require('../../../assets/images/spaceInvaders/laser.png'),
    ground: require('../../../assets/images/spaceInvaders/ground.png'),
};

// Spielerfigur mit Asset
const Player = ({ x, y, ...panHandlers }: { x: number; y: number }) => (
    <Image
        source={assets.cannon}
        style={[styles.player, { left: x, top: y }]}
        {...panHandlers}
    />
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
        x: SCREEN_WIDTH / 2 - 75,
        y: SCREEN_HEIGHT - 200,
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

    // PanResponder für Touch-Steuerung
    const panResponder = PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderMove: (_, gestureState) => {
            const newX = playerPosition.x + gestureState.dx;
            setPlayerPosition({
                x: Math.max(30, Math.min(newX, SCREEN_WIDTH - 40)),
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
        startDifficultyInterval();
    };

    // Neustart Logik
    const restartGame = () => {
        pauseGame();
        setLives(10);
        setMeteorites([]);
        setLasers([]);
        setGameOver(false);
        setDifficultyLevel(0);
        resumeGame();
    };

    // METEORITEN SPAWN LOGIK
    const startSpawnInterval = () => {
        spawnIntervalRef.current = window.setInterval(() => {
            const randomX = Math.random() * (SCREEN_WIDTH - 30);
            setMeteorites((prev) => [
                ...prev,
                { x: randomX, y: -70, speed: 2 + Math.random() * 2 },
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
        if (difficultyIntervalRef.current) {
            clearInterval(difficultyIntervalRef.current);
            difficultyIntervalRef.current = null;
        }
        if (difficultySpawnRef.current) {
            clearInterval(difficultySpawnRef.current);
            difficultySpawnRef.current = null;
        }

        setDifficultyLevel(0);

        difficultyIntervalRef.current = window.setInterval(() => {
            setDifficultyLevel((prev) => {
                const newLevel = prev + 1;
                const newSpawnInterval = Math.max(50, 2000 - 100 * newLevel);
                if (difficultySpawnRef.current) {
                    clearInterval(difficultySpawnRef.current);
                }
                // Neues Spawn-Interval mit dem KORREKTEN Wert starten
                difficultySpawnRef.current = window.setInterval(() => {
                    const randomX = Math.random() * (SCREEN_WIDTH - 30);
                    setMeteorites((prev) => [
                        ...prev,
                        { x: randomX, y: -70, speed: 2 + Math.random() * 5 },
                    ]);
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
        shootIntervalRef.current = window.setInterval(() => {
            setLasers((prev) => [
                ...prev,
                {
                    x: playerPositionRef.current.x + 7,
                    y: playerPositionRef.current.y,
                },
            ]);
        }, 1500) as unknown as number; // Alle 1.5 Sekunden einen Laser abschießen
    };

    useEffect(() => {
        startShootInterval();
        return () => {
            if (shootIntervalRef.current)
                clearInterval(shootIntervalRef.current);
        };
    }, []);

    // LASER BEWEGUNGSLOGIK
    const startLaserMoveInterval = () => {
        laserMoveIntervalRef.current = window.setInterval(() => {
            setLasers((prev) =>
                prev.map((l) => ({ ...l, y: l.y - 12 })).filter((l) => l.y > 0),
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

    // KOLLISIONSLOGIK
    const startCollisionInterval = () => {
        collisionIntervalRef.current = window.setInterval(() => {
            setLasers((prevLasers) => {
                return prevLasers.filter((laser) => {
                    const hitMeteoriteIndex = meteorites.findIndex(
                        (meteorite) => {
                            return (
                                laser.x > meteorite.x &&
                                laser.x < meteorite.x + 60 &&
                                laser.y > meteorite.y &&
                                laser.y < meteorite.y + 70
                            );
                        },
                    );
                    if (hitMeteoriteIndex !== -1) {
                        setMeteorites((prevMeteorites) => {
                            const newMeteorites = [...prevMeteorites];
                            newMeteorites.splice(hitMeteoriteIndex, 1);
                            return newMeteorites;
                        });
                        return false;
                    }
                    return true;
                });
            });
        }, 5) as unknown as number;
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
    player: {
        position: 'absolute',
        width: 10,
        height: 10,
        resizeMode: 'contain',
        transform: [{ scale: 15.0 }],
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
});
