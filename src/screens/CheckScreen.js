// Quick Check: one question at a time (linear "wizard" navigation)
import { useEffect, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card, Header } from '../components/UI';
import { QUESTIONS } from '../score';
import { colors } from '../theme';

export default function CheckScreen({ item, onCancel, onFinish }) {
  // Current question and saved answers
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const question = QUESTIONS[step];

  // Back button: previous question or cancel
  function goBack() {
    if (step === 0) onCancel();
    else setStep(step - 1); // answers are kept when going back
    return true;
  }

  // Android hardware back button goes back one question
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', goBack);
    return () => sub.remove();
  });

  // Save the answer and go to the next question
  function choose(value) {
    const next = { ...answers, [question.key]: value };
    setAnswers(next);
    if (step < QUESTIONS.length - 1) setStep(step + 1);
    else onFinish({ ...item, ...next });
  }

  // Screen layout
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Header title="Quick Check" subtitle={`Question ${step + 1} of ${QUESTIONS.length}`} onBack={goBack} />

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${((step + 1) / QUESTIONS.length) * 100}%` }]} />
      </View>

      <Card style={styles.item}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemPrice}>€{item.price.toFixed(2)}</Text>
      </Card>

      <Text style={styles.question}>{question.title}</Text>
      {question.options.map((o) => {
        const selected = answers[question.key] === o.value;
        return (
          <Pressable
            key={o.value}
            onPress={() => choose(o.value)}
            style={({ pressed }) => [styles.option, selected && styles.optionActive, pressed && { opacity: 0.7 }]}
          >
            <Text style={[styles.optionText, selected && { color: colors.white }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

// Styles
const styles = StyleSheet.create({
  container: { padding: 20 },
  progressTrack: { height: 6, backgroundColor: colors.border, borderRadius: 3, marginBottom: 16 },
  progressFill: { height: 6, backgroundColor: colors.teal, borderRadius: 3 },
  item: { flexDirection: 'row', justifyContent: 'space-between' },
  itemName: { fontWeight: '700', color: colors.midnight, flex: 1 },
  itemPrice: { fontWeight: '700', color: colors.teal },
  question: { fontSize: 22, fontWeight: '800', color: colors.midnight, marginVertical: 16 },
  option: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 18,
    marginBottom: 10,
  },
  optionActive: { backgroundColor: colors.teal, borderColor: colors.teal },
  optionText: { fontSize: 16, fontWeight: '600', color: colors.midnight },
});
