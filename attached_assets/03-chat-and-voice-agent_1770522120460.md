# Spec 3: Chat & Voice Agent Interface

## Overview

The home screen is a chat-based voice agent interface. Patients interact with "Stone," their kidney stone prevention agent, through text messages or voice calls. The interface prioritizes simplicity and clarity, with a clean medical aesthetic (Apple Health / fintech vibe).

**Design System:**
- Primary: Dark blue (#1E3A5F)
- Accent: Blue (#2563EB)
- Success: Green (#059669)
- Alert: Red (#DC2626)
- Neutral backgrounds: Light gray (#F3F4F6), white (#FFFFFF)
- Font stack: System fonts (SF Pro Display on iOS, -apple-system, Segoe UI on Android/Windows)
- Mobile-first: max-width 420px, centered on larger screens
- White background for main view

---

## Layout Structure

The screen is divided into three vertical sections:

1. **Header** (40px, sticky)
2. **Messages Area** (flexible, scrollable)
3. **Input Area** (65px, fixed bottom)

When voice mode is active, the messages area transitions into a full-screen voice interface overlay.

---

## 1. Header (Sticky)

**Content:**
- Left: Agent name "Stone" (16px, #1E3A5F, font-weight: 600)
- Right: Connection status indicator (small dot, 8px diameter)
  - Green (#059669) = Connected
  - Yellow (#EAB308) = Connecting
  - Red (#DC2626) = Disconnected

**Styling:**
- Height: 40px
- Padding: 0 16px
- Border-bottom: 1px solid #E5E7EB
- Background: white
- Flex layout with space-between alignment
- Vertical alignment: center

**Connection Dot:**
- 8px diameter circle
- Animate a subtle pulse when in "Connecting" state (scale 0.8 to 1.0 over 1.5 seconds, infinite loop)
- No animation when green or red

---

## 2. Messages Area

**Container Properties:**
- Flex-grow: 1 (fills available space)
- Overflow-y: auto (scrollable)
- Padding: 16px
- Padding-bottom: 20px
- Scroll behavior: smooth

**Scrolling Behavior:**
- Auto-scroll to bottom when new messages arrive
- Preserve scroll position when user scrolls up to read history
- Slight fade effect at top of message area (CSS gradient overlay with transparent to opaque)

### Message Structure

**Agent Messages:**
- Alignment: left
- Background: #F3F4F6
- Text color: #1F2937
- Padding: 12px 16px
- Border-radius: 16px (rounded corners on all sides, but 4px tighter on the left side facing the agent)
- Max-width: 80% of container
- Margin-bottom: 8px
- Font-size: 15px
- Line-height: 1.5

**Patient Messages:**
- Alignment: right
- Background: #2563EB
- Text color: white
- Padding: 12px 16px
- Border-radius: 16px (rounded corners on all sides, but 4px tighter on the right side facing the patient)
- Max-width: 80% of container
- Margin-bottom: 8px
- Font-size: 15px
- Line-height: 1.5

**Timestamps:**
- Shown between message groups (not on every individual message)
- Format: "2:30 PM" or "Yesterday at 2:30 PM"
- Font-size: 12px
- Color: #9CA3AF
- Margin: 16px 0 12px 0
- Text-align: center

**"Agent is Typing..." Indicator:**
- Appears as a left-aligned message (same styling as agent messages)
- Three animated dots: "Typing..." with dots that appear/disappear in sequence
- Animation: each dot fades in over 300ms, pauses 200ms, then fades out. Stagger timing so dots appear one after another.
- Repeat infinitely until agent sends a message

### Message Card Types

Cards appear within the message area and are styled distinctly from plain text messages.

#### Prevention Tips Card

```
┌─────────────────────────────────┐
│ 💧 Drink More Water             │
│                                 │
│ Aim for 8-10 glasses daily.    │
│ Proper hydration is one of      │
│ the best ways to prevent        │
│ kidney stones.                  │
└─────────────────────────────────┘
```

**Structure:**
- Icon (emoji, 20px) + Title (14px, #1E3A5F, font-weight: 600)
- Body text (14px, #374151, line-height: 1.6)
- Padding: 12px
- Border-radius: 12px
- Background: white with 1px border (#E5E7EB)
- Max-width: 80%
- Left-aligned (agent message)

**Icons used:**
- 💧 Water/Hydration
- 🥗 Food/Diet
- 💊 Medication
- 📊 Data/Analytics
- ⏰ Schedule/Timing
- ⚠️ Alert/Important

#### Food Lists Card

```
┌────────────────────────────────┐
│ 🥗 Foods & Hydration           │
│                                │
│ ✅ INCREASE:                  │
│ • Water, lemon water           │
│ • Low-sodium foods             │
│ • Plant-based proteins         │
│                                │
│ ⚠️ LIMIT:                      │
│ • Spinach, beets               │
│ • High-sodium processed foods  │
│ • High-purine meats            │
└────────────────────────────────┘
```

**Structure:**
- Title with icon (14px, #1E3A5F, font-weight: 600)
- Two sections:
  - **Green section** (background: #ECFDF5, border-left: 3px solid #059669)
    - "✅ INCREASE:" header (13px, #059669, font-weight: 600)
    - Bullet list (14px, #374151)
  - **Red section** (background: #FEF2F2, border-left: 3px solid #DC2626)
    - "⚠️ LIMIT:" header (13px, #DC2626, font-weight: 600)
    - Bullet list (14px, #374151)
- Padding: 12px
- Border-radius: 12px
- Max-width: 80%
- Left-aligned (agent message)
- Margin-bottom: 8px

#### Medication Reminder Card

```
┌────────────────────────────────┐
│ 💊 Take Potassium Citrate      │
│                                │
│ 1,300mg twice daily            │
│ Next dose: Today at 6 PM       │
│                                │
│ [ ✓ Done ]  [ Dismiss ]        │
└────────────────────────────────┘
```

**Structure:**
- Title with icon (14px, #1E3A5F, font-weight: 600)
- Dosage info (14px, #374151)
- Next dose timing (13px, #6B7280, italic)
- Two action buttons:
  - **"✓ Done"** button:
    - Background: #ECFDF5, text color: #059669, font-weight: 600
    - Padding: 8px 16px
    - Border-radius: 8px
    - Border: 1px solid #D1FAE5
    - Cursor: pointer
    - On click: dismiss card, send confirmation message
  - **"Dismiss"** button:
    - Background: #F3F4F6, text color: #6B7280, font-weight: 600
    - Padding: 8px 16px
    - Border-radius: 8px
    - Border: 1px solid #E5E7EB
    - Cursor: pointer
    - On click: dismiss card silently
- Button row: display flex, gap 8px, margin-top: 12px
- Padding: 12px
- Border-radius: 12px
- Max-width: 80%
- Left-aligned (agent message)

### Quick Reply Suggestion Chips

Appear below an agent message (typically after a card or question).

```
┌─────────────────────────────────┐
│ [ Tell me more ]                │
│ [ What about calcium? ]         │
│ [ Show my plan ]                │
└─────────────────────────────────┘
```

**Structure:**
- Flex row, wrap if needed, gap 8px
- Each chip:
  - Background: white
  - Border: 1px solid #E5E7EB
  - Color: #1E3A5F
  - Font-size: 13px
  - Font-weight: 500
  - Padding: 8px 16px
  - Border-radius: 20px (fully rounded pill shape)
  - Cursor: pointer
  - Transition: all 150ms ease
  - Hover state: background #F3F4F6, border #D1D5DB
  - Active state (on click): background #2563EB, color white, border #2563EB
- Max-width: 80%
- Left-aligned (part of agent message block)
- Margin-top: 12px (spacing from card above)

**Interaction:**
- On click, insert the chip text as a patient message
- Send the message to the backend
- Disable chips while waiting for response

---

## 3. Input Area (Fixed at Bottom)

**Container:**
- Height: 65px
- Padding: 12px 16px
- Background: white
- Border-top: 1px solid #E5E7EB
- Display: flex
- Align-items: center
- Gap: 12px
- Position: fixed
- Bottom: 0
- Left: 50% (for centering)
- Transform: translateX(-50%)
- Width: 100% (max-width: 420px via parent wrapper)
- Z-index: 10

**Left Side - Mic Button:**
- Icon: microphone emoji 🎤 or SVG mic icon (20px)
- Background: transparent initially
- Border: 2px solid #2563EB
- Width: 44px
- Height: 44px
- Border-radius: 50% (perfect circle)
- Cursor: pointer
- Display: flex, align-items center, justify-content center
- Color: #2563EB
- Transition: all 150ms ease
- Hover state: background #EFF6FF, scale 1.05
- Active state (voice mode): background #2563EB, color white
- Font-size: 20px (if emoji)

**Center - Text Input Field:**
- Flex-grow: 1
- Height: 44px
- Padding: 0 12px
- Font-size: 15px
- Font-family: inherit (system font)
- Border: 1px solid #E5E7EB
- Border-radius: 8px
- Placeholder text: "Ask your agent anything..."
- Placeholder color: #9CA3AF
- Transition: border 150ms ease
- Focus state: border-color #2563EB, outline: none, box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1)

**Right Side - Send Button:**
- Icon: arrow or send icon (→) in SVG (18px) or emoji ↗️
- Background: transparent
- Border: none
- Width: 44px
- Height: 44px
- Cursor: pointer
- Color: #9CA3AF
- Display: flex, align-items center, justify-content center
- Transition: all 150ms ease
- Disabled state (empty text): opacity 0.5, cursor not-allowed
- Enabled state (text entered): color #2563EB
- Hover state (enabled): scale 1.1
- On click: submit message (when enabled)

**Behavior:**
- Send button is disabled/grayed out when input is empty
- Send button becomes enabled/colored when user types text
- Pressing Enter in text field also sends message
- After sending, clear input field and refocus it
- Auto-grow text input if user types multiple lines (max 3-4 lines before scrolling)

---

## 4. Voice Mode Interface

Voice mode replaces the messages area with a full-screen overlay. The transition is smooth and immersive.

**Trigger:**
- User taps the mic button in the input area

**Transition:**
- Messages area fades out and slides down over 300ms
- Voice interface fades in and scales up from 0.95 to 1.0 over 300ms
- Input area remains visible at the bottom

**Voice Mode Layout:**
- Full-height flex container filling the messages area
- Display: flex
- Flex-direction: column
- Align-items: center
- Justify-content: center
- Gap: 20px
- Padding: 20px

### Visual Indicator Animation

**Listening State:**
- Large circle (140px diameter) with animated pulsing effect
- Center: solid blue (#2563EB), 100px diameter
- Outer ring: semi-transparent blue (#2563EB with opacity 0.3), animates from 140px to 160px diameter
- Animation: 1.5 second loop
  - 0%: outer ring 140px, opacity 0.3
  - 50%: outer ring 160px, opacity 0
  - 100%: outer ring 140px, opacity 0.3
- Center text (if desired): "🎤" emoji (32px) or mic icon

**Agent Speaking State:**
- Waveform-style animation: 5 vertical bars, varying heights
- Bar width: 6px, gap between bars: 4px
- Colors: bars alternate or all use #2563EB
- Heights animate from 20px to 60px in a wave pattern
- Animation duration: 600ms, infinite loop, staggered timing
- Bars scale independently to create a smooth wave effect

**Visual Indicator Container:**
- Width: 180px
- Height: 180px
- Display: flex
- Align-items: center
- Justify-content: center

### Agent Name & Status

**Below the visual:**
- Agent name: "Stone" (24px, #1E3A5F, font-weight: 600)
- Status text: "Listening..." or "Speaking..." (16px, #6B7280, font-weight: 500)
- Status updates in real-time as the agent's state changes

### Live Transcript

**Below the status:**
- Subtitle text: "Tap to edit" or empty if no transcript
- Transcript appears as the patient speaks (live transcription)
- Font-size: 15px
- Color: #374151
- Max-width: 90%
- Text-align: center
- Margin-top: 16px
- Background: #F3F4F6
- Padding: 12px
- Border-radius: 8px
- Min-height: 40px
- Words appear and update smoothly as speech-to-text processes

**Transcript Behavior:**
- Only visible if user is speaking
- Shows partial/interim transcripts as speech is being processed
- Final transcript is confirmed and remains visible
- Can be tapped to edit if desired (optional feature)

### Control Buttons (Bottom of Voice Mode)

**Hang-Up / Exit Button:**
- Icon: phone with slash (☎️ or ❌) or red X
- Background: #DC2626
- Color: white
- Width: 56px
- Height: 56px
- Border-radius: 50% (perfect circle)
- Position: fixed at bottom center of voice area
- Display: flex, align-items center, justify-content center
- Font-size: 24px (if emoji)
- Cursor: pointer
- Transition: all 150ms ease
- Hover state: background #B91C1C, scale 1.05
- On click: exit voice mode, return to chat view

**Keyboard Icon (Switch to Text):**
- Icon: keyboard emoji ⌨️ or SVG keyboard icon
- Background: transparent
- Border: 1px solid #E5E7EB
- Color: #6B7280
- Width: 44px
- Height: 44px
- Border-radius: 8px
- Position: bottom-left of voice area (above input area if visible, or left of hang-up button)
- Display: flex, align-items center, justify-content center
- Font-size: 20px (if emoji)
- Cursor: pointer
- Transition: all 150ms ease
- Hover state: background #F3F4F6, border #D1D5DB
- On click: exit voice mode, focus text input field

**Button Layout:**
- Use flexbox to position buttons
- Hang-up button: center, prominent
- Keyboard button: top-right corner of voice interface area
- Spacing: 16px from edges

---

## 5. Sample Conversation (Initial State)

Load this conversation on app open (from backend, or as a prototype seed):

```
[Timestamp: "Today at 2:15 PM"]

Agent: "Hi Sarah, I'm your Stone prevention agent. I'm here to help you prevent your next kidney stone. How are you feeling today?"

Patient: "Good, I had my follow-up yesterday"

Agent: "That's great. How did the appointment go? Any changes to your medications?"

Patient: "They said my citrate is still low"

Agent: [Card] "Your citrate level is one of the most important factors in preventing calcium stones. Here are three things that can help:"
- Card 1: "💧 Drink More Water" - "Aim for 8-10 glasses daily. Proper hydration keeps your urine dilute, preventing crystal formation."
- Card 2: "🥗 Foods High in Citrate" - "Lemons, limes, oranges, and grapefruit are excellent sources. Even lemon water can make a difference."
- Card 3: "💊 Potassium Citrate" - "Your doctor may prescribe this. It directly increases urinary citrate levels."

[Quick Reply Chips]
- "Tell me more about citrate"
- "What foods help?"
- "Show my plan"
```

**Styling Notes for Sample:**
- First message from agent appears with light gray background, left-aligned
- Patient response appears with blue background, right-aligned, slightly indented right
- Agent's card message is left-aligned with three separate cards stacked vertically
- Each card has its own icon, title, and body text as described above
- Chips appear below the agent's last card-containing message

---

## Interaction Details

### Text Input Flow

1. User types in the input field
2. Send button becomes enabled (colored blue)
3. User presses Enter or clicks Send button
4. Input field is cleared
5. Patient message appears in chat (right-aligned, blue background)
6. Auto-scroll to bottom
7. "Agent is typing..." indicator appears
8. After agent responds, agent message appears (left-aligned, gray background)
9. Typing indicator disappears
10. If agent message includes cards or chips, render them

### Voice Input Flow

1. User taps mic button
2. Voice mode transitions in (fade/scale animation, 300ms)
3. Visual indicator pulses (listening mode)
4. Status shows "Listening..."
5. Browser requests microphone permissions (if needed)
6. Microphone becomes active
7. As user speaks, live transcript appears below visual
8. When user stops speaking, status changes to "Speaking..."
9. Visual indicator switches to waveform animation
10. Agent responds (audio playback in background)
11. Agent's response also appears as text in voice mode
12. User can tap hang-up button to exit and return to chat
13. Chat history updates with transcribed patient message and agent response

### Message Persistence

- Chat history persists across sessions
- On page reload or app close, messages are stored (backend)
- On app open, fetch chat history and load into messages area
- Auto-scroll to bottom of loaded history (or "scroll down" indicator if history is very long)

### Connection Status

- Dot in header indicates connection to backend/voice service
- Green (#059669): Connected and ready
- Yellow (#EAB308): Connecting (pulse animation)
- Red (#DC2626): Disconnected (static)
- Update status based on WebSocket or API connection state

---

## Mobile Responsiveness

- Max-width: 420px (apply to main container, center horizontally)
- On screens larger than 420px, center the interface with empty space on sides
- All touch targets (buttons) are at least 44x44px
- Input field font-size: 15px or larger (prevents iOS auto-zoom on focus)
- Padding and spacing scale proportionally (no horizontal scrolling)
- Messages area padding reduces slightly on very small screens (360px): 12px instead of 16px
- Landscape mode: reduce header height and adjust input area spacing

---

## Accessibility

- Voice mode visual indicators should have alt text / aria labels
- Buttons have clear focus states (outline or border)
- Input field has a label (visually hidden with sr-only class if needed)
- Messages have semantic HTML (articles, paragraphs)
- Color is not the only indicator (icons + text for actions)
- Waveform animation can be reduced/disabled for prefers-reduced-motion
- Touch targets are spacious and easy to tap
- Keyboard support: Enter to send messages, Tab to navigate

---

## Animation Specifications

All animations use ease-in-out or ease functions unless noted.

| Animation | Duration | Easing | Notes |
|-----------|----------|--------|-------|
| Voice mode transition | 300ms | ease-out | fade + scale |
| Connection dot pulse | 1500ms | ease-in-out | infinite |
| "Agent is typing" dots | 300ms stagger | ease | each dot fades in sequence |
| Listening visual pulse | 1500ms | ease-in-out | outer ring expands/contracts |
| Waveform bars | 600ms | ease-in-out | staggered wave pattern |
| Chip hover | 150ms | ease | scale + color shift |
| Send button hover | 150ms | ease | scale 1.1 |
| Mic button active | 150ms | ease | background color change |
| Text input focus | 150ms | ease | border color + shadow |

---

## Error States & Edge Cases

**No Internet Connection:**
- Connection dot turns red
- Send/mic buttons disabled (opacity 0.5, cursor not-allowed)
- Toast message: "Connection lost. Trying to reconnect..." (bottom of screen, above input, #DC2626 background, white text, auto-dismiss after 5s if reconnected)

**Voice Permission Denied:**
- Toast message: "Microphone permission denied. Please enable it in settings." (red, persistent until user taps to dismiss)
- Mic button remains disabled

**Agent Connection Lost During Voice Call:**
- Visual indicator transitions to red
- Status changes to "Connection lost. Attempting to reconnect..."
- Hang-up button remains active
- User can exit voice mode

**Empty Chat:**
- Show a welcome state in the messages area before any messages load:
  - Icon: 💚 (heart emoji)
  - Title: "Welcome, [Name]"
  - Subtitle: "Start a conversation with Stone to learn about preventing kidney stones."
  - Suggestion chips: "Get started" | "Tell me about my medications" | "Show my history"

**Very Long Conversation:**
- Implement virtual scrolling if chat history exceeds 500 messages (performance optimization)
- Show a "Load older messages" button when scrolling to top
- Or show a small indicator: "↑ 45 earlier messages" that's tappable to load

---

## Code Organization Notes

Structure components as:
- `ChatContainer` or `MainView` (parent flex container)
- `Header` (agent name + connection status)
- `MessagesArea` (scrollable message list)
- `MessageBubble` (agent message bubble)
- `MessageBubble` (patient message bubble)
- `MessageCard` (prevention tips, food lists, medication reminders)
- `QuickReplyChips` (container for chips)
- `InputArea` (mic button + text input + send button)
- `VoiceMode` (overlay with visual + transcript + buttons)
- `ConnectionStatus` (dot indicator)
- `TypingIndicator` (animated dots)

State management should track:
- `messages[]` (array of message objects with sender, type, content, timestamp)
- `voiceMode` (boolean or state enum: idle, listening, speaking)
- `connectionStatus` (enum: connected, connecting, disconnected)
- `inputText` (current text in input field)
- `transcript` (current live transcript during voice)
- `user` (name and other user metadata from backend)

---

## Color Palette Reference

For easy copying:

```
Primary Dark Blue: #1E3A5F
Accent Blue: #2563EB
Success Green: #059669
Alert Red: #DC2626
Light Gray (card bg): #F3F4F6
Border Gray: #E5E7EB
Text Gray: #374151
Placeholder Gray: #9CA3AF
Success Light: #ECFDF5
Alert Light: #FEF2F2
Connecting Yellow: #EAB308
```

---

## Next Steps

This spec is designed for a code generator (Replit AI) to build the frontend. The interface should be built with:
- HTML/CSS/JavaScript or React/Vue component structure
- CSS animations for all transitions
- WebSocket or fetch API for real-time updates
- Web Audio API for voice input/output
- Speech-to-Text API (Web Speech API or Deepgram/Twilio integration)
- Responsive design and touch-friendly interaction

All styling should be applied via CSS (or CSS-in-JS) using the exact colors, spacing, and dimensions provided above.
