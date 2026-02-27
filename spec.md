# Smart Trip Planner Ranchi

## Current State
- Leaflet.js map centered on Ranchi with origin/destination text inputs
- Route planning via OSRM routing and Nominatim geocoding
- Bottom navigation: Home, History, Modes, Explore, Profile tabs
- Trip history stored on-chain via Motoko backend
- Profile management on-chain
- No dark mode toggle
- No AI chatbot

## Requested Changes (Diff)

### Add
- **Tap-to-select location on map**: Clicking the Leaflet map sets the origin or destination coordinates. After tapping, a label shows the picked location (reverse geocoded via Nominatim). A small "pin mode" toggle lets the user choose whether the next tap sets the Origin or Destination.
- **AI Trip Assistant chatbot**: A floating chat button (bottom-right, above nav bar) that opens a chat panel. The chatbot has pre-programmed responses covering: route planning help, travel mode comparisons (walking/bus/auto), Ranchi landmarks, CO2/cost estimates, and general app usage tips. Responds to keywords like "route", "walk", "bus", "auto", "cost", "pollution", "explore", "history", "Ranchi", "help". Falls back to a helpful default if no keyword matches.
- **Dark mode toggle**: A sun/moon icon button in the Home tab header (or accessible globally) that toggles dark/light mode. Persists to localStorage.

### Modify
- **HomeTab**: Add MapClickHandler component inside MapContainer to capture click events. Add "Pin Mode" toggle UI (small Origin/Destination selector shown on map). Reverse-geocode clicked coordinates to populate input fields. Add dark mode toggle button in header card. Add chatbot FAB (floating action button).
- **App.tsx**: Add dark mode state and toggle, apply `dark` class to root element. Pass dark mode state down to relevant components.

### Remove
- Nothing removed.

## Implementation Plan
1. Add dark mode state in App.tsx, persist to localStorage, apply `dark` class to container div.
2. Add dark mode toggle icon button in HomeTab header card.
3. Add MapClickHandler inside MapContainer: captures lat/lng, calls Nominatim reverse geocode, fills origin or destination input based on active pin mode.
4. Add "tap to set" pin mode selector (Origin / Destination toggle) shown as a small floating pill on the map.
5. Create AIChatbot component with a floating button and slide-up chat panel. Implement keyword-based response engine covering route help, modes, landmarks, costs, pollution, and app usage. Include suggested quick-reply buttons.
6. Render AIChatbot globally in App.tsx so it appears across all tabs.
