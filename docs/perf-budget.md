# PERFORMANCE & ACCESSIBILITY BUDGETS

## 1. Core Web Vitals Targets
- **Largest Contentful Paint (LCP)**: ≤ 1.8 seconds on 4G connections.
- **Interaction to Next Paint (INP)**: ≤ 150 ms across all interactive inputs.
- **Cumulative Layout Shift (CLS)**: ≤ 0.02 (zero unreserved layout movements).

## 2. Resource Budgets
- **External Sound Files**: 0 KB (Synthesized entirely via Web Audio API oscillators).
- **External Image Dependencies**: Minimal vector and SVG icons; portrait fallbacks rendered with styled vector shapes.
- **3D Triangles**: Controlled procedural geometric primitives (`CylinderGeometry`, `OctahedronGeometry`, `SphereGeometry`), strictly kept under 50,000 triangles total.
- **FPS Target**: Consistent 60 FPS on desktop; 30+ FPS adaptive hold on mobile devices with automated DPR downscaling.

## 3. WCAG 2.2 AA Compliance
- Accessible text mode tour provided in Explore Mode ensuring 100% of 3D data nodes are readable and navigable via keyboard.
- High Contrast (`theme-hc`) mode featuring pure black backgrounds and high-visibility focus borders.
- Full screen reader labels on icon-only buttons (`aria-label`).
