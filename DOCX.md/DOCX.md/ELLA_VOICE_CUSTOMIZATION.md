# ELLA Voice Customization Guide

## Wake Word Activation

ELLA now responds to wake words:
- "ELLA"
- "Hey ELLA"
- "OK ELLA"

When you say any of these phrases, ELLA will:
1. Open the chat panel automatically
2. Respond with: "Yes Boss? I'm listening. What do you need?"
3. Start listening for your command

## Visual Indicator

A green microphone badge (🎤) appears on the AI button when ELLA is listening for the wake word.

## Custom Voice Integration

### Current Setup
ELLA currently uses the browser's built-in female voice (Samantha, Victoria, Zira, or Google Female).

### To Use Your Own Voice Sample

You have 3 options to clone your voice for ELLA:

---

### Option 1: ElevenLabs (Recommended - Best Quality)

**Steps:**
1. Sign up at https://elevenlabs.io
2. Go to "Voice Lab" → "Add Voice"
3. Upload your voice sample (minimum 30 seconds, clear audio)
4. Get your API Key from Settings
5. Get your Voice ID from Voice Lab

**Code Integration:**
```typescript
// In AIAssistant.tsx, replace the speak() function:

const speak = async (text: string) => {
  if (userRole !== 'admin') return;
  
  const ELEVENLABS_API_KEY = 'your_api_key_here';
  const VOICE_ID = 'your_voice_id_here';
  
  try {
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`,
      {
        method: 'POST',
        headers: {
          'Accept': 'audio/mpeg',
          'Content-Type': 'application/json',
          'xi-api-key': ELEVENLABS_API_KEY,
        },
        body: JSON.stringify({
          text: text,
          model_id: 'eleven_monolingual_v1',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.75,
          },
        }),
      }
    );

    const audioBlob = await response.blob();
    const audioUrl = URL.createObjectURL(audioBlob);
    const audio = new Audio(audioUrl);
    audio.play();
  } catch (error) {
    console.error('Voice synthesis error:', error);
  }
};
```

**Pricing:**
- Free: 10,000 characters/month
- Starter: $5/month - 30,000 characters
- Creator: $22/month - 100,000 characters

---

### Option 2: Play.ht

**Steps:**
1. Sign up at https://play.ht
2. Go to "Voice Cloning"
3. Upload 30-60 seconds of your voice
4. Get API credentials from Settings

**Code Integration:**
```typescript
const speak = async (text: string) => {
  if (userRole !== 'admin') return;
  
  const response = await fetch('https://api.play.ht/api/v2/tts', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer YOUR_API_KEY',
      'X-User-ID': 'YOUR_USER_ID',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text: text,
      voice: 'YOUR_CLONED_VOICE_ID',
      output_format: 'mp3',
    }),
  });

  const data = await response.json();
  const audio = new Audio(data.audio_url);
  audio.play();
};
```

**Pricing:**
- Free: 12,500 characters
- Creator: $31/month - 300,000 characters

---

### Option 3: Resemble.ai

**Steps:**
1. Sign up at https://resemble.ai
2. Record voice samples (3-10 minutes recommended)
3. Train your voice model
4. Get API key and voice UUID

**Code Integration:**
```typescript
const speak = async (text: string) => {
  if (userRole !== 'admin') return;
  
  const response = await fetch(
    'https://app.resemble.ai/api/v2/projects/YOUR_PROJECT_UUID/clips',
    {
      method: 'POST',
      headers: {
        'Authorization': 'Token YOUR_API_KEY',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        data: {
          body: text,
          voice_uuid: 'YOUR_VOICE_UUID',
          is_public: false,
        },
      }),
    }
  );

  const data = await response.json();
  // Poll for completion, then play audio
  const audio = new Audio(data.item.audio_src);
  audio.play();
};
```

**Pricing:**
- Basic: $0.006 per second
- Pro: Custom pricing

---

## Voice Sample Recording Tips

For best voice cloning results:

1. **Environment:**
   - Quiet room with no background noise
   - Use a good quality microphone
   - Avoid echo (use soft furnishings)

2. **Recording:**
   - Speak naturally and clearly
   - Vary your tone and emotion
   - Include different sentence types (questions, statements, commands)
   - Record at least 30 seconds (3-10 minutes for best results)

3. **Content:**
   - Read diverse text (news, stories, technical content)
   - Include common phrases ELLA will say
   - Vary pitch and speed naturally

4. **Sample Script for ELLA:**
```
Hello Boss! I'm ELLA, your autonomous AI assistant. All systems are operational and under my control.

Yes Boss? I'm listening. What do you need?

I've completed the system scan. Everything looks good, but I detected a minor performance issue in the database. Should I optimize it?

Security analysis complete. No threats detected. All systems are secure.

I'm monitoring the system in real-time. I'll alert you if anything requires your attention.

Understood. Executing your command now.

The ML model training is complete. Accuracy improved by 5%. Should I deploy it to production?
```

---

## File Location

The voice synthesis code is in:
```
admin-frontend/src/components/AIAssistant.tsx
```

Look for the `speak()` function around line 80-110.

---

## Environment Variables

Add to `admin-frontend/.env.local`:
```env
NEXT_PUBLIC_ELEVENLABS_API_KEY=your_key_here
NEXT_PUBLIC_ELEVENLABS_VOICE_ID=your_voice_id_here
```

Then use in code:
```typescript
const ELEVENLABS_API_KEY = process.env.NEXT_PUBLIC_ELEVENLABS_API_KEY;
const VOICE_ID = process.env.NEXT_PUBLIC_ELEVENLABS_VOICE_ID;
```

---

## Testing

1. Say "ELLA" or "Hey ELLA"
2. ELLA should respond with voice
3. Type or speak your command
4. ELLA responds with your custom voice

---

## Troubleshooting

**Wake word not working:**
- Check microphone permissions in browser
- Ensure you're using Chrome/Edge (best support)
- Speak clearly and at normal volume

**Voice not playing:**
- Check browser audio permissions
- Verify API key is correct
- Check browser console for errors
- Ensure audio is not muted

**Voice quality issues:**
- Use higher quality voice sample
- Adjust voice settings (stability, similarity)
- Try different voice cloning service

---

## Browser Compatibility

- **Chrome/Edge**: Full support ✅
- **Firefox**: Partial support (wake word may not work)
- **Safari**: Limited support (iOS 14.5+)

---

## Security Note

Store API keys in environment variables, never commit them to git:
```bash
# Add to .gitignore
.env.local
```
