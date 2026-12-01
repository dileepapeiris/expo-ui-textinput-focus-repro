import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

export default function App() {

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <Text style={styles.title}>Reply composer: keyboard after back</Text>
      <Text style={styles.note}>
        1. Tap the composer and type. 2. Press the system back gesture: the
        keyboard hides, the field keeps focus. 3. Tap Reply, which calls
        focus() on the still-focused field.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: '#fff', flex: 1, gap: 10, padding: 20, paddingTop: 56 },
  title: { color: '#111', fontSize: 20, fontWeight: '600' },
  note: { color: '#333', fontSize: 14, lineHeight: 20 },
});
