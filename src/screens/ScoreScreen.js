// Score screen: shows the WorthIT Score and Buy / Wait / Skip
import { useEffect, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Header } from '../components/UI';
import { colors } from '../theme';

export default function ScoreScreen({ result, onBack, onWait, onBuy, onSkip }) {
  // Chosen cooling-off period
  const [hours, setHours] = useState(result.coolOff);

  // Android back button returns home
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => sub.remove();
  });

  // Screen layout
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Header title="WorthIT Score" onBack={onBack} />

      <Card style={styles.item}>
        <Text style={styles.itemName}>{result.name}</Text>
        <Text style={styles.itemPrice}>€{result.price.toFixed(2)}</Text>
      </Card>

      <View style={styles.ringWrap}>
        <View style={[styles.ring, { borderColor: result.color }]}>
          <Text style={[styles.score, { color: result.color }]}>{result.score}</Text>
          <Text style={styles.outOf}>/100</Text>
        </View>
        <Text style={[styles.verdict, { color: result.color }]}>{result.label}</Text>
      </View>

      <Card>
        {result.reasons.map((r) => (
          <View key={r.title} style={styles.reason}>
            <View style={{ flex: 1 }}>
              <Text style={styles.reasonTitle}>{r.title}</Text>
              <Text style={styles.reasonText}>{r.text}</Text>
            </View>
            <Text style={[styles.points, { color: r.points > 0 ? colors.teal : r.points < 0 ? colors.coral : colors.grey }]}>
              {r.points > 0 ? '+' : ''}
              {r.points}
            </Text>
          </View>
        ))}
      </Card>

      <Card style={{ backgroundColor: colors.cloud }}>
        <Text style={styles.reasonTitle}>Recommended</Text>
        <Text style={styles.reasonText}>
          {result.score >= 75
            ? 'Looks like good value. Buy it if you are ready, or wait a day to be sure.'
            : `Wait ${result.coolOff} hours before deciding.`}
        </Text>
      </Card>

      <Text style={styles.coolLabel}>Cooling-off period</Text>
      <View style={styles.hoursRow}>
        {[24, 48, 72].map((h) => (
          <Pressable key={h} onPress={() => setHours(h)} style={[styles.hourChip, hours === h && styles.hourActive]}>
            <Text style={[styles.hourText, hours === h && { color: colors.white }]}>{h}h</Text>
          </Pressable>
        ))}
      </View>

      <Button title={`Add to Wishlist / Wait ${hours}h`} onPress={() => onWait(hours)} />
      <View style={styles.row}>
        <Button title="Buy It" variant="outline" onPress={onBuy} style={{ flex: 1 }} />
        <Button title="Skip It" variant="outline" onPress={onSkip} style={{ flex: 1 }} />
      </View>
    </ScrollView>
  );
}

// Styles
const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40 },
  item: { flexDirection: 'row', justifyContent: 'space-between' },
  itemName: { fontWeight: '700', color: colors.midnight, flex: 1 },
  itemPrice: { fontWeight: '700', color: colors.teal },
  ringWrap: { alignItems: 'center', marginVertical: 12 },
  ring: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  score: { fontSize: 48, fontWeight: '800' },
  outOf: { color: colors.grey, marginTop: -4 },
  verdict: { fontSize: 20, fontWeight: '800', marginTop: 10 },
  reason: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  reasonTitle: { fontWeight: '700', color: colors.midnight },
  reasonText: { color: colors.grey, marginTop: 2 },
  points: { fontWeight: '800', fontSize: 16, marginLeft: 8 },
  coolLabel: { fontWeight: '700', color: colors.midnight, marginTop: 4 },
  hoursRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  hourChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  hourActive: { backgroundColor: colors.midnight, borderColor: colors.midnight },
  hourText: { fontWeight: '700', color: colors.midnight },
  row: { flexDirection: 'row', gap: 10 },
});
