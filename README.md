# Monthly Budget Planner

A mobile app (React Native with Expo) that plans grocery spending around a monthly budget.

## What it does

- Splits a monthly budget into groceries and restaurants, and shows a limit for the next seven days
- Keeps prices and flyer deals for Walmart, Sobeys, Dominion, No Frills and any local store you add
- Builds a weekly list from your items, using the cheapest known price for each
- Suggests ways to save
- Sends a weekly reminder to check the flyers

Prices and deals are **typed in by hand**. The app does not download flyers, and it does not
send alerts when a store changes a price. Data stays on the phone.

## Run it

```bash
npm install
```

iPhone simulator (needs Xcode and CocoaPods):

```bash
LANG=en_US.UTF-8 npx expo run:ios --configuration Release
```

Your own iPhone: plug it in, then run the command below. The first time, open `ios/*.xcworkspace`
in Xcode and pick your Apple ID under Signing & Capabilities. With a free Apple ID the app
stops opening after 7 days until you install it again.

```bash
LANG=en_US.UTF-8 npx expo run:ios --configuration Release --device
```

Android (needs Android Studio; not yet tried on a device or emulator):

```bash
npx expo run:android --variant release
```

## Check it

```bash
npm test
npm run typecheck
```
