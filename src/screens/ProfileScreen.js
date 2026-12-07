// Profile screen: name, hourly wage and default cooling-off
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button, Card, Header } from '../components/UI';
import { colors } from '../theme';

export default function ProfileScreen({ profile, onSave, onReset }) {
  // Form fields
  const [name, setName] = useState(profile.name);
  const [wage, setWage] = useState(String(profile.hourlyWage || ''));
  const [coolOff, setCoolOff] = useState(profile.defaultCoolOff);

  // Save the profile to Firebase
  function save() {
    const hourlyWage = parseFloat(wage.replace(',', '.')) || 0;
    onSave({ name: name.trim(), hourlyWage, defaultCoolOff: coolOff });
    Alert.alert('Saved', 'Your profile has been updated.');
  }

  // Ask to confirm, then delete all data
  function reset() {
    Alert.alert('Reset all data?', 'This deletes your checks, wishlist and insights.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: onReset },
    ]);
  }

  // Screen layout
  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Header title="Profile" subtitle="Used to turn prices into work hours." />

      <Card>
        <Text style={styles.label}>Your name</Text>
        <TextInput style={styles.input} placeholder="e.g. Alex" value={name} onChangeText={setName} />

        <Text style={styles.label}>Hourly wage after tax (€)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. 15.00"
          keyboardType="decimal-pad"
          value={wage}
          onChangeText={setWage}
        />
        <Text style={styles.hint}>Leave empty or 0 if you have no regular income. Work time is then left out of the score.</Text>

        <Text style={styles.label}>Default cooling-off period</Text>
        <View style={styles.row}>
          {[24, 48, 72].map((h) => (
            <Pressable key={h} onPress={() => setCoolOff(h)} style={[styles.chip, coolOff === h && styles.chipActive]}>
              <Text style={[styles.chipText, coolOff === h && { color: colors.white }]}>{h} hours</Text>
            </Pressable>
          ))}
        </View>
      </Card>

      <Button title="Save Changes" onPress={save} />
      <Button title="Reset all data" variant="outline" onPress={reset} />
    </ScrollView>
  );
}

// Styles
const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40 },
  label: { fontWeight: '700', color: colors.midnight, marginBottom: 6, marginTop: 12 },
  input: {
    backgroundColor: colors.cloud,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
  },
  hint: { color: colors.grey, fontSize: 13, marginTop: 6 },
  row: { flexDirection: 'row', gap: 8 },
  chip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.teal, borderColor: colors.teal },
  chipText: { fontWeight: '600', color: colors.midnight },
});
