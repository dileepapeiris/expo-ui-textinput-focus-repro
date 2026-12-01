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

