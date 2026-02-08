# Stone Voice Agent Platform — Frontend Spec 01: Design System & App Shell

## Overview

This is a React-based mobile-first web application for kidney stone prevention. The design aesthetic is clean and medical but not clinical, inspired by Apple Health and modern fintech platforms. The entire app should feel trustworthy, minimal, and focused on clarity. All styling should prioritize mobile devices (max-width 420px), with responsive centering on larger screens.

---

## Design System

### Color Palette

- **Primary Color**: Dark blue `#1E3A5F` — used for headings, buttons, and key UI elements
- **Accent Color**: Bright blue `#2563EB` — used for interactive elements, links, and call-to-action buttons
- **Background**: White `#FFFFFF` — clean, medical appearance
- **Text Primary**: Near-black `#0F172A` — body text and default text color
- **Text Secondary**: Gray `#64748B` — labels, secondary information, disabled states
- **Border/Divider**: Light gray `#E2E8F0` — subtle lines between sections
- **Success**: Green `#059669` — for confirmation messages, positive trends, and good lab values
- **Error/Alert**: Red `#DC2626` — for validation errors, alerts, and out-of-range lab values
- **Warning**: Orange `#D97706` — for caution states and items needing attention
- **Background Secondary**: Off-white `#F8FAFC` — subtle background for sections, cards

### Typography

Use system font stack for optimal performance and familiarity:

```
font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', system-ui, sans-serif;
```

**Type Scale & Weights:**

- **Heading 1 (H1)**: 32px, weight 700, line-height 1.2 — page titles and major sections
- **Heading 2 (H2)**: 24px, weight 700, line-height 1.3 — section headers
- **Heading 3 (H3)**: 18px, weight 600, line-height 1.4 — subsection headers
- **Body Regular**: 16px, weight 400, line-height 1.5 — standard body text
- **Body Small**: 14px, weight 400, line-height 1.5 — secondary text, labels
- **Body Tiny**: 12px, weight 400, line-height 1.4 — captions, metadata
- **Button Text**: 16px, weight 600, line-height 1.5 — button labels

### Spacing Scale

Use consistent 8px increments for all spacing (margin, padding, gaps):

- **xs**: 4px
- **sm**: 8px
- **md**: 16px
- **lg**: 24px
- **xl**: 32px
- **2xl**: 48px
- **3xl**: 64px

Typical usage:
- Padding inside cards/sections: 16px–24px
- Margin between major sections: 24px–32px
- Padding within buttons: 12px (vertical) × 16px (horizontal)
- Gap between form fields: 16px
- Gap between list items: 12px

### Border Radius

- **No radius on main containers** (flat medical aesthetic)
- **Buttons**: 8px border-radius
- **Card/panel elements**: 8px border-radius
- **Input fields**: 6px border-radius
- **Icons/small elements**: 4px border-radius

### Shadows & Depth

Minimal shadow usage to maintain clean aesthetic:

- **Subtle elevation (cards, modals)**: `0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)`
- **Medium elevation (floating elements)**: `0 4px 6px rgba(0, 0, 0, 0.1), 0 2px 4px rgba(0, 0, 0, 0.06)`
- **Top bar/Header**: Use 1px bottom border `#E2E8F0` instead of shadow for definition

### Focus States & Interactions

- **Focus ring on inputs/buttons**: 2px solid `#2563EB` outline with 2px offset
- **Hover state on buttons**: Darken accent/primary color by 10% (use CSS filter or opacity)
- **Active state**: Darken by 15%
- **Disabled state**: Use `#CBD5E1` gray with 50% opacity text

---

## App Shell Structure

### Top Bar / Header

**Fixed positioning** at the top of the app, responsive and always visible.

**Layout:**
- Height: 56px (44px on mobile for native feel)
- Padding: 8px on sides (left and right)
- Background: White with 1px bottom border (`#E2E8F0`)
- Flex layout with space-between: left side and right side

**Left side:**
- Brand name "Stone" in H3 weight (18px, 600, `#1E3A5F`)
- Positioned at left, with 16px padding from edge

**Right side:**
- Hamburger menu icon (three horizontal lines, 24×24px, `#1E3A5F`)
- Positioned at right, with 16px padding from edge
- Clickable with clear :hover state

**Main content area should have top padding of 56px** to sit below the fixed header.

### Tab Navigation

Located directly below the top bar (or within the header on very small screens if space is tight).

**Layout:**
- Full-width container, white background, 1px bottom border (`#E2E8F0`)
- Three equally-spaced tabs: "Agent" | "Trends" | "Records"
- Tab height: 48px
- Flex layout with justify-content: space-around

**Tab styling:**
- Default: `#64748B` text, no underline
- Active tab: `#1E3A5F` text with 3px bottom border in `#2563EB`
- Font size: 14px, weight 600
- Hover state: Text color darkens slightly

**Responsive behavior:**
- On screens under 375px, reduce padding and font size slightly to fit
- On desktop (over 420px), center the tab bar with max-width constraint

### Main Content Area

Below the tab bar, fills remaining viewport height.

**Layout:**
- White background
- Padding: 16px on sides, 24px top and bottom
- Content swaps based on active tab (Agent, Trends, Records)
- Each tab's content is its own component
- Scroll behavior: Allow vertical scroll within content, fixed header/tabs above

**Centering & Responsive:**
- On screens larger than 420px, wrap content in a centered container with max-width 420px
- Use margin: 0 auto for centering
- Add horizontal padding on very large screens if needed

### Hamburger Menu (Slide-out Drawer)

Triggered by hamburger icon in top bar. Slides in from the right.

**Layout & Styling:**
- Full-height sidebar, fixed position, overlays content
- Width: 280px or 85% of viewport (whichever is smaller)
- Background: White with 1px left border (`#E2E8F0`)
- Z-index: Higher than main content (e.g., 1000) so it sits above everything
- Smooth slide animation on open/close (CSS transition 300ms ease)
- Semi-transparent overlay behind menu (optional, helps with context)

**Menu Items (ordered top to bottom):**
1. Close button / back arrow at top (24×24px icon, `#1E3A5F`)
2. 16px padding before first menu item
3. **Profile & Settings** link, 16px font, `#1E3A5F`, weight 600, with right arrow
4. 16px spacing
5. **Help** link, 16px font, `#1E3A5F`, weight 600, with right arrow
6. Flexible vertical space (flex-grow)
7. **Footer text** at bottom: "Powered by MedGemma" in gray `#64748B`, 12px font, centered
8. 16px padding below footer

**Menu behavior:**
- Tapping outside the menu or clicking the close button should close it
- Use CSS or JavaScript to toggle a class or state that shows/hides the menu
- Smooth transitions for all animations

---

## Responsive Design Strategy

### Mobile-First Approach

All layouts start with mobile (< 420px) as the base design.

**Breakpoints:**
- **Small (xs)**: 0–375px — tightest layout, minimal padding
- **Mobile (sm)**: 375–420px — standard mobile, full padding
- **Tablet+ (md)**: 420px+ — centered max-width container with horizontal margins

### Max-Width Container

On screens larger than 420px:
- Wrap the main content area in a centered container
- `max-width: 420px`
- `margin: 0 auto`
- Add horizontal padding (e.g., 16px) on very large screens

### Layout Adjustments by Screen Size

- **Text size**: Use base 16px on all screens; avoid significant reductions on mobile
- **Buttons**: Full-width on mobile, fixed width or auto on tablet+
- **Spacing**: Stick to the 8px scale; reduce lg/xl spacing slightly on xs screens if needed
- **Header**: Always 44px–56px height regardless of screen size

---

## Implementation Guidelines

### Framework & Styling

- **Framework**: React (Replit will scaffold the project)
- **Styling approach**: Use Tailwind CSS (if Replit has it available) OR inline styles with a simple utility function
- **No external UI libraries** unless necessary; keep it minimal

### Component Structure

Organize the React app as follows:

```
App.js (main wrapper, manages tab state and menu open/close)
  ├── Header.js (top bar with brand and hamburger icon)
  ├── TabNavigation.js (Agent | Trends | Records tabs)
  ├── MainContent.js (swaps based on active tab)
  │   ├── AgentChat.js
  │   ├── LabTrends.js
  │   └── SyncRecords.js
  └── HamburgerMenu.js (side drawer)
```

### State Management

- Use React `useState` for:
  - Active tab selection
  - Hamburger menu open/closed
  - Any local component state
- No Redux or complex state management needed for MVP

### CSS & Styling Best Practices

- Use a global CSS file for the design system (colors, typography, spacing variables)
- Use inline styles or CSS modules for component-specific styling
- Ensure all colors and spacing values match the design system spec above
- Test responsiveness on mobile devices (real phones or browser DevTools)

### Accessibility

- Use semantic HTML elements (header, nav, main, button, input)
- Ensure all interactive elements have clear focus states
- Use ARIA labels where appropriate for icon-only buttons
- Ensure text contrast ratios meet WCAG AA standards (>4.5:1 for body text)

---

## Visual Aesthetic Summary

- **Clean, minimal, medical**: Think Apple Health, not hospital ICU
- **Generous whitespace**: Don't cram content; let it breathe
- **High contrast for clarity**: Dark blue on white, bright blue for actions
- **No unnecessary decoration**: Icons only where functional
- **Fast and responsive**: All interactions feel snappy
- **Trustworthy**: Typography is clear, colors are professional, layout is organized

---

## Notes for Replit AI

When building out this shell, ensure:

1. The header is truly fixed (always visible when scrolling)
2. Tab navigation is sticky and doesn't scroll away
3. The main content area has proper padding below the tabs so no content is hidden
4. The hamburger menu slides smoothly and closes when clicking outside
5. All text colors meet accessibility standards
6. Spacing is consistent throughout
7. Buttons have clear hover and focus states
8. The layout adapts gracefully at the 420px breakpoint

This shell is the foundation for all future screens. Get it right, and adding Agent chat, Trends charts, and Records sync becomes straightforward.
