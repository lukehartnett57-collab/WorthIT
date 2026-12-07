// Insights screen: spending stats and recent decisions
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card, Header } from '../components/UI';
import { colors } from '../theme';

export default function InsightsScreen({ data }) {
  // Work out the stats
  const { decisions, recent, profile } = data;
  const skipped = decisions.filter((d) => d.outcome === 'skipped');
  const bought = decisions.filter((d) => d.outcome === 'bought');
  const moneyNotSpent = skipped.reduce((s, d) => s + d.price, 0);
  const hoursSaved = profile.hourlyWage > 0 ? moneyNotSpent / profile.hourlyWage : 0;
  const avgScore = recent.length ? Math.round(recent.reduce((s, r) => s + r.score, 0) / recent.length) : 0;

  // Count checks per category
  const byCategory = {};
  recent.forEach((r) => (byCategory[r.category] = (byCategory[r.category] || 0) + 1));
  const topCategories = Object.entries(byCategory).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const maxCount = topCategories.length ? topCategories[0][1] : 1;

  // Screen layout
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Header title="Your Insights" subtitle="Small pauses. More thoughtful choices." />

      <Card style={{ backgroundColor: colors.mint, borderColor: colors.mint }}>
        <Text style={styles.big}>€{moneyNotSpent.toFixed(0)}</Text>
        <Text style={styles.caption}>Money you decided not to spend</Text>
      </Card>

      <View style={styles.row}>
        <Card style={styles.half}>
          <Text style={styles.stat}>{hoursSaved.toFixed(1)}h</Text>
          <Text style={styles.caption}>Work hours saved</Text>
        </Card>
        <Card style={styles.half}>
          <Text style={styles.stat}>{avgScore || '-'}</Text>
          <Text style={styles.caption}>Average score</Text>
        </Card>
      </View>

      <View style={styles.row}>
        <Card style={styles.half}>
          <Text style={[styles.stat, { color: colors.coral }]}>{skipped.length}</Text>
          <Text style={styles.caption}>Purchases skipped</Text>
        </Card>
        <Card style={styles.half}>
          <Text style={[styles.stat, { color: colors.midnight }]}>{bought.length}</Text>
          <Text style={styles.caption}>Purchases made</Text>
        </Card>
      </View>

      <Card>
        <Text style={styles.sectionTitle}>Most considered categories</Text>
        {topCategories.length === 0 && <Text style={styles.caption}>No checks yet.</Text>}
        {topCategories.map(([cat, count]) => (
          <View key={cat} style={styles.barRow}>
            <Text style={styles.barLabel}>{cat}</Text>
            <View style={styles.barTrack}>
              <View style={[styles.barFill, { width: `${(count / maxCount) * 100}%` }]} />
            </View>
            <Text style={styles.barCount}>{count}</Text>
          </View>
        ))}
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Recent decisions</Text>
        {decisions.length === 0 && <Text style={styles.caption}>Buy or skip something to see it here.</Text>}
        {decisions.slice(0, 8).map((d) => (
          <View key={d.id} style={styles.decision}>
            <Text style={{ flex: 1, color: colors.midnight }}>{d.name}</Text>
            <Text style={{ color: d.outcome === 'skipped' ? colors.teal : colors.grey, fontWeight: '700' }}>
              {d.outcome === 'skipped' ? `Skipped €${d.price.toFixed(0)}` : `Bought €${d.price.toFixed(0)}`}
            </Text>
          </View>
        ))}
      </Card>
    </ScrollView>
  );
}

// Styles
const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40 },
  big: { fontSize: 36, fontWeight: '800', color: colors.midnight },
  stat: { fontSize: 26, fontWeight: '800', color: colors.teal },
  caption: { color: colors.grey, marginTop: 2 },
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  sectionTitle: { fontWeight: '800', color: colors.midnight, marginBottom: 10 },
  barRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  barLabel: { width: 95, color: colors.midnight },
  barTrack: { flex: 1, height: 8, backgroundColor: colors.border, borderRadius: 4 },
  barFill: { height: 8, backgroundColor: colors.teal, borderRadius: 4 },
  barCount: { width: 24, textAlign: 'right', color: colors.grey },
  decision: { flexDirection: 'row', paddingVertical: 6, borderTopWidth: 1, borderTopColor: colors.border },
});
