# Bottom sheet · Expo SDK 54

Use Node 24. Run `npm ci` here, then `npm run web` for a browser preview or `npm start` with a compatible Expo client or development build. The project opens Trip details. To try Seat picker, replace the contents of App.tsx in a working copy with the following line and reload.

```tsx
export { default } from "./SeatPicker";
```

Both files export complete screens. In an existing Expo SDK 54 app, install dependencies with `npx expo install react-native-reanimated react-native-worklets` and import the chosen default export. Flight and booking data are local examples. Test gestures, screen readers and system back navigation on your target devices.
