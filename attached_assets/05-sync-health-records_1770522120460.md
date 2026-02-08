# Spec 05: Sync Health Records Tab

## Overview
The Records tab is the gateway for patients to securely connect their health system portals (MyChart, Epic, etc.) so the AI agent can access their full medical history, labs, medications, and conditions for personalized stone prevention guidance.

## Layout Structure
- **Full-height tab panel** with vertical scroll
- Safe area padding: 16px horizontal
- Maximum width 420px centered on desktop
- Background: white (#FFFFFF)
- Spacing follows 8px grid

## State Architecture

The Records tab has four distinct states:
1. **Not Synced** (default, no connection)
2. **Provider Picker** (after user taps "Connect")
3. **Syncing** (OAuth in progress, data being fetched)
4. **Synced** (records connected, showing summary)

---

# STATE 1: NOT SYNCED

## Full-Screen Layout

### Visual Hierarchy (top to bottom)

#### 1. Icon/Illustration
- **Size**: 80px × 80px
- **Position**: centered horizontally, 32px from top
- **SVG icon**: medical records, health data folder, or document stack
- **Color**: blue (#2563EB)
- **Margin**: 16px bottom
- **Alt text**: "Health records illustration"

#### 2. Headline
- **Text**: "Connect Your Health Records"
- **Font**: system font, 28px, weight 700, color #1F2937
- **Alignment**: center
- **Margin**: 16px bottom
- **Line height**: 1.2

#### 3. Body Text
- **Text**: "Get more personalized stone prevention advice based on your actual lab results, medications, and medical history. It takes about 60 seconds."
- **Font**: system font, 16px, weight 400, line height 1.6, color #4B5563
- **Alignment**: center
- **Margin**: 24px bottom
- **Max width**: 340px (auto margin left/right)

#### 4. Primary CTA Button
- **Text**: "Connect with MyChart"
- **Style**: primary blue button
  - Background: blue (#2563EB)
  - Text color: white
  - Font: system font, 16px, weight 600
  - Height: 48px
  - Width: full minus 32px padding (306px on 420px device)
  - Border radius: 8px
  - Box shadow: none (or subtle 0 2px 4px rgba(0, 0, 0, 0.1))
- **Margin**: 8px horizontal, 8px bottom
- **On tap**: trigger provider picker modal/screen (see STATE 2)
- **Active state**: darken background to #1D4ED8, slight shadow 0 4px 12px rgba(0, 0, 0, 0.15)
- **Disabled state** (rare): background #D1D5DB, text #9CA3AF, cursor not-allowed
- **Transition**: all 150ms ease-in-out

#### 5. Secondary Link
- **Text**: "Not now — I'll do this later"
- **Style**: text link
  - Color: #6B7280 (medium gray)
  - Font: system font, 14px, weight 500
  - Text decoration: none
  - Underline on hover
  - Padding: 8px 0 (for touch target)
- **Alignment**: center
- **Margin**: 4px top
- **On tap**: dismiss/close (if in modal) or navigate away (if page-based)
- **Transition**: color 150ms

---

## Expandable Sections

### Section Container (repeat twice: "What we'll access" and "How your data is protected")
- **Margin**: 24px top, 16px horizontal
- **Padding**: 0 (expanded padding inside)
- **Background**: white
- **Border**: 1px solid #E5E7EB
- **Border radius**: 8px
- **Overflow**: hidden

### Section Header (Accordion Toggle)
- **Display**: flex, space-between, items-center
- **Padding**: 16px all sides
- **Background**: #FAFBFC (very light gray-blue)
- **Cursor**: pointer
- **Touch target**: 44px minimum height

#### Header Title
- **Font**: system font, 15px, weight 600, color #1F2937
- **Flex**: 1

#### Toggle Icon
- **SVG**: chevron down or "+" symbol
- **Size**: 20px × 20px
- **Color**: #6B7280
- **Rotation**: 0deg (closed), 180deg (open) with 200ms transition
- **Margin**: 0 0 0 8px (right side)

### Section Body (Expandable Content)
- **Padding**: 16px all sides
- **Background**: white
- **Display**: grid, gap 12px
- **Max height**: 0 (collapsed), auto (expanded)
- **Overflow**: hidden
- **Transition**: max-height 300ms ease-in-out, opacity 200ms

#### Line Items (within body)
- **Display**: flex, gap 12px, align-items flex-start
- **Margin**: 0 (grid handles spacing)

##### Line Item Icon
- **Size**: 20px × 20px
- **Color**: blue (#2563EB)
- **Margin**: 2px top (optical alignment with text)
- **SVG icons**:
  - "Labs & test results" → flask icon
  - "Medications" → pills/capsule icon
  - "Conditions & diagnoses" → document/clipboard icon
  - "Procedures & surgeries" → medical cross icon
  - "Clinical notes" → notepad icon

##### Line Item Text
- **Font**: system font, 14px, weight 400, line height 1.5, color #4B5563
- **Flex**: 1

---

## "What we'll access" Section (First Expandable)

### Items (in order)
1. **Labs & test results** — from 24-hour urine, blood work, imaging
2. **Medications** — current prescriptions and supplements
3. **Conditions & diagnoses** — active and past medical history
4. **Procedures & surgeries** — urological interventions, imaging procedures
5. **Clinical notes** — provider documentation and assessments

### Styling
- **Default state**: closed (chevron pointing down)
- **Background**: #FAFBFC header

---

## "How your data is protected" Section (Second Expandable)

### Content
- **Paragraph 1** (14px, line-height 1.6):
  "Your health data is encrypted in transit and at rest. We comply with HIPAA regulations and never share your information without your explicit consent."

- **Paragraph 2** (14px, line-height 1.6, margin 12px top):
  "You can disconnect at any time, and all your data will be securely deleted within 30 days."

- **Paragraph 3** (14px, line-height 1.6, margin 12px top):
  "For details, see our Privacy Policy and Terms of Service (links in Settings)."

### Styling
- **Default state**: closed
- **Background**: #FAFBFC header
- **Body**: white with padded text

---

## Responsive Behavior (Not Synced State)

### Mobile (max-width 420px)
- Full width, 16px horizontal padding
- Button full width
- Vertical scrolling for sections

### Tablet/Desktop (420px+)
- Centered container, max width 420px
- Same layout

---

# STATE 2: PROVIDER PICKER

## Trigger
User taps "Connect with MyChart" button in Not Synced state.

## Modal/Screen Overlay

### Container
- **Display**: full-screen modal or push navigation screen
- **Background**: white with semi-transparent backdrop (if modal)
- **Safe area**: 16px horizontal padding
- **Z-index**: 100+

### Header
- **Display**: flex, space-between, items-center
- **Padding**: 16px all sides
- **Border bottom**: 1px solid #E5E7EB
- **Background**: white

#### Back/Close Button (left)
- **Icon**: left chevron or "X"
- **Size**: 24px × 24px
- **Color**: #1F2937
- **Cursor**: pointer
- **Touch target**: 44px
- **On tap**: dismiss modal, return to Not Synced state

#### Header Title (center)
- **Text**: "Select Your Health System"
- **Font**: system font, 18px, weight 600, color #1F2937
- **Flex**: 1, text-align center

#### Spacer (right)
- **Width**: 44px (balance layout)

---

## Search Field

### Container
- **Margin**: 16px
- **Padding**: 0
- **Display**: flex, relative positioning

### Input Element
- **Width**: full
- **Height**: 44px
- **Padding**: 10px 16px (with left icon space)
- **Font**: system font, 14px, color #1F2937
- **Placeholder**: "Search for your health system..."
- **Placeholder color**: #A0AEC0
- **Border**: 1px solid #E5E7EB
- **Border radius**: 8px
- **Background**: white
- **Outline**: none
- **Focus state**:
  - Border color: blue (#2563EB)
  - Box shadow: 0 0 0 3px rgba(37, 99, 235, 0.1)
  - Transition: 150ms

### Search Icon (inside input, left)
- **Position**: absolute, left 12px, center vertically
- **Size**: 18px × 18px
- **Color**: #9CA3AF
- **Pointer events**: none

### Clear Button (inside input, right, if text exists)
- **Position**: absolute, right 12px, center vertically
- **Icon**: "X" or close circle
- **Size**: 16px × 16px
- **Color**: #9CA3AF
- **Cursor**: pointer
- **Opacity**: 0.6
- **On tap**: clear input text
- **Transition**: opacity 150ms

---

## Providers List

### Container
- **Margin**: 0 16px
- **Padding**: 0
- **Max height**: calc(100vh - 200px) (below header and search)
- **Overflow-y**: auto (scroll if needed)
- **Display**: flex, flex-direction column, gap 8px

### Provider Item

#### Container
- **Display**: flex, gap 12px, align-items center
- **Padding**: 12px 16px
- **Background**: white
- **Border**: 1px solid #E5E7EB
- **Border radius**: 8px
- **Cursor**: pointer
- **Margin**: 0 (gap handles spacing)
- **On tap**: initiate OAuth redirect (see "OAuth Flow" section below)
- **Active state**:
  - Background: #F0F9FF
  - Border color: #2563EB
  - Box shadow: 0 0 0 1px #2563EB
- **Hover state** (desktop): background #F9FAFB, border color #D1D5DB
- **Transition**: all 150ms ease-in-out
- **Touch target**: full item is tappable, minimum height 44px

#### Provider Logo/Icon
- **Size**: 32px × 32px (square)
- **Background**: light gray or branded color
- **Border radius**: 4px
- **Display**: flex, items-center, justify-center
- **Icon**: SVG or initials for provider
- **Font** (if initials): 14px, weight 600, color white

#### Provider Name
- **Font**: system font, 15px, weight 600, color #1F2937
- **Flex**: 1
- **Text**: e.g., "Urology of Virginia", "Sentara MyChart", "Epic MyChart"

#### Chevron (right)
- **Icon**: right chevron
- **Size**: 20px × 20px
- **Color**: #D1D5DB
- **Margin**: 0 0 0 auto

### Popular Providers (Default List)

Load in this order if no search results. Real providers would be:
1. **Urology of Virginia** (example hospital system)
2. **Sentara MyChart**
3. **Epic MyChart**
4. **Cerner Patient Portal**
5. **Mayo Clinic MyChart**
6. Additional regional providers

For prototype, use representative names. Show ~5–8 popular providers, then allow search for others.

---

## Search Behavior

- **Real-time filtering**: as user types, filter provider list
- **Search criteria**: match provider name, aliases, and location
- **No results state**:
  - "No health systems found. Try searching by location or provider name."
  - Font: 14px, color #6B7280, padding 32px 16px, text-align center
  - Below list

---

## OAuth Flow

### On Provider Selection
1. **Immediate action**: POST to `/api/oauth/initiate` with provider ID
2. **Response**: receives `authUrl` (OAuth provider authorization endpoint)
3. **Redirect**: window.location.href = authUrl (leave the web app momentarily)
4. **Provider's OAuth flow**: user logs into health system, authorizes data access
5. **Callback**: OAuth provider redirects to app callback URL with authorization code
6. **Backend**: app backend exchanges code for access token, stores securely
7. **App returns focus**: user sees Syncing state (STATE 3)

### Callback URL
- Must be pre-registered with each OAuth provider
- Example: `https://stoneagent.app/auth/callback`

---

# STATE 3: SYNCING

## Trigger
OAuth callback redirects back to app; backend is fetching records.

## Full-Screen Overlay

### Container
- **Position**: full-screen (or modal)
- **Background**: white
- **Display**: flex, flex-direction column, justify-content center, align-items center
- **Padding**: 16px
- **Min height**: 100vh

### Content (centered)

#### Spinner/Loading Indicator
- **SVG or CSS animation**: rotating circle (stroke #2563EB)
- **Size**: 48px × 48px
- **Animation**: rotate 360deg over 1.5s, infinite linear
- **Margin**: 0 0 24px 0

#### Primary Message
- **Text**: "Syncing your records..."
- **Font**: system font, 20px, weight 600, color #1F2937
- **Margin**: 16px bottom

#### Secondary Message
- **Text**: "This may take a minute. You can close this page — we'll text you when it's done."
- **Font**: system font, 14px, weight 400, line height 1.6, color #6B7280
- **Max width**: 260px
- **Margin**: 0
- **Text align**: center

---

## Timeout & Error Handling

### Syncing Duration
- **Expected**: 30–120 seconds (depending on record volume)
- **Timeout**: if no response after 5 minutes, show error state

### Error State (Syncing Fails)
- Replace spinner with error icon (red #DC2626, size 48px)
- Change primary message: "Something went wrong"
- Change secondary message: "We couldn't sync your records. This can happen if your provider's system is temporarily unavailable. Please try again."
- Add button: "Retry" (blue, 44px height)
- On retry: POST `/api/oauth/retry` with provider ID

### Auto-Dismiss Success
- When backend signals sync complete (via polling or webhook):
  - Fade spinner (200ms)
  - Show brief success state: checkmark icon (green #059669, 64px)
  - "Records synced!" message
  - Auto-transition to Synced state (STATE 4) after 1.5 seconds

---

# STATE 4: SYNCED

## Trigger
OAuth and record sync complete successfully.

## Full-Screen Layout

### Header Section

#### Success Indicator
- **Icon**: large checkmark in green circle
  - Size: 64px circle
  - Checkmark: white stroke, 3px width
  - Background circle: green (#059669)
  - Margin: 32px bottom
  - Display: centered

#### Headline
- **Text**: "Records Connected"
- **Font**: system font, 28px, weight 700, color #1F2937
- **Margin**: 16px bottom

### Summary Section

#### Last Synced (Info Line)
- **Label + value**: "Last synced" + timestamp
- **Font**: system font, 13px, weight 400, color #6B7280
- **Example**: "Last synced: May 15, 2024 at 3:22 PM"
- **Margin**: 16px bottom

#### Data Summary Box
- **Container**:
  - Padding: 12px 16px
  - Background: #F0F9FF (very light blue)
  - Border: 1px solid #E5E7EB
  - Border radius: 8px
  - Margin: 16px bottom

- **Content** (grid, 2–3 columns on mobile, 3 columns on desktop):
  - **Lab results**: "X results" (count pulled)
  - **Medications**: "Y medications" (count pulled)
  - **Conditions**: "Z conditions" (count pulled)
  - Font: system font, 13px, weight 500, color #1F2937
  - Line height: 1.4

#### Confirmation Text
- **Text**: "Your agent now has access to your full medical history for more personalized guidance."
- **Font**: system font, 14px, weight 400, line height 1.6, color #4B5563
- **Margin**: 16px bottom 0 0

### Action Buttons Section

#### Re-Sync Button
- **Text**: "Re-Sync Records"
- **Style**: secondary button
  - Background: white
  - Border: 1px solid #E5E7EB
  - Color: #1F2937
  - Font: system font, 14px, weight 600
  - Height: 44px
  - Width: full minus 32px padding
  - Border radius: 8px
- **Margin**: 16px top
- **On tap**: POST `/api/oauth/resync` (trigger syncing flow again)
- **Hover state**: background #F9FAFB, border #D1D5DB
- **Transition**: all 150ms

#### Disconnect Link
- **Text**: "Disconnect"
- **Style**: text link
  - Color: #DC2626 (red)
  - Font: system font, 13px, weight 500
  - Text decoration: underline
  - Cursor: pointer
  - Padding: 8px 0
- **Margin**: 12px top, center-aligned
- **On tap**: show confirmation dialog (see "Disconnect Dialog" below)
- **Transition**: color 150ms

---

## Disconnect Confirmation Dialog

### Trigger
User taps "Disconnect" link in Synced state.

### Modal Dialog

#### Backdrop
- **Position**: fixed, full-screen
- **Background**: rgba(0, 0, 0, 0.5)
- **Z-index**: 150

#### Dialog Container
- **Position**: centered on screen (or bottom-sheet on mobile)
- **Width**: 90% (max 360px)
- **Padding**: 24px all sides
- **Background**: white
- **Border radius**: 12px
- **Box shadow**: 0 10px 40px rgba(0, 0, 0, 0.2)
- **Z-index**: 151

#### Content

##### Headline
- **Text**: "Disconnect from MyChart?"
- **Font**: system font, 18px, weight 600, color #1F2937
- **Margin**: 0 0 12px 0

##### Body Text
- **Text**: "Your agent will no longer have access to your health records. You can reconnect anytime."
- **Font**: system font, 14px, weight 400, line height 1.6, color #4B5563
- **Margin**: 0 0 20px 0

##### Buttons (flex row, gap 8px)

###### Cancel Button (secondary)
- **Text**: "Cancel"
- **Style**: secondary button (white background, border #E5E7EB)
- **Flex**: 1
- **Height**: 44px
- **Border radius**: 8px
- **Font**: 14px, weight 600
- **On tap**: close dialog, return to Synced state
- **Transition**: 150ms

###### Disconnect Button (destructive)
- **Text**: "Disconnect"
- **Style**: destructive button
  - Background: #FEE2E2 (light red)
  - Color: #DC2626 (red)
  - Border: 1px solid #FECACA
- **Flex**: 1
- **Height**: 44px
- **Border radius**: 8px
- **Font**: 14px, weight 600
- **On tap**:
  - POST `/api/oauth/disconnect` (revoke access, delete stored tokens)
  - Close dialog
  - Fade out Synced state, fade in Not Synced state
  - Show brief toast: "Disconnected" (optional, 2 sec fade)
- **Transition**: 150ms

---

## Responsive Behavior (All States)

### Mobile (max-width 420px)
- Full-width modals or screens
- Bottom-sheet dialog for Disconnect confirmation
- All buttons full width
- 16px horizontal padding

### Tablet/Desktop (420px+)
- Centered container, max width 420px
- Centered modal dialogs
- Same layout and spacing

---

## State Transition Diagram

```
Not Synced
    ↓ (tap "Connect")
Provider Picker
    ↓ (select provider)
OAuth Redirect (external)
    ↓ (user authorizes)
Syncing (backend fetches)
    ↓ (success)
Synced
    ↓ (tap "Disconnect" → confirm)
Not Synced
```

---

## Data Integration

### Expected Endpoints

#### 1. Initiate OAuth
- **Endpoint**: POST `/api/oauth/initiate`
- **Request**: `{ "providerId": "epic_myc" }`
- **Response**:
  ```json
  {
    "authUrl": "https://provider.oauth.endpoint/authorize?..."
  }
  ```

#### 2. Get Connection Status
- **Endpoint**: GET `/api/records/status`
- **Response**:
  ```json
  {
    "connected": true,
    "provider": "Epic MyChart",
    "lastSynced": "2024-05-15T15:22:00Z",
    "summary": {
      "labs": 12,
      "medications": 5,
      "conditions": 3
    }
  }
  ```

#### 3. Resync Records
- **Endpoint**: POST `/api/oauth/resync`
- **Request**: `{ }`
- **Response**: redirect to Syncing state

#### 4. Disconnect
- **Endpoint**: POST `/api/oauth/disconnect`
- **Request**: `{ }`
- **Response**: `{ "success": true }`

---

## Error Handling

### Provider Not Found
- Search returns no results
- Show message: "Try searching by city or provider network name."

### Network Error During Sync
- Show error state in Syncing modal
- Provide "Retry" button
- Auto-retry after 30 seconds (max 3 attempts)

### OAuth Failure (e.g., user denies access)
- Return to Not Synced state
- Show toast: "Authorization failed. Please try again." (3 sec)

### Stale Connection (no sync in 30+ days)
- In Synced state, show subtle warning banner:
  - Background: #FEF3C7 (light orange)
  - Border left: 2px #D97706 (orange)
  - Text: "Your records are 30+ days old. Re-sync to get the latest data." (13px)
  - Button: "Re-Sync" (inline, blue link)
  - Margin: 16px all sides
  - Padding: 12px 16px

---

## Security Notes

- **HTTPS only**: all OAuth and data endpoints must use HTTPS
- **CSRF protection**: include CSRF token in POST requests
- **State parameter**: OAuth state parameter prevents CSRF attacks
- **Token storage**: access tokens stored securely (HttpOnly cookies or secure storage)
- **Scoping**: request only necessary OAuth scopes (labs, medications, conditions, notes)

---

## Notes for Implementation

1. Use a state management library (Context, Redux, Zustand) to track connection status
2. Implement OAuth callback handler at `/auth/callback`
3. Consider storing provider list in backend (allows easier updates)
4. Show loading spinner while fetching provider list (if large dataset)
5. Handle network timeouts gracefully (show retry after 5 min)
6. Log OAuth events for debugging (but never log tokens or PII)
7. Add analytics: track conversion from Not Synced → Synced
8. Consider SMS notification on sync completion (ties to Settings preferences)
9. Add visual progress indicator in app shell if syncing in background
10. Test OAuth flow with at least 2–3 real providers before launch
