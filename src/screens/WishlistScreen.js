// Wishlist screen: items cooling off before a decision
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Header } from '../components/UI';
import { colors } from '../theme';

// Turns time left into hours and minutes
function timeLeft(ms) {
  const totalMin = Math.ceil(ms / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export default function WishlistScreen({ wishlist, onBuy, onSkip, onKeepWaiting, onDecideNow }) {
  // Re-render every 30 seconds so the countdowns stay up to date
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  // Screen layout
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Header title="My Wishlist" subtitle="A little time before you decide." />

      {wishlist.length === 0 && (
        <Card>
          <Text style={styles.empty}>
            Nothing cooling off right now. When you choose "Wait" on a score, the item lands here.
          </Text>
        </Card>
      )}

      {wishlist.map((item) => {
        const remaining = item.endsAt - now;
        const ready = remaining <= 0;
        return (
          <Card key={item.id}>
            <View style={styles.top}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.price}>€{item.price.toFixed(2)}</Text>
            </View>
            <Text style={{ color: item.color, marginTop: 4 }}>WorthIT Score: {item.score}</Text>

            {ready ? (
              <>
                <Text style={styles.ready}>Cooling-off over. Still want it?</Text>
                <View style={styles.row}>
                  <Button title="Buy It" onPress={() => onBuy(item)} style={{ flex: 1 }} />
                  <Button title="Keep Waiting" variant="outline" onPress={() => onKeepWaiting(item)} style={{ flex: 1 }} />
                  <Button title="Skip It" variant="outline" onPress={() => onSkip(item)} style={{ flex: 1 }} />
                </View>
              </>
            ) : (
              <View style={styles.waitRow}>
                <Text style={styles.waiting}>⏸ {timeLeft(remaining)} remaining</Text>
                <Pressable onPress={() => onDecideNow(item)} hitSlop={10}>
                  <Text style={styles.link}>Decide now</Text>
                </Pressable>
              </View>
            )}
          </Card>
        );
      })}
    </ScrollView>
  );
}

// Styles
const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40 },
  empty: { color: colors.grey, lineHeight: 20 },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  name: { fontWeight: '800', fontSize: 16, color: colors.midnight, flex: 1 },
  price: { fontWeight: '800', fontSize: 16, color: colors.midnight },
  ready: { fontWeight: '700', color: colors.midnight, marginTop: 12 },
  row: { flexDirection: 'row', gap: 6 },
  waitRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  waiting: { color: colors.grey },
  link: { color: colors.teal, fontWeight: '700' },
});
