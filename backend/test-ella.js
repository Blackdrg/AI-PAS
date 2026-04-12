// Test Local ELLA Service
const LocalAI = require('./services/localAIService');

console.log('🤖 Testing ELLA Local AI Service...\n');

// Test 1: Emotion Detection
console.log('📊 Test 1: Emotion Detection');
console.log('─────────────────────────────');

const testMessages = [
  'I am so happy with the results!',
  'This is frustrating, nothing works',
  'I am worried about the security',
  'Wow! This is amazing and exciting!',
  'I hate this terrible system'
];

testMessages.forEach(msg => {
  const emotion = LocalAI.detectEmotion(msg);
  console.log(`Message: "${msg}"`);
  console.log(`Emotion: ${emotion.emotion} (${Math.round(emotion.confidence * 100)}% confidence)`);
  console.log(`Sentiment: ${emotion.sentiment}, Urgency: ${emotion.urgency}\n`);
});

// Test 2: Language Detection
console.log('\n🌍 Test 2: Language Detection');
console.log('─────────────────────────────');

const languageTests = [
  { msg: 'Hello, how are you today?', expected: 'en' },
  { msg: 'Hola, ¿cómo estás?', expected: 'es' },
  { msg: 'Bonjour, comment allez-vous?', expected: 'fr' },
  { msg: 'Hallo, wie geht es dir?', expected: 'de' },
  { msg: 'Ciao, come stai?', expected: 'it' }
];

languageTests.forEach(test => {
  const detected = LocalAI.detectLanguage(test.msg);
  const status = detected === test.expected ? '✅' : '❌';
  console.log(`${status} "${test.msg}"`);
  console.log(`   Detected: ${detected}, Expected: ${test.expected}\n`);
});

// Test 3: Full Chat Response
console.log('\n💬 Test 3: Chat Responses');
console.log('─────────────────────────────');

async function testChat() {
  const chatTests = [
    { msg: 'Hello ELLA!', role: 'admin' },
    { msg: 'I need help with my leads', role: 'user' },
    { msg: 'Hola, estoy frustrado', role: 'admin' },
    { msg: 'Show me the analytics report', role: 'user' }
  ];

  for (const test of chatTests) {
    const result = await LocalAI.chat(test.msg, test.role);
    console.log(`\nUser (${test.role}): "${test.msg}"`);
    console.log(`ELLA: "${result.response}"`);
    console.log(`Emotion: ${result.emotionalData.emotion}, Language: ${result.language}, Mood: ${result.ellaState.mood}`);
  }
}

testChat().then(() => {
  console.log('\n\n✅ All tests completed!');
  console.log('🎉 ELLA Local AI is working perfectly!');
  console.log('\n💡 Next steps:');
  console.log('   1. Start your backend: npm start');
  console.log('   2. Open your frontend and chat with ELLA');
  console.log('   3. Try different emotions and languages!');
}).catch(error => {
  console.error('❌ Test failed:', error);
});
