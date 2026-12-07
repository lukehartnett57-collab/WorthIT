// Home screen: enter an item to check
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button, Card, Header } from '../components/UI';
import { colors, categories } from '../theme';

export default function HomeScreen({ data, onStart }) {
  // Form inputs
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');

  // Only allow a check when all fields are filled in
  const priceNumber = parseFloat(price.replace(',', '.'));
  const valid = name.trim().length > 0 && priceNumber > 0 && category;

  // Total of skipped purchases
  const moneyNotSpent = data.decisions
    .filter((d) => d.outcome === 'skipped')
    .reduce((sum, d) => sum + d.price, 0);

  // Start the Quick Check and clear the form
  function start() {
    onStart({ name: name.trim(), price: priceNumber, category });
    setName('');
    setPrice('');
    setCategory('');
  }

  // Screen layout
  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Header title="What are you thinking about buying?" subtitle="Turn price into perspective." />

      <Card style={styles.snapshot}>
        <Text style={styles.snapshotValue}>€{moneyNotSpent.toFixed(0)}</Text>
        <Text style={styles.snapshotLabel}>money not spent so far</Text>
      </Card>

      <Text style={styles.label}>Product name</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Wireless headphones"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Price (€)</Text>
      <TextInput
        style={styles.input}
        placeholder="0.00"
        keyboardType="decimal-pad"
        value={price}
        onChangeText={setPrice}
      />

      <Text style={styles.label}>Category</Text>
      <View style={styles.chips}>
        {categories.map((c) => (
          <Pressable
            key={c}
            onPress={() => setCategory(c)}
            style={[styles.chip, category === c && styles.chipActive]}
          >
            <Text style={[styles.chipText, category === c && { color: colors.white }]}>{c}</Text>
          </Pressable>
        ))}
      </View>

      <Button title="Is it WorthIT?" onPress={start} disabled={!valid} />

      {data.recent.length > 0 && (
        <>
          <Text style={[styles.label, { marginTop: 24 }]}>Recent checks</Text>
          {data.recent.slice(0, 5).map((r) => (
            <Card key={r.id} style={styles.recentRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.recentName}>{r.name}</Text>
                <Text style={styles.recentMeta}>
                  €{r.price.toFixed(2)} · {new Date(r.createdAt).toLocaleDateString()}
                </Text>
              </View>
              <Text style={[styles.recentScore, { color: r.color }]}>{r.score}</Text>
            </Card>
          ))}
        </>
      )}
    </ScrollView>
  );
}

// Styles
const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40 },
  snapshot: { backgroundColor: colors.mint, borderColor: colors.mint, flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  snapshotValue: { fontSize: 24, fontWeight: '800', color: colors.midnight },
  snapshotLabel: { color: colors.midnight },
  label: { fontWeight: '700', color: colors.midnight, marginBottom: 6, marginTop: 12 },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  chipActive: { backgroundColor: colors.teal, borderColor: colors.teal },
  chipText: { color: colors.midnight },
  recentRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, padding: 12 },
  recentName: { fontWeight: '700', color: colors.midnight },
  recentMeta: { color: colors.grey, marginTop: 2 },
  recentScore: { fontSize: 22, fontWeight: '800' },
});
