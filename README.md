# KisanTwin — Zero-Hardware Virtual Farm Companion & Community Pest Radar

**Team CODEVERSE** — Aneesh Acharya & Tripthi H Padmashali  
Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi  
*Track: Bharat Innovates – Technology for Developing Affordable and Scalable Solutions for Agriculture*

## Overview
KisanTwin creates a zero-hardware virtual replica of a smallholder farm using satellite imagery, local weather models, wind-vector pest risk mapping, local mandi rates, and vernacular voice guidance in **English**, **Kannada (ಕನ್ನಡ)**, **Hindi (हिन्दी)**, **Marathi (मराठी)**, and **Tamil (தமிழ்)**.

## 4-Step Methodology
1. **Farm GPS Onboarding**: One-tap village/crop selection or automatic GPS pinning (`₹0` hardware cost).
2. **Daily Water-Balance Model**: Combines Sentinel-2 vegetation (`NDVI`), evapotranspiration (`ET₀`), rainfall, and temperature to guide irrigation and prevent fertilizer wash-off before heavy rain.
3. **Wind & Humidity Risk Mapping (Community Pest Radar)**: An early symptom report triggers a directional fungal-spore risk plume to alert registered downwind farms 48–72 hours before visible damage.
4. **Voice Guidance & Mandi Check**: Delivers spoken advice via WhatsApp voice note or phone call, checked against local mandi modal prices for financial viability.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run lint
npm run build
```

## GitHub Pages Deployment
Includes `.github/workflows/deploy.yml` to automatically build and deploy `dist/` to GitHub Pages on push to `main`.
