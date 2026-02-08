# Spec 06: Profile & Settings

## Overview
Profile & Settings is accessed via the hamburger menu and allows users to manage personal information, communication preferences, health record connections, and account-level controls. This screen prioritizes privacy, security, and user control.

## Navigation & Access

### Hamburger Menu Integration
- **Menu trigger**: hamburger icon (three horizontal lines) in app header
- **Icon size**: 24px × 24px
- **Color**: #1F2937 (dark gray/blue)
- **Position**: typically top right of header
- **Menu opens**: full-screen overlay, slide in from left or right (preference: left)

### Menu Drawer
- **Width**: 90vw (max 360px on desktop)
- **Height**: 100vh
- **Position**: fixed, top 0, left 0
- **Background**: white
- **Z-index**: 200
- **Backdrop**: semi-transparent (rgba(0, 0, 0, 0.5))
- **Animation**: slide-in 300ms ease-out

### Alternative: Navigation Stack
If using React Router or similar, Settings can be a separate route:
- Route: `/settings` or `/profile`
- Transition: push animation (slide from right)
- Back button in header returns to previous screen

---

## Header Section

### Container
- **Display**: flex, space-between, align-items center
- **Padding**: 16px all sides
- **Border bottom**: 1px solid #E5E7EB
- **Background**: white

#### Back/Close Button (left)
- **Icon**: left chevron or "X"
- **Size**: 24px × 24px
- **Color**: #1F2937
- **Cursor**: pointer
- **Touch target**: 44px
- **On tap**:
  - If modal: dismiss overlay
  - If route: navigate back
- **Transition**: opacity 150ms

#### Title (center)
- **Text**: "Settings"
- **Font**: system font, 18px, weight 600, color #1F2937
- **Flex**: 1, text-align center
- **Margin**: 0

#### Spacer (right)
- **Width**: 44px (balance layout)

---

## Full-Screen Layout

### Container
- **Position**: full viewport or scrollable section
- **Overflow**: auto
- **Padding bottom**: 32px (space before footer)
- **Background**: white

### Content Structure (top to bottom)
Settings is organized into collapsible sections. Each section uses consistent spacing and styling.

---

# SECTION 1: PERSONAL INFO

## Container
- **Margin**: 16px 16px 0
- **Padding**: 0
- **Display**: flex, flex-direction column, gap 0

### Section Divider/Header (optional)
- **Font**: system font, 12px, weight 700, color #9CA3AF, uppercase tracking 0.5px
- **Text**: "Personal Information"
- **Padding**: 8px 0 12px
- **Margin**: 16px 0 0
- **Display**: none on first section (implied)

## Editable Field Pattern

Each field (Name, Phone, Email) follows this pattern:

### Field Container
- **Display**: flex, space-between, align-items center
- **Padding**: 12px 0
- **Border bottom**: 1px solid #F3F4F6
- **Gap**: 12px

#### Field Label + Value (left side, flex 1)
- **Display**: flex, flex-direction column
- **Gap**: 4px

##### Label
- **Font**: system font, 12px, weight 600, color #6B7280, uppercase
- **Example**: "FULL NAME"

##### Static Value (display mode)
- **Font**: system font, 15px, weight 500, color #1F2937
- **Example**: "Sarah Johnson"
- **Min height**: 24px (for consistency when editing)

##### Editable Input (edit mode)
- **Font**: system font, 15px, weight 400, color #1F2937
- **Placeholder**: lighter gray text showing field hint
- **Border**: none
- **Background**: transparent or very light blue (#F0F9FF)
- **Padding**: 8px 0
- **Outline**: none
- **Caret**: blue (#2563EB)
- **Transition**: background 150ms
- **Width**: 100%

#### Edit Button/Icon (right side)
- **Display mode**: pencil/edit icon visible
  - SVG or icon font, 18px × 18px
  - Color: #9CA3AF
  - Cursor: pointer
  - Padding: 8px
  - Touch target: 44px
  - On tap: enter edit mode for this field
  - Transition: color 150ms on hover

- **Edit mode**: Save & Cancel buttons (replace edit icon)
  - **Save Button**:
    - Icon or text: "Save" (text preferred)
    - Font: 12px, weight 600, color #2563EB
    - Background: transparent
    - Border: none
    - Cursor: pointer
    - Padding: 8px 12px
    - On tap:
      - Validate input
      - POST `/api/profile/update` with updated field
      - Exit edit mode
      - Show success toast (optional): "Saved" (2 sec)
    - Loading state: show spinner
    - Error state: show error message below field
    - Transition: color 150ms

  - **Cancel Button**:
    - Icon or text: "Cancel"
    - Font: 12px, weight 400, color #6B7280
    - Cursor: pointer
    - Padding: 8px 12px
    - On tap: discard changes, revert to previous value, exit edit mode
    - Transition: color 150ms

### Field: Full Name

#### In Display Mode
- **Label**: "FULL NAME"
- **Value**: [user's full name]
- **Validation**: required field, no special characters (user can have spaces, hyphens, apostrophes)

#### In Edit Mode
- **Input type**: text
- **Placeholder**: "Enter your name"
- **Max length**: 100 characters
- **Error messages**:
  - If empty: "Name is required"
  - If > 100 chars: "Name must be 100 characters or less"
- **Success after save**: field reverts to display mode with updated name

### Field: Phone Number

#### In Display Mode
- **Label**: "PHONE NUMBER"
- **Value**: formatted (e.g., "(555) 123-4567")
- **Additional note**: "(Used for SMS messages from your agent)"
- **Note style**: font 11px, weight 400, color #6B7280, margin 4px top

#### In Edit Mode
- **Input type**: tel
- **Placeholder**: "(555) 123-4567"
- **Input mask**: auto-format as user types (1-234-567-8900)
- **Max length**: 14 characters (formatted)
- **On blur**: validate phone number format
- **Error messages**:
  - If invalid: "Please enter a valid phone number"
  - On save: verify phone (see "Phone Verification" below)
- **Success**: "Saved. We'll confirm your number with a text."

#### Phone Verification Flow
- On save with new phone number:
  1. Field exits edit mode
  2. Status shows: "Verifying..." (12px, color #9CA3AF)
  3. User receives SMS with 6-digit code
  4. Verification prompt appears (optional modal or inline):
     - "Enter the code we sent to (555) 123-4567"
     - 6-digit input field (auto-focus)
     - Each digit auto-advances focus
     - "Resend code" link (disabled for 60 seconds, then enabled)
     - On correct code: "Phone verified" message (green), status clears
     - On timeout (10 min): "Code expired. Request a new one."
  5. After verification: field locked to prevent accidental changes

### Field: Email Address

#### In Display Mode
- **Label**: "EMAIL ADDRESS"
- **Value**: [user's email]
- **Additional note**: "(Used for notifications and account recovery)"
- **Note style**: font 11px, weight 400, color #6B7280, margin 4px top

#### In Edit Mode
- **Input type**: email
- **Placeholder**: "you@example.com"
- **Max length**: 254 characters
- **On blur**: validate email format
- **Error messages**:
  - If invalid: "Please enter a valid email address"
  - If duplicate: "This email is already in use"
- **Success after save**: "Saved. Verify your email address."

#### Email Verification Flow (similar to phone)
- On save with new email:
  1. Field exits edit mode
  2. Status shows: "Verify pending"
  3. User receives email with verification link
  4. Link clicks back to app: auto-complete verification
  5. After verification: field shows "Verified" status (green checkmark, 11px)

---

# SECTION 2: COMMUNICATION PREFERENCES

## Container
- **Margin**: 24px 16px 0
- **Padding**: 0
- **Display**: flex, flex-direction column, gap 0

## Section Header
- **Font**: system font, 12px, weight 700, color #9CA3AF, uppercase tracking 0.5px
- **Text**: "Communication"
- **Padding**: 8px 0 12px
- **Margin**: 0 0 12px

### Explanation Text (optional)
- **Font**: system font, 13px, weight 400, line height 1.5, color #6B7280
- **Text**: "Choose how and how often your Stone agent reaches out with updates and reminders."
- **Margin**: 0 0 16px
- **Max width**: 340px

---

## Communication Channels

### Container (for all toggles)
- **Display**: flex, flex-direction column, gap 12px
- **Margin**: 0 0 24px

### Each Channel Toggle

#### Structure
- **Display**: flex, space-between, align-items center
- **Padding**: 12px 0
- **Border bottom**: 1px solid #F3F4F6
- **Gap**: 12px

#### Channel Label (left)
- **Display**: flex, flex-direction column
- **Gap**: 4px
- **Flex**: 1

##### Channel Name
- **Font**: system font, 15px, weight 500, color #1F2937
- **Options**: SMS, WhatsApp, Voice calls, Email

##### Channel Description (optional)
- **Font**: system font, 12px, weight 400, color #6B7280
- **SMS**: "Text messages to (555) 123-4567"
- **WhatsApp**: "Messages via WhatsApp"
- **Voice calls**: "Phone calls to (555) 123-4567"
- **Email**: "Messages to you@example.com"

#### Toggle Switch (right)
- **Type**: iOS-style toggle switch
- **Off state**:
  - Background: #E5E7EB (light gray)
  - Circle: white, left-aligned
  - Transition: 200ms ease-in-out
  - Cursor: pointer

- **On state**:
  - Background: green (#059669)
  - Circle: white, right-aligned
  - Transition: 200ms ease-in-out
  - Cursor: pointer

- **Disabled state** (if last remaining channel):
  - Opacity: 0.5
  - Cursor: not-allowed
  - Tooltip on hover: "At least one communication channel must be active" (desktop only)

- **Size**: 50px wide × 28px tall
- **Touch target**: expandable to 44px
- **On toggle**:
  - PATCH `/api/profile/communication-channels`
  - Request: `{ "channel": "sms", "enabled": true/false }`
  - If disabling last channel: show warning toast "You need at least one way to receive messages" and revert toggle
  - On success: channel updates, no toast needed (quiet save)
  - Loading state: toggle appears disabled while saving

### Channel Order
1. SMS
2. WhatsApp
3. Voice calls
4. Email

---

## Notification Frequency

### Container
- **Margin**: 24px 0 0
- **Padding**: 16px 0
- **Border top**: 1px solid #F3F4F6
- **Border bottom**: 1px solid #F3F4F6

### Label
- **Font**: system font, 15px, weight 600, color #1F2937
- **Text**: "Notification Frequency"
- **Margin**: 0 0 12px

### Description
- **Font**: system font, 13px, weight 400, color #6B7280
- **Text**: "How often should your agent check in?"
- **Margin**: 0 0 16px

### Radio Button Group
- **Display**: flex, flex-direction column, gap 12px
- **Layout**: vertical stack

#### Each Option
- **Display**: flex, align-items flex-start, gap 12px
- **Padding**: 12px
- **Background**: white
- **Border**: 1px solid #E5E7EB
- **Border radius**: 8px
- **Cursor**: pointer
- **Touch target**: 44px minimum height
- **On tap**: select this option
- **Selected state**:
  - Border: 2px solid blue (#2563EB)
  - Background: #F0F9FF (very light blue)
  - Box shadow: 0 0 0 1px #2563EB
  - Transition: 150ms

##### Radio Button (left)
- **Size**: 20px × 20px circle
- **Border**: 2px solid #D1D5DB
- **Background**: white
- **Selected state**:
  - Border color: blue (#2563EB)
  - Inner circle: 8px radius, background blue (#2563EB)
  - Transition: 200ms

##### Label + Description (flex 1)
- **Display**: flex, flex-direction column
- **Gap**: 4px

###### Option Label
- **Font**: system font, 14px, weight 600, color #1F2937

###### Option Description
- **Font**: system font, 12px, weight 400, color #6B7280
- **Line height**: 1.4

### Options
1. **Daily** — "Your agent checks in once per day"
2. **A few times a week** — "Reach out 2–3 times per week"
3. **Weekly** — "One check-in per week"

### Current Selection Indicator
- Default selected: "A few times a week"
- On change:
  - PATCH `/api/profile/notification-frequency`
  - Request: `{ "frequency": "daily" | "few_times_week" | "weekly" }`
  - Optimistic update: radio button appears selected immediately
  - On success: no toast
  - On error: revert selection, show error toast (3 sec)

---

## Quiet Hours

### Container
- **Margin**: 24px 0 0
- **Padding**: 16px 0
- **Border top**: 1px solid #F3F4F6
- **Border bottom**: 1px solid #F3F4F6

### Label & Toggle

#### Row 1
- **Display**: flex, space-between, align-items center
- **Gap**: 12px

##### Label (left)
- **Font**: system font, 15px, weight 600, color #1F2937
- **Text**: "Quiet Hours"

##### Description
- **Font**: system font, 12px, weight 400, color #6B7280
- **Text**: "Pause notifications during these times"

##### Toggle Switch (right)
- **Same styling as communication toggles** (iOS-style, 50px × 28px)
- **Off state**: gray (#E5E7EB), no time pickers shown
- **On state**: green (#059669), time pickers appear below
- **On toggle**: PATCH `/api/profile/quiet-hours` with enabled true/false

#### Row 2 (appears only when quiet hours enabled)
- **Margin**: 12px top
- **Display**: flex, gap 8px, align-items center
- **Padding**: 12px 0

##### Start Time Picker
- **Label**: "From"
- **Input type**: time (HTML5 time input or custom picker)
- **Format**: 12-hour (e.g., "10:00 PM")
- **Touch target**: 44px
- **Background**: white
- **Border**: 1px solid #E5E7EB
- **Border radius**: 6px
- **Padding**: 8px 12px
- **Font**: system font, 14px, color #1F2937
- **On change**: PATCH `/api/profile/quiet-hours` with startTime
- **Default**: "10:00 PM"
- **Validation**: startTime < endTime

##### Separator
- **Text**: "to"
- **Font**: system font, 13px, weight 400, color #6B7280
- **Padding**: 0 4px

##### End Time Picker
- **Label**: "To"
- **Input type**: time
- **Format**: 12-hour (e.g., "8:00 AM")
- **Touch target**: 44px
- **Background**: white
- **Border**: 1px solid #E5E7EB
- **Border radius**: 6px
- **Padding**: 8px 12px
- **Font**: system font, 14px, color #1F2937
- **On change**: PATCH `/api/profile/quiet-hours` with endTime
- **Default**: "8:00 AM"
- **Validation**: endTime > startTime

##### Time Picker Styling (both inputs)
- **Focus state**: border #2563EB, shadow 0 0 0 3px rgba(37, 99, 235, 0.1)
- **Invalid state** (end before start): border #DC2626, error message below "End time must be after start time"
- **Transition**: 150ms

##### Example Display
- "From 10:00 PM to 8:00 AM"

---

# SECTION 3: CONNECTED RECORDS

## Container
- **Margin**: 24px 16px 0
- **Padding**: 0
- **Display**: flex, flex-direction column, gap 0

## Section Header
- **Font**: system font, 12px, weight 700, color #9CA3AF, uppercase tracking 0.5px
- **Text**: "Connected Records"
- **Padding**: 8px 0 12px
- **Margin**: 0 0 12px

---

## Connection Status Card

### Container
- **Padding**: 16px all sides
- **Background**: white
- **Border**: 1px solid #E5E7EB
- **Border radius**: 8px
- **Display**: flex, flex-direction column, gap 12px

### Status Indicator + Provider Name (top row)

#### Status Badge + Name
- **Display**: flex, gap 8px, align-items center

##### Status Badge
- **Connected state**:
  - Background: green (#059669) with 10% opacity (#F0FDF4)
  - Border: 1px solid #D1FAE5
  - Icon: small green checkmark (12px)
  - Text: "Connected"
  - Font: 11px, weight 600, color #059669

- **Not connected state**:
  - Background: gray (#F3F4F6)
  - Border: 1px solid #E5E7EB
  - Icon: chain/link icon (12px)
  - Text: "Not connected"
  - Font: 11px, weight 600, color #6B7280

##### Provider Name
- **Font**: system font, 15px, weight 600, color #1F2937
- **Example**: "Epic MyChart" or "Urology of Virginia"
- **If not connected**: text is "Health Records"

### Connected-Specific Info (row 2, only if connected)

#### Last Sync Time
- **Display**: flex, align-items center, gap 4px
- **Font**: system font, 12px, weight 400, color #6B7280
- **Icon**: small clock icon (14px)
- **Text**: "Last synced [date/time]"
- **Example**: "Last synced May 15, 2024 at 3:22 PM"

### Action Buttons (row 3)

#### Button Container
- **Display**: flex, gap 8px (if connected), or single button (if not)
- **Margin**: 8px top (optional spacer)

#### Connected: Re-Sync Button
- **Text**: "Re-Sync"
- **Style**: secondary button
  - Background: white
  - Border: 1px solid #E5E7EB
  - Color: #1F2937
  - Font: 13px, weight 600
  - Height: 40px
  - Padding: 0 16px
  - Border radius: 6px
- **On tap**: POST `/api/oauth/resync` (trigger resync flow from Spec 05)
- **Loading state**: show spinner, disable button
- **Success state**: show toast "Syncing..." then redirect to Records tab
- **Hover state**: background #F9FAFB, border #D1D5DB
- **Transition**: 150ms

#### Connected: Disconnect Link
- **Text**: "Disconnect"
- **Style**: text link
  - Color: #DC2626 (red)
  - Font: 13px, weight 500
  - Text decoration: none
  - Cursor: pointer
- **On tap**: show confirmation dialog (same as Spec 05 "Disconnect Dialog")
- **Hover state**: underline
- **Transition**: 150ms

#### Not Connected: Connect Link
- **Text**: "Connect your records"
- **Style**: primary button or text link
  - Background: blue (#2563EB) if button style
  - Color: white
  - Font: 13px, weight 600
  - Height: 40px
  - Padding: 0 16px
  - Border radius: 6px
- **On tap**: navigate to Records tab (trigger provider picker)
- **Hover state**: darken to #1D4ED8
- **Transition**: 150ms

---

# SECTION 4: DANGER ZONE

## Container
- **Margin**: 32px 16px 0
- **Padding**: 0
- **Display**: flex, flex-direction column, gap 0
- **Border top**: 2px solid #FEE2E2 (light red)
- **Padding top**: 24px

## Section Header
- **Font**: system font, 12px, weight 700, color #DC2626 (red), uppercase tracking 0.5px
- **Text**: "Danger Zone"
- **Padding**: 0 0 16px
- **Margin**: 0

### Section Description (optional)
- **Font**: system font, 13px, weight 400, color #6B7280
- **Text**: "Destructive actions that cannot be undone"
- **Margin**: 0 0 16px

---

## Pause Communications Toggle

### Container
- **Display**: flex, space-between, align-items flex-start
- **Padding**: 12px 0
- **Border bottom**: 1px solid #FEE2E2
- **Gap**: 12px

#### Label Section (left, flex 1)
- **Display**: flex, flex-direction column
- **Gap**: 6px

##### Label
- **Font**: system font, 15px, weight 600, color #1F2937
- **Text**: "Pause All Communications"

##### Warning Text
- **Font**: system font, 12px, weight 500, color #DC2626
- **Background**: #FEE2E2
- **Padding**: 6px 8px
- **Border radius**: 4px
- **Text**: "Your agent won't reach out until you unpause."

#### Toggle Switch (right)
- **Same styling as other toggles** (iOS-style)
- **Off state**: gray (#E5E7EB) — communications active
- **On state**: orange (#D97706) — communications paused
  - Color: orange instead of green to signal caution
- **On toggle**: PATCH `/api/profile/pause-communications`
  - Request: `{ "paused": true/false }`
  - Optimistic update
  - On success: no toast
  - On error: revert toggle, show error toast
  - Loading state: toggle appears disabled

---

## Delete Account

### Container
- **Display**: flex, flex-direction column, gap 0
- **Padding**: 16px 0
- **Border bottom**: 1px solid #FEE2E2

#### Label Row
- **Display**: flex, space-between, align-items center
- **Gap**: 12px

##### Label (left)
- **Font**: system font, 15px, weight 600, color #1F2937
- **Text**: "Delete My Account"

##### Delete Link (right)
- **Text**: "Delete"
- **Style**: text link
  - Color: #DC2626 (red)
  - Font: 13px, weight 600
  - Text decoration: underline
  - Cursor: pointer
  - Padding: 8px
- **On tap**: show confirmation dialog (see "Delete Account Dialog" below)
- **Hover state**: darken to #B91C1C, increase underline
- **Transition**: 150ms

#### Description Text (below label)
- **Font**: system font, 12px, weight 400, color #6B7280
- **Text**: "Permanently delete all your account data and records."
- **Margin**: 8px top
- **Line height**: 1.4

---

## Delete Account Confirmation Dialog

### Trigger
User taps "Delete" link in Danger Zone.

### Modal Dialog

#### Backdrop
- **Position**: fixed, full-screen
- **Background**: rgba(0, 0, 0, 0.5)
- **Z-index**: 150

#### Dialog Container
- **Position**: centered on screen (or bottom-sheet on mobile)
- **Width**: 90% (max 360px)
- **Padding**: 24px
- **Background**: white
- **Border radius**: 12px
- **Border**: 2px solid #FEE2E2 (light red border)
- **Box shadow**: 0 10px 40px rgba(0, 0, 0, 0.2)
- **Z-index**: 151

#### Content

##### Icon/Visual
- **Icon**: warning/alert icon (48px × 48px)
- **Color**: red (#DC2626)
- **Margin**: 0 0 16px
- **Display**: centered

##### Headline
- **Text**: "Delete Your Account?"
- **Font**: system font, 18px, weight 700, color #1F2937
- **Margin**: 0 0 8px

##### Body Text
- **Text**: "This will permanently delete your account and all data. This action cannot be undone."
- **Font**: system font, 14px, weight 400, line height 1.6, color #4B5563
- **Margin**: 0 0 12px

##### Warning List (optional, for clarity)
- **Display**: flex, flex-direction column, gap 6px
- **Margin**: 0 0 20px
- **Items**:
  - **Deletions**:
    - Your profile and settings
    - All stored lab data and health records
    - Conversation history with your agent
    - Account access and preferences
  - **Item styling**: font 12px, weight 400, color #4B5563, with bullet or icon

##### Confirmation Input (optional, for extra safety)
- **Label**: "To confirm, type your name:"
- **Font**: 12px, weight 600, color #1F2937
- **Input field**:
  - Placeholder: "Type your full name..."
  - Font: 13px
  - Height: 40px
  - Padding: 8px 12px
  - Border: 1px solid #FEE2E2
  - Border radius: 6px
  - Focus: border #DC2626, shadow 0 0 0 3px rgba(220, 38, 38, 0.1)
- **Validation**: input must match user's full name (case-insensitive)
- **Delete button disabled** until match

##### Buttons (flex row, gap 8px, margin 20px top)

###### Cancel Button (left, flex 1)
- **Text**: "Cancel"
- **Style**: secondary button (white background, border #E5E7EB)
- **Height**: 44px
- **Border radius**: 8px
- **Font**: 14px, weight 600
- **On tap**: close dialog, return to Settings
- **Transition**: 150ms

###### Delete Button (right, flex 1)
- **Text**: "Delete Account"
- **Style**: destructive button (red background)
  - Background: #DC2626 (red)
  - Color: white
  - Border: none
- **Height**: 44px
- **Border radius**: 8px
- **Font**: 14px, weight 600
- **Disabled state** (if confirmation input doesn't match): opacity 0.5, cursor not-allowed
- **On tap**:
  - POST `/api/account/delete` (with confirmation)
  - Request: `{ "confirmed": true }`
  - Show loading spinner (disable button)
  - On success:
    - Show success message: "Account deleted" (2 sec)
    - Clear all local storage and cache
    - Redirect to onboarding or home screen
    - Or show full-screen message: "Your account has been deleted. Goodbye!" with option to reinstall
  - On error: show error message, keep dialog open
- **Transition**: 150ms
- **Hover state** (if enabled): darken to #B91C1C

---

# FOOTER SECTION

## Container
- **Margin**: 32px 16px 0
- **Padding**: 32px 0 48px
- **Border top**: 1px solid #F3F4F6
- **Background**: white
- **Display**: flex, flex-direction column, gap 16px, align-items center, text-align center

## App Version

### Text
- **Font**: system font, 11px, weight 400, color #9CA3AF
- **Text**: "Version 1.0.0"
- **Margin**: 0

## Powered By Credit

### Text
- **Font**: system font, 12px, weight 500, color #6B7280
- **Text**: "Powered by MedGemma"
- **Link**: optional, to https://medgemma.com (or internal link)
- **Margin**: 0
- **Hover**: color #1F2937 (if link)

## Links Row

### Container
- **Display**: flex, gap 16px, justify-content center, flex-wrap wrap
- **Margin**: 8px top

### Links
Each link shares this styling:
- **Font**: system font, 12px, weight 500, color #2563EB
- **Text decoration**: none
- **Cursor**: pointer
- **Padding**: 4px 0
- **Hover state**: text-decoration underline, color #1D4ED8
- **Transition**: 150ms

#### Privacy Policy Link
- **Text**: "Privacy Policy"
- **href**: `/privacy` or external link
- **Target**: `_blank` if external
- **Margin**: 0

#### Terms of Service Link
- **Text**: "Terms of Service"
- **href**: `/terms` or external link
- **Target**: `_blank` if external
- **Margin**: 0

---

## Responsive Behavior

### Mobile (max-width 420px)
- Full-screen navigation or slide-out drawer
- All sections stack vertically
- Buttons and inputs full width
- 16px horizontal padding throughout
- Time pickers: use native mobile time picker (input type="time")
- Dialogs: bottom-sheet style (slide up from bottom)

### Tablet/Desktop (420px+)
- Settings as standalone page or centered modal
- Same layout and spacing
- Dialogs: centered modal on screen
- Hover states enabled
- Time pickers: custom web-based picker or native input

---

## State Management

- **Active section** (if collapsible): store in context or component state
- **Field edit mode**: track which field is currently being edited
- **Form state**: capture input values during editing
- **Loading states**: track async operations (save, delete, resync)
- **Error messages**: display and auto-dismiss after 5 seconds

---

## Data Integration

### Expected Endpoints

#### 1. Get Profile
- **Endpoint**: GET `/api/profile`
- **Response**:
  ```json
  {
    "name": "Sarah Johnson",
    "phone": "+15551234567",
    "email": "sarah@example.com",
    "communicationChannels": {
      "sms": true,
      "whatsapp": false,
      "voice": false,
      "email": true
    },
    "notificationFrequency": "few_times_week",
    "quietHours": {
      "enabled": true,
      "startTime": "22:00",
      "endTime": "08:00"
    },
    "recordsConnected": {
      "connected": true,
      "provider": "Epic MyChart",
      "lastSynced": "2024-05-15T15:22:00Z"
    }
  }
  ```

#### 2. Update Profile Fields
- **Endpoint**: PATCH `/api/profile`
- **Request**: `{ "name": "New Name" }` or `{ "email": "new@example.com" }`
- **Response**: `{ "success": true, "field": "name", "value": "New Name" }`

#### 3. Request Phone/Email Verification
- **Endpoint**: POST `/api/profile/verify/{type}`
- **Request**: `{ "phone": "+15551234567" }` or `{ "email": "new@example.com" }`
- **Response**: `{ "verificationSent": true, "destination": "(555) 123-4567" }`

#### 4. Submit Verification Code
- **Endpoint**: POST `/api/profile/verify-code`
- **Request**: `{ "type": "phone" | "email", "code": "123456" }`
- **Response**: `{ "verified": true }`

#### 5. Update Communication Preferences
- **Endpoint**: PATCH `/api/profile/communication`
- **Request**: `{ "channels": { "sms": true, "email": false }, "frequency": "weekly", "quietHours": { ... } }`
- **Response**: `{ "success": true }`

#### 6. Pause/Unpause Communications
- **Endpoint**: PATCH `/api/profile/pause`
- **Request**: `{ "paused": true }`
- **Response**: `{ "success": true }`

#### 7. Delete Account
- **Endpoint**: POST `/api/account/delete`
- **Request**: `{ "confirmed": true }`
- **Response**: `{ "success": true, "message": "Account deleted" }`

---

## Validation Rules

### Name
- Required
- Min length: 2 characters
- Max length: 100 characters
- Allowed characters: letters, spaces, hyphens, apostrophes

### Phone
- Required
- Valid phone number format
- Must be different from current (if changing)

### Email
- Required
- Valid email format
- Must be different from current (if changing)
- Must be unique (not in use by another account)

### Quiet Hours
- startTime < endTime (within same day, or crosses midnight)
- Times in HH:MM 24-hour format internally
- Display in 12-hour format to user

---

## Error Handling

### Network Errors
- Show toast: "Unable to save. Please check your connection and try again." (5 sec)
- Keep field in edit mode so user doesn't lose their changes
- Provide "Retry" button inline

### Validation Errors
- Show error message below field (12px, red #DC2626)
- Highlight field border in red
- Prevent save button click
- Auto-clear error when user corrects input

### Verification Timeouts
- Phone verification: "Code expired. We'll send a new one." with "Resend" button
- Email verification: "Link expired. Request a new verification email." with "Resend" button

### Delete Account Errors
- Keep dialog open
- Show error message: "Unable to delete account. Please try again." (red text)
- Log error for support investigation

---

## Security Notes

- **Phone verification**: send SMS with 6-digit code (not full URL)
- **Email verification**: send link with token parameter (expires in 24 hours)
- **Account deletion**: require name confirmation to prevent accidental deletions
- **HTTPS only**: all profile and account endpoints must use HTTPS
- **CSRF protection**: include CSRF token in all PATCH/POST requests
- **Rate limiting**: limit verification attempts to 3 per 15 minutes
- **Password**: consider adding password change flow if future feature (not in MVP)

---

## Accessibility

- **Labels**: all form fields have associated `<label>` elements
- **Focus states**: all interactive elements have visible focus indicators
- **Color**: don't rely solely on color (use icons, text, state indicators)
- **Touch targets**: all buttons and toggles minimum 44px × 44px
- **Semantics**: use `<button>`, `<input>`, `<select>` for proper element types
- **ARIA**: add aria-label to icon-only buttons, aria-describedby to help text

---

## Animation & Transitions

- **Field edit toggle**: smooth fade-in/out (150ms)
- **Toggle switches**: smooth slide (200ms)
- **Modal open/close**: fade (200ms) or slide (300ms)
- **Success/error messages**: fade in (150ms), fade out (150ms) after delay
- **Loading spinners**: rotating animation (1.5s), infinite linear

---

## Notes for Implementation

1. Use form validation library (e.g., React Hook Form, Formik) to manage field states
2. Debounce validation inputs (300ms) to avoid excessive checks
3. Store edit state in local component state, only persist on save
4. Implement optimistic updates for toggles (update UI immediately, revert on error)
5. Cache profile data in context or state management to reduce API calls
6. Add analytics: track which settings users modify most
7. Consider adding password change flow in future iteration
8. Test all dialogs on mobile; ensure proper scrolling within modals
9. Implement auto-logout after account deletion (clear auth tokens)
10. Add confirmation email for account deletion (send after deletion completes)
