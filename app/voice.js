import { useMemo, useState, useEffect } from "react";
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, Platform, ScrollView } from "react-native";
import { useTranslation } from "../lib/i18n";
import * as Speech from 'expo-speech';

async function speakText(text, language = 'en') {
  try {
    // Stop any ongoing speech
    await Speech.stop();
    
    console.log('Attempting to speak:', text, 'in language:', language);
    
    // Get available voices first
    let availableVoices = [];
    try {
      const voices = await Speech.getAvailableVoicesAsync();
      availableVoices = voices || [];
      console.log('Available voices:', availableVoices.map(v => `${v.language} - ${v.name}`));
    } catch (voiceError) {
      console.log('Could not get available voices:', voiceError);
    }
    
    // Try multiple language codes for better compatibility
    const languageOptions = {
      'hi': ['hi-IN', 'hi', 'hin'],
      'hindi': ['hi-IN', 'hi', 'hin'],
      'kn': ['kn-IN', 'kn', 'kan', 'knd'],  // Added knd for Kannada
      'kannada': ['kn-IN', 'kn', 'kan', 'knd'],  // Added knd for Kannada
      'en': ['en-US', 'en', 'eng'],
      'english': ['en-US', 'en', 'eng']
    };
    
    const options = languageOptions[language] || languageOptions['en'];
    let speechLanguage = 'en-US';
    let speechRate = 0.9;
    
    // Find the best available language
    for (const langCode of options) {
      const isAvailable = availableVoices.some(voice => {
        // Check exact match
        if (voice.language === langCode) return true;
        
        // Check prefix match (for codes like 'kn-IN' matching 'kn')
        const prefix = langCode.split('-')[0];
        if (voice.language.startsWith(prefix)) return true;
        
        // Special check for Kannada - some devices might use different codes
        if (language === 'kn' || language === 'kannada') {
          const kannadaVariants = ['kn', 'kan', 'knd', 'kan-IN', 'knd-IN'];
          if (kannadaVariants.some(variant => voice.language.includes(variant))) {
            return true;
          }
        }
        
        return false;
      });
      
      if (isAvailable) {
        speechLanguage = langCode;
        console.log('Found available language:', langCode);
        break;
      }
    }
    
    // Special fallback for Kannada - try common alternatives
    if ((language === 'kn' || language === 'kannada') && speechLanguage === 'en-US') {
      console.log('Trying special Kannada fallbacks...');
      const kannadaFallbacks = ['kn', 'kan', 'knd', 'kn-IN', 'kan-IN', 'knd-IN'];
      
      for (const fallback of kannadaFallbacks) {
        if (availableVoices.some(voice => voice.language.includes(fallback))) {
          speechLanguage = fallback;
          console.log('Found Kannada fallback:', fallback);
          break;
        }
      }
    }
    
    // Adjust speech rate based on language
    if (speechLanguage.includes('hi') || speechLanguage.includes('hin')) {
      speechRate = 0.8;
    } else if (speechLanguage.includes('kn') || speechLanguage.includes('kan') || speechLanguage.includes('knd')) {
      speechRate = 0.7;
    }
    
    console.log('Using language:', speechLanguage, 'with rate:', speechRate);
    
    // Try speaking with the selected language
    await Speech.speak(String(text || ""), {
      language: speechLanguage,
      rate: speechRate,
      pitch: 1.0,
      volume: 1.0,
    });
    
    return true;
  } catch (error) {
    console.log('Speech error details:', error);
    
    // Try fallback to English if original language failed
    if (language !== 'en') {
      console.log('Trying fallback to English...');
      try {
        await Speech.speak(String(text || ""), {
          language: 'en-US',
          rate: 0.9,
          pitch: 1.0,
          volume: 1.0,
        });
        return true;
      } catch (fallbackError) {
        console.log('English fallback also failed:', fallbackError);
      }
    }
    
    return false;
  }
}

export default function Voice() {
  const { t, language } = useTranslation();
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const [note, setNote] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState("");

  const examples = useMemo(
    () => [
      t('voiceExample1') || "Should I irrigate today?",
      t('voiceExample2') || "What fertilizer is good for black soil?",
      t('voiceExample3') || "Is it good time to sell tomato?",
      t('voiceExample4') || "What to do if leaf has brown spots?",
    ],
    []
  );

  const getSmartAnswer = (q) => {
    const text = String(q || "").toLowerCase().trim();
    
    if (!text) {
      return t('askQuestion') || "Ask a question to get recommendations.";
    }
    
    // Enhanced keyword matching with more comprehensive patterns
    if (text.includes("irrig") || text.includes("water") || text.includes("ನೀರಾವರಿ") || text.includes("सिंचाई")) {
      return t('irrigationAnswer') || "If rain is expected, reduce irrigation. Otherwise irrigate early morning and avoid waterlogging.";
    }
    
    if (text.includes("fert") || text.includes("manure") || text.includes("ಗೊಬ್ಬರ") || text.includes("खाद") || text.includes("उर्वरक")) {
      return t('fertilizerAnswer') || "Use compost/FYM first, then apply balanced NPK based on crop stage. Avoid overuse of nitrogen.";
    }
    
    if (text.includes("sell") || text.includes("price") || text.includes("ಬೆಲೆ") || text.includes("ದರ") || text.includes("बेचना") || text.includes("कीमत")) {
      return t('priceAnswer') || "Check today's market price and compare with average. If price is high, selling now may be beneficial.";
    }
    
    if (text.includes("spot") || text.includes("brown") || text.includes("disease") || text.includes("ರೋಗ") || text.includes("ಚುಕ್ಕೆ") || text.includes("बीमारी") || text.includes("रोग") || text.includes("फफूंद")) {
      return t('diseaseAnswer') || "Remove infected leaves, avoid overhead watering, and apply neem/copper-based spray as per label and local guidance.";
    }
    
    if (text.includes("weather") || text.includes("ಹವಾಮಾನ") || text.includes("मौसम") || text.includes("ಮಳೆ") || text.includes("बारिश") || text.includes("वर्षा")) {
      return t('weatherAnswer') || "Today is partly cloudy with moderate temperature. Good day for most farming activities.";
    }
    
    if (text.includes("seed") || text.includes("ಬಿತ್ತೆ") || text.includes("बीज") || text.includes("बीज")) {
      return t('seedAnswer') || "Choose quality seeds from certified sources. Consider soil type and climate for better germination.";
    }
    
    return t('voiceHelpText') || "I can help with weather, soil, crop and disease questions. Try one of the example questions.";
  };

  const testKannadaSupport = async () => {
    try {
      const voices = await Speech.getAvailableVoicesAsync();
      const kannadaVoices = voices.filter(voice => {
        const lang = voice.language.toLowerCase();
        return lang.includes('kn') || lang.includes('kan') || lang.includes('knd') || lang.includes('kannada');
      });
      
      console.log('Kannada voices found:', kannadaVoices.map(v => `${v.language} - ${v.name}`));
      console.log('All available voices:', voices.map(v => `${v.language} - ${v.name}`));
      
      if (kannadaVoices.length > 0) {
        setVoiceStatus(`✅ Found ${kannadaVoices.length} Kannada voice(s): ${kannadaVoices.map(v => v.language).join(', ')}`);
        return true;
      } else {
        setVoiceStatus(`❌ No Kannada voices found. Available: ${voices.length} voices (${voices.map(v => v.language).slice(0, 3).join(', ')}...)`);
        return false;
      }
    } catch (error) {
      console.log('Kannada voice test failed:', error);
      setVoiceStatus(`❌ Kannada test failed: ${error.message}`);
      return false;
    }
  };

  const testVoiceSupport = async () => {
    try {
      const voices = await Speech.getAvailableVoicesAsync();
      const currentLanguage = language || 'en';
      const availableLanguages = voices.map(v => v.language);
      
      console.log('Available languages:', availableLanguages);
      
      // Test specifically for Kannada if that's the current language
      if (currentLanguage === 'kn' || currentLanguage === 'kannada') {
        await testKannadaSupport();
      } else {
        setVoiceStatus(`Available: ${availableLanguages.length} voices. Current: ${currentLanguage}`);
      }
      
      return { voices, availableLanguages, currentLanguage };
    } catch (error) {
      console.log('Voice test failed:', error);
      setVoiceStatus('Voice test failed');
      return null;
    }
  };

  const onAsk = async () => {
    if (!query.trim()) {
      setNote(t('askQuestion') || 'Please enter a question first.');
      return;
    }
    
    setAnswer("");
    setNote("");
    setVoiceStatus("");
    setSpeaking(true);
    setIsListening(true);
    
    try {
      // Test voice support first
      const voiceTest = await testVoiceSupport();
      
      const a = getSmartAnswer(query);
      setAnswer(a);
      
      // Get the current language properly
      const currentLanguage = language || 'en';
      console.log('Speaking in language:', currentLanguage);
      
      // Speak the answer in current language
      const ok = await speakText(a, currentLanguage);
      
      if (!ok) {
        setNote(
          Platform.OS === "web"
            ? t('voiceNotAvailable') || "Voice output is not available on this device."
            : t('voiceError') || `Voice output failed for ${currentLanguage}. Text answer is shown below.`
        );
      } else {
        setVoiceStatus(`✅ Voice successful in ${currentLanguage}`);
      }
    } catch (error) {
      console.log('Voice assistant error:', error);
      setNote(t('generalError') || 'Sorry, I encountered an error. Please try again.');
      setVoiceStatus(`❌ Error: ${error.message}`);
    } finally {
      setSpeaking(false);
      setIsListening(false);
    }
  };
  
  const clearAll = () => {
    setQuery("");
    setAnswer("");
    setNote("");
    setVoiceStatus("");
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>🎙 {t('voiceAssistant') || 'Voice Assistant'}</Text>
      <Text style={styles.subtitle}>{t('voiceSubtitle') || 'Speak or type your question and hear recommendations.'}</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          placeholder={`${t('try') || 'Try'}: "${examples[0]}"`}
          multiline
          textAlignVertical="top"
          onSubmitEditing={onAsk}
        />
        
        <TouchableOpacity style={styles.clearButton} onPress={clearAll}>
          <Text style={styles.clearButtonText}>✕</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={[styles.button, speaking && styles.buttonDisabled]} 
        onPress={onAsk} 
        disabled={speaking || !query.trim()}
      >
        {speaking ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <Text style={styles.buttonText}>
            {isListening ? '🔊' : '🎙'} {t('askSpeak') || 'Ask & Speak'}
          </Text>
        )}
      </TouchableOpacity>

      {voiceStatus && (
        <View style={styles.statusCard}>
          <Text style={styles.statusTitle}>🔍 {t('voiceStatus') || 'Voice Status'}</Text>
          <Text style={styles.statusText}>{voiceStatus}</Text>
        </View>
      )}

      {answer && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('answer') || 'Answer'}</Text>
          <Text style={styles.cardText}>{answer}</Text>
          {note && <Text style={styles.note}>{note}</Text>}
        </View>
      )}
      
      {!answer && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{t('examples') || 'Examples'}</Text>
          {examples.map((e, idx) => (
            <TouchableOpacity 
              key={idx} 
              style={styles.exampleItem}
              onPress={() => setQuery(e)}
            >
              <Text style={styles.exampleText}>• {e}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 18, backgroundColor: "#eef2ff" },
  title: { fontSize: 24, fontWeight: "900", color: "#3730a3", marginTop: 16 },
  subtitle: { marginTop: 6, color: "#4338ca", fontWeight: "600", marginBottom: 12 },
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  input: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#c7d2fe",
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginRight: 10,
    minHeight: 80,
  },
  clearButton: {
    backgroundColor: "#ff6b6b",
    borderRadius: 14,
    padding: 10,
    alignItems: "center",
    justifyContent: "center",
    width: 40,
    height: 40,
  },
  clearButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  button: {
    marginTop: 12,
    backgroundColor: "#4f46e5",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  buttonDisabled: {
    backgroundColor: "#a0a0a0",
  },
  buttonText: { color: "#fff", fontWeight: "900" },
  card: {
    marginTop: 14,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#c7d2fe",
  },
  cardTitle: { fontWeight: "900", color: "#3730a3", marginBottom: 8 },
  cardText: { color: "#1f2937", fontWeight: "600", lineHeight: 20, marginBottom: 6 },
  note: { marginTop: 8, color: "#6b7280", fontWeight: "600", fontSize: 12 },
  exampleItem: {
    backgroundColor: "#f8f9fa",
    padding: 12,
    borderRadius: 8,
    marginBottom: 6,
  },
  exampleText: { 
    color: "#1f2937", 
    fontWeight: "500",
    fontSize: 14,
  },
  statusCard: {
    marginTop: 14,
    backgroundColor: "#fef3c7",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#fbbf24",
  },
  statusTitle: { fontWeight: "900", color: "#92400e", marginBottom: 8 },
  statusText: { color: "#78350f", fontWeight: "600", fontSize: 12 },
});

