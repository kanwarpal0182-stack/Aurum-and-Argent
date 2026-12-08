# Aurum & Argent

A refined, responsive precious-metals dashboard for indicative gold and silver spot-price tracking, INR conversions, metal-value calculations and jewellery cost estimates.

## Features

- Responsive luxury-inspired design for desktop and mobile.
- Gold (XAU) and silver (XAG) international spot reference prices.
- USD-to-INR conversion and indicative INR per-gram / per-weight estimates.
- 24K, 22K and 18K gold reference calculations; silver gram, 10g, 100g and kilogram values.
- Gold-to-silver ratio and FX reference indicator.
- Session-only chart based on observations collected while the page is open.
- Metal value calculator and illustrative jewellery estimate calculator.
- Automatic refresh every 60 seconds.

## Run locally

No build step is required. Open `index.html` in a browser, or serve this folder with any static web server.

## Data sources and important limitations

- Gold and silver spot reference data: `https://api.gold-api.com/price/XAU` and `https://api.gold-api.com/price/XAG`.
- USD/INR reference conversion: `https://open.er-api.com/v6/latest/USD`.
- Requests are made from the visitor's browser. Availability, CORS policy, update frequency and provider terms can change.
- INR conversions are indicative calculations from international spot prices. They are **not** Indian city retail prices, IBJA rates, jeweller quotations or guaranteed transaction prices.
- The chart only plots observations collected during the current browser session; it is not a historical market-data chart.
- The jewellery estimator is illustrative and does not determine the tax or final billing practices of any jeweller.
- The project currently has no backend proxy, account system, alerts, admin panel or guaranteed real-time feed.

## Disclaimer

For educational and informational use only. This website does not provide investment advice, trading recommendations or an offer to buy or sell precious metals. Verify prices, purity, taxes and fees with a trusted local provider before making a transaction.
