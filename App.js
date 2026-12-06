import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity, Pressable, SafeAreaView,
  StatusBar, Platform, Vibration,
} from 'react-native';

const GAME_TIME = 30; // seconds
const COLORS = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];

export default function App() {
  const [state, setState] = useState('menu'); // menu | playing | over
  const [score, setScore] = useState(0);
  const [misses, setMisses] = useState(0);
  const [best, setBest] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_TIME);
  const [area, setArea] = useState({ w: 0, h: 0 });
  const [target, setTarget] = useState({ x: 0, y: 0, size: 80, color: COLORS[0] });
  const timer = useRef(null);

  const sizeFor = (s) => Math.max(36, 90 - s * 2);

  const moveTarget = (s) => {
    const size = sizeFor(s);
    const x = Math.random() * Math.max(0, area.w - size);
    const y = Math.random() * Math.max(0, area.h - size);
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    setTarget({ x, y, size, color });
  };

  const start = () => {
    setScore(0);
    setMisses(0);
    setTimeLeft(GAME_TIME);
    setState('playing');
    moveTarget(0);
  };

  useEffect(() => {
    if (state !== 'playing') return;
    timer.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timer.current);
          setState('over');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer.current);
  }, [state]);

  useEffect(() => {
    if (state === 'over' && score > best) setBest(score);
  }, [state]);

  const hit = () => {
    const s = score + 1;
    setScore(s);
    moveTarget(s);
  };

  const miss = () => {
    if (state !== 'playing') return;
    setMisses((m) => m + 1);
    if (Platform.OS !== 'web') Vibration.vibrate(40);
  };

  const accuracy = score + misses === 0 ? 0 : Math.round((score / (score + misses)) * 100);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#111827" />
      <View style={styles.hud}>
        <View style={styles.hudBox}>
          <Text style={styles.hudLabel}>SCORE</Text>
          <Text style={styles.hudValue}>{score}</Text>
        </View>
        <View style={styles.hudBox}>
          <Text style={styles.hudLabel}>TIME</Text>
          <Text style={[styles.hudValue, timeLeft <= 5 && state === 'playing' && { color: '#ef4444' }]}>
            {timeLeft}s
          </Text>
        </View>
        <View style={styles.hudBox}>
          <Text style={styles.hudLabel}>BEST</Text>
          <Text style={styles.hudValue}>{best}</Text>
        </View>
      </View>

      <Pressable
        style={styles.arena}
        onPress={miss}
        onLayout={(e) => setArea({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
        {state === 'playing' && (
          <TouchableOpacity
            activeOpacity={0.6}
            onPress={hit}
            style={[
              styles.target,
              {
                left: target.x,
                top: target.y,
                width: target.size,
                height: target.size,
                borderRadius: target.size / 2,
                backgroundColor: target.color,
              },
            ]}
          />
        )}

        {state === 'menu' && (
          <View style={styles.overlay}>
            <Text style={styles.title}>Tap Rush</Text>
            <Text style={styles.text}>
              Tap the circles as fast as you can.{'\n'}They get smaller as your score climbs.{'\n'}You have {GAME_TIME} seconds!
            </Text>
            <TouchableOpacity style={styles.button} onPress={start}>
              <Text style={styles.buttonText}>PLAY</Text>
            </TouchableOpacity>
          </View>
        )}

        {state === 'over' && (
          <View style={styles.overlay}>
            <Text style={styles.title}>Time's up!</Text>
            <Text style={styles.big}>{score}</Text>
            <Text style={styles.text}>
              {score >= best && score > 0 ? '🏆 New best score!\n' : ''}
              Misses: {misses} · Accuracy: {accuracy}%
            </Text>
            <TouchableOpacity style={styles.button} onPress={start}>
              <Text style={styles.buttonText}>PLAY AGAIN</Text>
            </TouchableOpacity>
          </View>
        )}
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#111827',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  hud: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 16 },
  hudBox: { alignItems: 'center' },
  hudLabel: { color: '#9ca3af', fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  hudValue: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
  arena: {
    flex: 1, margin: 12, borderRadius: 20, backgroundColor: '#1f2937', overflow: 'hidden',
  },
  target: {
    position: 'absolute', borderWidth: 4, borderColor: 'rgba(255,255,255,0.8)',
  },
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { color: '#fff', fontSize: 40, fontWeight: 'bold', marginBottom: 12 },
  big: { color: '#facc15', fontSize: 72, fontWeight: 'bold' },
  text: { color: '#d1d5db', fontSize: 16, textAlign: 'center', lineHeight: 24, marginBottom: 28 },
  button: {
    backgroundColor: '#6366f1', paddingVertical: 16, paddingHorizontal: 48, borderRadius: 30,
  },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold', letterSpacing: 1 },
});
