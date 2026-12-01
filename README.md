# @expo/ui Android: `TextInput.focus()` does not show the keyboard when the field already has focus

Reproduction for [expo/expo#54647](https://github.com/expo/expo/issues/54647).

On Android, dismissing the keyboard with the system back gesture leaves the
`@expo/ui` `TextInput` focused. Calling `focus()` on it afterwards does nothing:
the field still reports focused and the keyboard stays hidden. `blur()` followed
by `focus()` reopens it.

## Versions

| Package | Version |
| --- | --- |
| `expo` | 58.1.0 |
| `@expo/ui` | 58.0.30 |
| `react-native` | 0.88.1 |

Device: emulator `Medium_Phone_API_37.0`, Android 17 (API 37), Gboard.
See [media/emulator-info.txt](media/emulator-info.txt). The AVD has a hardware
keyboard enabled, so Gboard shows its compact floating toolbar instead of the
full key layout; the `keyboard` line in the status block and the IME state in
the tap log are what to look at.

## Run

```sh
npm install
npx expo run:android
```

`@expo/ui` is not in Expo Go, so a development build is required. On
Android 17 the system asks for local network access on first launch; allow it.

## What the screen shows

A reply composer built with the universal `@expo/ui` `TextInput`, two buttons
and a status block:

- **Reply (focus())** calls `inputRef.current.focus()`.
- **blur() + focus()** calls `blur()` and then `focus()`, the workaround.
- The status block shows `focused` from the field's `onFocus` / `onBlur`,
  `keyboard` from React Native's `keyboardDidShow` / `keyboardDidHide`
  events, and the last call made.

Below it, a React Native `TextInput` with its own **Reply (RN focus())** button
for comparison.

## Steps

1. Tap the composer and type.
2. Press the system back gesture. The keyboard hides, the field keeps focus
   (`focused: true`).
3. Tap **Reply (focus())**.

## Results

Scripted with `adb` on 12/01/26; the IME state after each step comes from
`dumpsys input_method` ([media/tap-log.txt](media/tap-log.txt)).

| Step | focused | keyboard | IME `mInputShown` |
| --- | --- | --- | --- |
| Tap the field and type | true | shown | true |
| System back | true | hidden | false |
| **Reply (focus())** | true | hidden | **false** |
| **blur() + focus()** | true | shown | true |
| React Native field: tap, then system back | true | hidden | false |
| **Reply (RN focus())** | true | hidden | false |

Expected after **Reply (focus())**: the keyboard opens again. Actual: nothing
happens, the keyboard stays hidden.

![Keyboard shown, after back, after focus()](media/steps-02-03-04.png)

Left to right: typing with the keyboard shown, after the back gesture (field
still focused), after `focus()` (keyboard still hidden).

### React Native comparison

React Native's own `TextInput` behaves the same way on this emulator. Its
`focus()` goes through `TextInputState.focusTextInput`, which returns early
when the input is already the currently focused one
(`currentlyFocusedInputRef !== textField`), so no native `focus` command and no
keyboard request is sent. The `@expo/ui` behavior therefore matches React
Native core here rather than diverging from it; the difference is only that
`@expo/ui` reaches the native `focus` handler, which calls
`FocusRequester.requestFocus()` without showing the keyboard.

## Media

| File | Content |
| --- | --- |
| [media/01-initial.png](media/01-initial.png) | Cold start |
| [media/02-typing.png](media/02-typing.png) | Typing, keyboard shown |
| [media/03-after-back.png](media/03-after-back.png) | After the back gesture, field still focused |
| [media/04-after-focus-call.png](media/04-after-focus-call.png) | After `focus()`, keyboard still hidden |
| [media/05-after-blur-focus.png](media/05-after-blur-focus.png) | After `blur()` + `focus()`, keyboard shown |
| [media/06-rn-after-back.png](media/06-rn-after-back.png) | React Native field after the back gesture |
| [media/07-rn-after-focus-call.png](media/07-rn-after-focus-call.png) | React Native field after `focus()`, keyboard still hidden |
| [media/steps-02-03-04.png](media/steps-02-03-04.png) | Steps 2 to 4 side by side |
| [media/bug-recording.mp4](media/bug-recording.mp4) | Recording of the whole scripted run |
| [media/bug-recording.gif](media/bug-recording.gif) | Same recording as GIF |
| [media/tap-log.txt](media/tap-log.txt) | Timestamped steps with the IME state |
| [media/emulator-info.txt](media/emulator-info.txt) | Emulator, keyboard and host versions |

![Scripted run](media/bug-recording.gif)

## Likely cause

`packages/expo-ui/android/src/main/java/expo/modules/ui/textfield/TextFieldShared.kt`,
`rememberTextFieldCore`:

```kotlin
focus.handle {
  focusRequester.requestFocus()
}
```

`FocusRequester.requestFocus()` is a no-op on a node that already has focus, so
no new input session starts and the IME stays hidden. Compose's own tap
handling also calls `SoftwareKeyboardController.show()`; the `focus` handler
does not.

## Fix

[patches/expo-ui-android-textinput-focus-keyboard.diff](patches/expo-ui-android-textinput-focus-keyboard.diff)
reads `LocalSoftwareKeyboardController.current` in `rememberTextFieldCore` and
calls `keyboardController?.show()` after `focusRequester.requestFocus()` in the
`focus` handler. `show()` is a no-op while the keyboard is already visible, so
`focus()` on an unfocused field behaves as before.

To try it, apply the patch to `node_modules/@expo/ui/android`, remove the
`android.publication` block from `node_modules/@expo/ui/expo-module.config.json`
so Gradle compiles the module from source instead of the prebuilt AAR, and run
`npx expo run:android` again.

Same scripted run with the patch ([media/fixed-tap-log.txt](media/fixed-tap-log.txt)):

| Step | Published 58.0.30 | With the patch |
| --- | --- | --- |
| System back | keyboard hidden, focused | keyboard hidden, focused |
| **Reply (focus())** | keyboard hidden | **keyboard shown** |
| **blur() + focus()** | keyboard shown | keyboard shown |
| React Native **Reply (RN focus())** | keyboard hidden | keyboard hidden (unchanged) |

![After focus(): before and after the fix](media/before-after-focus-call.png)

Left: published package, `focus()` leaves the keyboard hidden. Right: with the
patch, the keyboard is back.

| File | Content |
| --- | --- |
| [media/fixed-04-after-focus-call.png](media/fixed-04-after-focus-call.png) | After `focus()` with the patch, keyboard shown |
| [media/before-after-focus-call.png](media/before-after-focus-call.png) | The `focus()` step before and after, side by side |
| [media/fixed-01-initial.png](media/fixed-01-initial.png) to [media/fixed-07-rn-after-focus-call.png](media/fixed-07-rn-after-focus-call.png) | Every step with the patch |
| [media/fixed-recording.mp4](media/fixed-recording.mp4) | Recording of the scripted run with the patch |
| [media/fixed-recording.gif](media/fixed-recording.gif) | Same recording as GIF |
| [media/fixed-tap-log.txt](media/fixed-tap-log.txt) | Timestamped steps with the IME state, with the patch |

![Scripted run with the patch](media/fixed-recording.gif)

## Workaround

Call `blur()` before `focus()` so a real focus transition happens.
