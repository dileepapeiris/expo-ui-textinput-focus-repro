import { Host, TextInput, type TextInputRef } from '@expo/ui';
import { StatusBar } from 'expo-status-bar';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput as RNTextInput,
  View,
} from 'react-native';

export default function App() {
  const inputRef = useRef<TextInputRef>(null);
  const rnInputRef = useRef<ComponentRef<typeof RNTextInput>>(null);
  const [focused, setFocused] = useState(false);
  const [keyboardShown, setKeyboardShown] = useState(false);
  const [lastCall, setLastCall] = useState('none yet');

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setKeyboardShown(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardShown(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const reply = () => {
    inputRef.current?.focus();
    setLastCall(`focus() while focused=${focused}`);
  };

  const replyWithBlur = () => {
    inputRef.current?.blur();
    inputRef.current?.focus();
    setLastCall('blur() then focus()');
  };

  const replyRN = () => {
    rnInputRef.current?.focus();
    setLastCall(`RN focus() while focused=${rnInputRef.current?.isFocused() ?? false}`);
  };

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
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
      </Host>
      <View style={styles.row}>
        <Pressable style={[styles.button, styles.rowButton]} onPress={reply} testID="reply">
          <Text style={styles.buttonText}>Reply (focus())</Text>
        </Pressable>
        <Pressable style={[styles.buttonOutline, styles.rowButton]} onPress={replyWithBlur} testID="reply-blur">
          <Text style={styles.buttonOutlineText}>blur() + focus()</Text>
        </Pressable>
      </View>

      <View style={styles.status}>
        <Text style={styles.mono}>focused: {String(focused)}</Text>
        <Text style={styles.mono}>keyboard: {keyboardShown ? 'shown' : 'hidden'}</Text>
        <Text style={styles.mono}>last call: {lastCall}</Text>
      </View>

      <Text style={styles.label}>React Native TextInput (comparison)</Text>
      <View style={styles.rnBlock}>
        <RNTextInput ref={rnInputRef} placeholder="Write a reply" style={styles.rnInput} />
        <Pressable style={styles.button} onPress={replyRN} testID="reply-rn">
          <Text style={styles.buttonText}>Reply (RN focus())</Text>
        </Pressable>
      </View>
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
  row: { flexDirection: 'row', gap: 10 },
  button: {
    alignItems: 'center',
    backgroundColor: '#111',
    borderRadius: 10,
    paddingVertical: 14,
  },
  buttonText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  buttonOutline: {
    alignItems: 'center',
    borderColor: '#111',
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 14,
  },
  rowButton: { flex: 1 },
  buttonOutlineText: { color: '#111', fontSize: 15, fontWeight: '600' },
  status: { backgroundColor: '#f3f3f3', borderRadius: 10, gap: 4, padding: 14 },
  mono: { color: '#111', fontFamily: 'monospace', fontSize: 14 },
  rnBlock: { gap: 10 },
  rnInput: {
    borderColor: '#c8c8c8',
    borderRadius: 10,
    borderWidth: 1,
    fontSize: 16,
    height: 56,
    paddingHorizontal: 14,
  },
});
