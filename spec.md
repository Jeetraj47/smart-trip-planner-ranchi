# Smart Trip Planner - Ranchi

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Home screen with Leaflet.js map centered on Ranchi, Jharkhand, India
- Origin and Destination input fields with geocoding support (OpenStreetMap Nominatim API - free, no key needed)
- Route calculation and display using Leaflet Routing Machine or OSRM (free routing API)
- Bottom navigation bar: Home, History, Modes, Toolbox, Profile
- Mode Selector screen with travel cards: Walking, Auto (rickshaw), Bus
  - Each card shows: Time (estimated), Money (cost in INR based on Ranchi rates), Pollution (CO2 in grams)
  - Calculations based on distance:
    - Walking: 0g CO2, 0 INR, speed ~5 km/h
    - Bus: 80g CO2/km, ~8 INR base + 2 INR/km, speed ~20 km/h
    - Auto: 120g CO2/km, ~30 INR base + 12 INR/km, speed ~25 km/h
- Exploration screen "Things to Explore" - grid of famous Ranchi landmarks with images
- Trip history screen (stores past searches in backend)
- Profile screen (basic user info display)
- Backend: store trip history (origin, destination, distance, selected mode, timestamp)

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Backend: Motoko canister to store trip history records (origin, destination, distance, mode, timestamp) with add/get functions
2. Frontend: 
   - App shell with bottom navigation (5 tabs)
   - Home tab: Leaflet map centered on Ranchi + origin/destination inputs + route display
   - Route calculation via OSRM free API (no API key needed)
   - Modes tab: travel cards with computed metrics (time, cost, CO2) based on route distance
   - Explore tab: grid of Ranchi famous places with static curated images
   - History tab: list of past trips from backend
   - Profile tab: basic profile placeholder
3. State management: route distance flows from map to mode cards for real-time metric calculation
