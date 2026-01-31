# VoicePlay - Voice Gaming Accessibility Tool

🎮 **Voice controls that work with ANY game** via keyboard simulation

VoicePlay is a web-based accessibility tool that enables voice-controlled gaming. Say commands like "jump" or "left" and VoicePlay simulates the corresponding keyboard key press.

![VoicePlay Screenshot](screenshot.png)

## Features

### 🎤 Voice Recognition
- Uses Web Speech API for browser-native voice recognition
- Continuous listening mode - no need to press buttons
- Adjustable confidence threshold to reduce false positives
- Support for multiple languages (English US/UK, Spanish, French, German)

### ⌨️ Command Mapping
- Map any voice command to any keyboard key
- Built-in defaults for common gaming actions (jump, left, right, etc.)
- Aliases for natural speech variations ("hop" = "jump", "fire" = "shoot")
- Fuzzy matching to catch similar-sounding words

### 📁 Profile System
- Save different command configurations for different games
- Game-specific presets: Platformer, FPS, Racing, RPG
- Import/export profiles as JSON
- Quick profile switching

### ♿ Accessibility First
- **WCAG 2.1 AA compliant** color contrasts
- **High contrast mode** for low vision users
- **Large text mode** (normal, large, extra-large)
- **Reduced motion** option for vestibular disorders
- **Screen reader friendly** with ARIA labels
- **Keyboard navigable** - no mouse required
- **Minimum 44px touch targets** for motor impairments

### 🎮 Demo Game
- Built-in side-scrolling obstacle game
- Test your voice commands immediately
- Works with both voice and keyboard controls
- Score tracking with high scores

## Quick Start

1. **Open VoicePlay** in Chrome, Edge, or another Web Speech API-compatible browser
2. **Click "Start Listening"** and allow microphone access
3. **Say commands** like "jump", "left", or "right"
4. **Watch the feedback** showing recognized commands
5. **Try the Demo Game** to test your setup

### Running Locally

```bash
# Clone or download the project
cd VoicePlay-Accessibility

# Start a local server (Python 3)
python3 -m http.server 8080

# Or with Node.js
npx serve

# Open in browser
open http://localhost:8080
```

## Voice Commands

### Default Mappings

| Voice Command | Key Press | Aliases |
|---------------|-----------|---------|
| "jump" | Spacebar | hop, leap, spring, bounce |
| "left" | Left Arrow | go left, move left |
| "right" | Right Arrow | go right, move right |
| "up" | Up Arrow | go up, move up, forward |
| "down" | Down Arrow | go down, move down, back |
| "shoot" | X | fire, attack, blast |
| "action" | E | use, interact, activate |
| "start" | Enter | go, begin, play |
| "pause" | Escape | stop, wait, hold |

### Custom Commands

1. Go to **Controls** tab
2. Click **Add New Command**
3. Type your voice command (e.g., "crouch")
4. Click the key field and press the key to map
5. Commands are auto-saved to your active profile

## Browser Support

| Browser | Support | Notes |
|---------|---------|-------|
| Chrome | ✅ Full | Recommended |
| Edge | ✅ Full | Chromium-based |
| Safari | ⚠️ Partial | May require flags |
| Firefox | ❌ None | Web Speech API not supported |

## Settings

### Voice Recognition
- **Language**: Choose recognition language
- **Confidence Threshold**: Higher = more accurate, lower = more responsive
- **Continuous Listening**: Keep listening after each command

### Accessibility
- **High Contrast Mode**: Black background with high-contrast colors
- **Reduce Motion**: Disable animations
- **Sound Feedback**: Audio beep on command recognition
- **Text Size**: Normal, Large, or Extra Large

## Architecture

```
VoicePlay-Accessibility/
├── index.html          # Main HTML structure (accessible, semantic)
├── styles.css          # Accessible CSS with theming support
├── app.js              # Main application controller
├── voice-engine.js     # Web Speech API wrapper
├── command-mapper.js   # Voice → key mapping logic
├── profiles.js         # Profile save/load system
├── demo-game.js        # Built-in test game
└── README.md           # This file
```

## How It Works

1. **Voice Engine** listens using Web Speech API
2. **Command Mapper** finds matching commands (exact, fuzzy, or alias)
3. **App** displays feedback and triggers key simulation
4. **KeyboardEvent** is dispatched to simulate the key press

> ⚠️ **Note**: This demo simulates keys within the browser. For system-wide keyboard simulation (controlling actual games), a native application would be required.

## Limitations

- **Browser-only**: Key simulation works within the browser, not system-wide
- **Latency**: Voice recognition has ~200-500ms latency
- **Accuracy**: Depends on microphone quality and background noise
- **Browser support**: Requires Chrome or Edge for full functionality

## Future Enhancements

- [ ] Native app version with system-wide keyboard simulation
- [ ] Hold/release commands (e.g., "hold left" ... "release left")
- [ ] Command sequences (e.g., "combo" = jump + shoot)
- [ ] Voice feedback mode (text-to-speech confirmations)
- [ ] Customizable sound effects
- [ ] Gamepad simulation
- [ ] Record and replay command sequences

## Contributing

This is an accessibility project - contributions that improve usability for people with disabilities are especially welcome!

## License

MIT License - Free to use, modify, and distribute.

---

Made with ❤️ for accessible gaming
