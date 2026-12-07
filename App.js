// React, React Native and Expo imports
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

// App screens
import HomeScreen from './src/screens/HomeScreen';
import CheckScreen from './src/screens/CheckScreen';
import ScoreScreen from './src/screens/ScoreScreen';
import WishlistScreen from './src/screens/WishlistScreen';
import InsightsScreen from './src/screens/InsightsScreen';
import ProfileScreen from './src/screens/ProfileScreen';
// Score logic, Firebase and colours
import { calculateScore } from './src/score';
import { isConfigured } from './src/firebase';
import { addCheck, getUserId, listenToChecks, listenToProfile, resetAll, saveProfile, updateCheck } from './src/data';
import { colors } from './src/theme';

// Bottom tab bar buttons
const TABS = [
  { key: 'home', label: 'Home', icon: '⌂' },
  { key: 'wishlist', label: 'Wishlist', icon: '♡' },
  { key: 'insights', label: 'Insights', icon: '▮' },
  { key: 'profile', label: 'Profile', icon: '◉' },
];

// One hour in milliseconds, used for cooling-off timers
const HOUR = 60 * 60 * 1000;

// App entry point
export default function App() {
  return (
    <SafeAreaProvider>
      <Main />
    </SafeAreaProvider>
  );
}

// Main app: holds the data and chooses which screen to show
function Main() {
  const insets = useSafeAreaInsets();
  // Data loaded from Firebase
  const [uid, setUid] = useState(null);
  const [profile, setProfile] = useState(null); // from Firebase
  const [checks, setChecks] = useState(null); // from Firebase
  const [error, setError] = useState(null);

  // Current tab
  const [tab, setTab] = useState('home');
  // The purchase check flow: null → 'check' → 'score'
  const [flow, setFlow] = useState(null);
  const [item, setItem] = useState(null);
  const [result, setResult] = useState(null);

  // Get this phone's user id, then listen to its data in Firebase
  useEffect(() => {
    // Loading and error screens
    if (!isConfigured) return;
    let unsubProfile = () => {};
    let unsubChecks = () => {};
    const onError = (e) => setError(e.message);
    getUserId().then((id) => {
      setUid(id);
      unsubProfile = listenToProfile(id, setProfile, onError);
      unsubChecks = listenToChecks(id, setChecks, onError);
    });
    return () => {
      unsubProfile();
      unsubChecks();
    };
  }, []);

  // Firebase writes; the live listeners above update the screens
  function save(promise) {
    promise.catch((e) => setError(e.message));
  }

  if (!isConfigured) {
    return <Message title="Firebase not set up yet" text="Paste your Firebase config into src/firebase.js, then reload the app." />;
  }
  if (error) {
    return <Message title="Could not reach Firebase" text={error} />;
  }
  if (!profile || !checks) {
    return (
      <View style={[styles.screen, styles.center]}>
        <ActivityIndicator color={colors.teal} size="large" />
        <Text style={{ color: colors.grey, marginTop: 12 }}>Loading from Firebase…</Text>
      </View>
    );
  }

  // Work out the lists each screen needs from the checks in Firebase
  const data = {
    profile,
    recent: checks,
    wishlist: checks.filter((c) => c.status === 'waiting'),
    decisions: checks
      .filter((c) => c.status === 'bought' || c.status === 'skipped')
      .map((c) => ({ ...c, outcome: c.status }))
      .sort((a, b) => b.decidedAt - a.decidedAt),
  };

  // ---- Check flow ----
  function startCheck(newItem) {
    setItem(newItem);
    setFlow('check');
  }

  function finishCheck(answers) {
    const scored = calculateScore(answers, profile.hourlyWage);
    const check = { ...answers, ...scored, id: Date.now().toString(), createdAt: Date.now(), status: 'checked' };
    setResult(check);
    setFlow('score');
    save(addCheck(uid, check));
  }

  function closeFlow(goTo = 'home') {
    setFlow(null);
    setItem(null);
    setResult(null);
    setTab(goTo);
  }

  // ---- Decisions (score screen and wishlist) ----
  function decide(id, status) {
    save(updateCheck(uid, id, { status, decidedAt: Date.now() }));
  }

  function waitOnItem(hours) {
    save(updateCheck(uid, result.id, { status: 'waiting', coolOffHours: hours, endsAt: Date.now() + hours * HOUR }));
    closeFlow('wishlist');
  }

  // ---- Which screen to show ----
  let content;
  if (flow === 'check') {
    content = <CheckScreen item={item} onCancel={() => closeFlow('home')} onFinish={finishCheck} />;
  } else if (flow === 'score') {
    content = (
      <ScoreScreen
        result={result}
        onBack={() => closeFlow('home')}
        onWait={waitOnItem}
        onBuy={() => {
          decide(result.id, 'bought');
          closeFlow('home');
        }}
        onSkip={() => {
          decide(result.id, 'skipped');
          closeFlow('insights');
        }}
      />
    );
  } else if (tab === 'home') {
    content = <HomeScreen data={data} onStart={startCheck} />;
  } else if (tab === 'wishlist') {
    content = (
      <WishlistScreen
        wishlist={data.wishlist}
        onBuy={(w) => decide(w.id, 'bought')}
        onSkip={(w) => decide(w.id, 'skipped')}
        onKeepWaiting={(w) => save(updateCheck(uid, w.id, { endsAt: Date.now() + profile.defaultCoolOff * HOUR }))}
        onDecideNow={(w) => save(updateCheck(uid, w.id, { endsAt: Date.now() }))}
      />
    );
  } else if (tab === 'insights') {
    content = <InsightsScreen data={data} />;
  } else {
    content = (
      <ProfileScreen
        key={JSON.stringify(profile)}
        profile={profile}
        onSave={(p) => save(saveProfile(uid, p))}
        onReset={() => save(resetAll(uid))}
      />
    );
  }

  const readyCount = data.wishlist.filter((w) => w.endsAt <= Date.now()).length;

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <StatusBar style="dark" />
      <View style={{ flex: 1 }}>{content}</View>

      {/* Bottom tabs: always visible, Home is always one tap away */}
      <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        {TABS.map((t) => {
          const active = !flow && tab === t.key;
          return (
            <Pressable key={t.key} style={styles.tab} onPress={() => closeFlow(t.key)}>
              <View style={[styles.tabInner, active && styles.tabActive]}>
                <Text style={[styles.tabIcon, active && { color: colors.white }]}>{t.icon}</Text>
                <Text style={[styles.tabLabel, active && { color: colors.white }]}>{t.label}</Text>
                {t.key === 'wishlist' && readyCount > 0 && <View style={styles.badge} />}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// Simple full-screen message (setup or error)
function Message({ title, text }) {
  return (
    <View style={[styles.screen, styles.center, { padding: 30 }]}>
      <Text style={{ fontSize: 20, fontWeight: '800', color: colors.midnight, textAlign: 'center' }}>{title}</Text>
      <Text style={{ color: colors.grey, marginTop: 10, textAlign: 'center' }}>{text}</Text>
    </View>
  );
}

// Styles
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cloud },
  center: { justifyContent: 'center', alignItems: 'center' },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 8,
    paddingHorizontal: 8,
  },
  tab: { flex: 1, alignItems: 'center' },
  tabInner: { alignItems: 'center', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 12, minWidth: 72 },
  tabActive: { backgroundColor: colors.teal },
  tabIcon: { fontSize: 18, color: colors.grey },
  tabLabel: { fontSize: 12, color: colors.grey, marginTop: 2 },
  badge: { position: 'absolute', top: 4, right: 14, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.coral },
});
