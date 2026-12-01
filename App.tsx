import { Host, TextInput, type TextInputRef } from '@expo/ui';
import { StatusBar } from 'expo-status-bar';
import { useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

export default function App() {
  const inputRef = useRef<TextInputRef>(null);

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <Text style={styles.title}>Reply composer: keyboard after back</Text>
      <Text style={styles.note}>
        1. Tap the composer and type. 2. Press the system back gesture: the
        keyboard hides, the field keeps focus. 3. Tap Reply, which calls
        focus() on the still-focused field.
      </Text>

      <Text style={styles.label}>@expo/ui TextInput</Text>
      <Host style={styles.inputHost}>
        <TextInput
          ref={inputRef}
          placeholder="Write a reply"
        />
      </Host>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: '#fff', flex: 1, gap: 10, padding: 20, paddingTop: 56 },
  title: { color: '#111', fontSize: 20, fontWeight: '600' },
  note: { color: '#333', fontSize: 14, lineHeight: 20 },
  label: { color: '#666', fontSize: 12, marginTop: 8, textTransform: 'uppercase' },
  inputHost: {
    borderColor: '#c8c8c8',
    borderRadius: 10,
    borderWidth: 1,
    height: 56,
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
});
