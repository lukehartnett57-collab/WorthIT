// Small reusable building blocks
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

// Button (teal or outline)
export function Button({ title, onPress, variant = 'primary', disabled, style }) {
  const outline = variant === 'outline';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        outline ? styles.outline : styles.primary,
        disabled && { opacity: 0.4 },
        pressed && { opacity: 0.7 },
        style,
      ]}
    >
      <Text style={[styles.buttonText, outline && { color: colors.midnight }]}>{title}</Text>
    </Pressable>
  );
}

// White card box
export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

// Screen header with logo, title and back button
export function Header({ title, subtitle, onBack }) {
  return (
    <View style={{ marginBottom: 16 }}>
      <View style={styles.headerRow}>
        {onBack ? (
          <Pressable onPress={onBack} hitSlop={12}>
            <Text style={styles.back}>‹ Back</Text>
          </Pressable>
        ) : (
          <View />
        )}
        <Text style={styles.logo}>
          Worth<Text style={{ color: colors.teal }}>IT</Text>
          <Text style={{ color: colors.coral }}>?</Text>
        </Text>
      </View>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

// Styles
const styles = StyleSheet.create({
  button: {
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  primary: { backgroundColor: colors.teal },
  outline: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
  buttonText: { color: colors.white, fontWeight: '700', fontSize: 16 },
  card: {
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
  },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  back: { fontSize: 16, color: colors.grey },
  logo: { fontSize: 18, fontWeight: '800', color: colors.midnight },
  title: { fontSize: 26, fontWeight: '800', color: colors.midnight },
  subtitle: { fontSize: 15, color: colors.grey, marginTop: 4 },
});
