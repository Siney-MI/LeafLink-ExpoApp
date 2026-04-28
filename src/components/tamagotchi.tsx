import { useMachine } from '@xstate/react';
import React, { useEffect } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { assign, setup } from 'xstate';

// Define the state machine using XState v5 syntax
const tamagotchiMachine = setup({
  types: {
    context: {} as {
      health: number;
      happiness: number;
      thirst: number;
    },
    events: {} as
      | { type: 'FEED' }
      | { type: 'PLAY' }
      | { type: 'WATER' }
      | { type: 'TICK' }
      | { type: 'RESET' },
  },
  actions: {
    feed: assign({
      health: ({ context }) => Math.min(100, context.health + 20),
      happiness: ({ context }) => Math.min(100, context.happiness + 5),
    }),
    play: assign({
      happiness: ({ context }) => Math.min(100, context.happiness + 20),
      thirst: ({ context }) => Math.max(0, context.thirst - 15),
      health: ({ context }) => Math.max(0, context.health - 5),
    }),
    water: assign({
      thirst: ({ context }) => Math.min(100, context.thirst + 25),
      happiness: ({ context }) => Math.min(100, context.happiness + 5),
    }),
    tick: assign({
      health: ({ context }) => Math.max(0, context.health - 2),
      happiness: ({ context }) => Math.max(0, context.happiness - 3),
      thirst: ({ context }) => Math.max(0, context.thirst - 4),
    }),
    reset: assign({
      health: 100,
      happiness: 100,
      thirst: 100,
    }),
  },
  guards: {
    isDead: ({ context }) =>
      context.health <= 0 || context.thirst <= 0 || context.happiness <= 0,
  },
}).createMachine({
  id: 'tamagotchi',
  initial: 'alive',
  context: {
    health: 100,
    happiness: 100,
    thirst: 100,
  },
  states: {
    alive: {
      always: {
        target: 'dead',
        guard: 'isDead',
      },
      on: {
        FEED: { actions: 'feed' },
        PLAY: { actions: 'play' },
        WATER: { actions: 'water' },
        TICK: { actions: 'tick' },
      },
    },
    dead: {
      on: {
        RESET: {
          target: 'alive',
          actions: 'reset',
        },
      },
    },
  },
});

export default function Tamagotchi() {
  const [state, send] = useMachine(tamagotchiMachine);

  const isAlive = state.matches('alive');

  useEffect(() => {
    if (isAlive) {
      const timer = setInterval(() => {
        send({ type: 'TICK' });
      }, 2000);
      return () => clearInterval(timer);
    }
  }, [isAlive, send]);

  const { health, happiness, thirst } = state.context;
  const isDead = state.matches('dead');

  return (
    <View className="flex-1 bg-neutral-900 justify-center items-center p-4">
      <View className="bg-neutral-800 p-8 rounded-3xl w-full max-w-sm shadow-xl border border-neutral-700">
        <Text className="text-3xl font-bold text-white text-center mb-6">
          Tamagotchi
        </Text>

        <View className="bg-neutral-900 p-6 rounded-2xl mb-8 items-center border border-neutral-700">
          <Text className="text-6xl mb-4">
            {isDead ? '💀' : happiness > 50 ? '😊' : '🥺'}
          </Text>
          <Text
            className={`text-xl font-bold uppercase tracking-widest ${isDead ? 'text-red-500' : 'text-emerald-400'}`}
          >
            {state.value}
          </Text>
        </View>

        <View className="flex-col gap-4 mb-8">
          <View>
            <View className="flex-row justify-between mb-1">
              <Text className="text-neutral-400 font-semibold">Health</Text>
              <Text className="text-white font-bold">{health}%</Text>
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
              <Text className="text-neutral-400 font-semibold">Happiness</Text>
              <Text className="text-white font-bold">{happiness}%</Text>
            </View>
            <View className="h-3 w-full bg-neutral-700 rounded-full overflow-hidden">
              <View
                className="h-full bg-yellow-400"
                style={{ width: `${happiness}%` }}
              />
            </View>
          </View>

          <View>
            <View className="flex-row justify-between mb-1">
              <Text className="text-neutral-400 font-semibold">Thirst</Text>
              <Text className="text-white font-bold">{thirst}%</Text>
            </View>
            <View className="h-3 w-full bg-neutral-700 rounded-full overflow-hidden">
              <View
                className="h-full bg-blue-400"
                style={{ width: `${thirst}%` }}
              />
            </View>
          </View>
        </View>

        <View className="flex-row flex-wrap gap-3 justify-center">
          <TouchableOpacity
            className={`flex-1 min-w-[45%] py-3 px-4 rounded-xl items-center ${isDead ? 'bg-neutral-700' : 'bg-red-500/20 border border-red-500/50'}`}
            onPress={() => send({ type: 'FEED' })}
            disabled={isDead}
          >
            <Text
              className={`font-bold ${isDead ? 'text-neutral-500' : 'text-red-400'}`}
            >
              🍎 Feed
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className={`flex-1 min-w-[45%] py-3 px-4 rounded-xl items-center ${isDead ? 'bg-neutral-700' : 'bg-blue-500/20 border border-blue-500/50'}`}
            onPress={() => send({ type: 'WATER' })}
            disabled={isDead}
          >
            <Text
              className={`font-bold ${isDead ? 'text-neutral-500' : 'text-blue-400'}`}
            >
              💧 Water
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            className={`w-full py-3 px-4 rounded-xl items-center mt-2 ${isDead ? 'bg-neutral-700' : 'bg-yellow-500/20 border border-yellow-500/50'}`}
            onPress={() => send({ type: 'PLAY' })}
            disabled={isDead}
          >
            <Text
              className={`font-bold ${isDead ? 'text-neutral-500' : 'text-yellow-400'}`}
            >
              ⚽ Play
            </Text>
          </TouchableOpacity>
        </View>

        {isDead && (
          <TouchableOpacity
            className="w-full mt-4 py-4 rounded-xl items-center bg-white"
            onPress={() => send({ type: 'RESET' })}
          >
            <Text className="font-bold text-neutral-900 text-lg">
              Restart Game
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}
