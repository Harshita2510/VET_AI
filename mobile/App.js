/**
 * PashuSwasthya (पशु स्वास्थ्य) - Cattle Disease Detection App
 *
 * React Native app for farmers to detect cattle diseases from photos.
 * Supports Hindi and English.
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  Image,
  ScrollView,
  ActivityIndicator,
  StatusBar,
  Alert,
  SafeAreaView,
  TextInput,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';

// ─── CONFIG ──────────────────────────────────────────────────────────────────
const LOCAL_API_URL = Platform.OS === 'web' ? 'http://localhost:8080' : 'http://10.154.216.241:8080';
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || LOCAL_API_URL;
const API_URL = `${API_BASE_URL.replace(/\/$/, '')}/predict`;
const FOLLOW_UP_URL = API_URL.replace(/\/predict$/, '/follow-up');
const REQUEST_TIMEOUT_MS = 15000;

async function appendImageToFormData(formData, uri, index) {
  const fileName = `photo-${index + 1}.jpg`;

  if (Platform.OS === 'web') {
    const imageResponse = await fetch(uri);
    const blob = await imageResponse.blob();
    formData.append('images', blob, fileName);
    return;
  }

  formData.append('images', {
    uri,
    name: fileName,
    type: 'image/jpeg',
  });
}

// ─── TRANSLATIONS ─────────────────────────────────────────────────────────────
const LANG = {
  en: {
    appName: 'VETAI',
    tagline: 'Multi-angle cattle disease detection',
    uploadBtn: 'Upload Photos',
    cameraBtn: 'Take Photo',
    addMoreBtn: 'Add More Photos',
    analyzeBtn: 'Analyze All Photos',
    analyzing: 'Analyzing all selected photos...',
    result: 'Final Diagnosis',
    confidence: 'Confidence',
    treatment: 'Treatment Steps',
    allProbs: 'Combined Probabilities',
    lowConf: 'Low confidence. Please capture clearer photos from more angles.',
    tryAgain: 'Start Again',
    toggleLang: 'हिंदी',
    selectImg: 'Add multiple photos of the same cow from different angles.',
    selectedPhotos: 'Selected photos',
    photoCount: 'photos selected',
    angleHint: 'Use front, side, close-up, and full-body angles for the same animal.',
    contactVet: 'Contact Veterinarian',
    error: 'Error analyzing images. Check your connection.',
    permissionTitle: 'Permission required',
    permissionMessage: 'Camera or gallery permission is needed.',
    analysisSummary: 'Photos analyzed',
    askTitle: 'Ask a follow-up question',
    askPlaceholder: 'Ask about symptoms, care, isolation, or what to do next...',
    askButton: 'Ask AI',
    asking: 'Getting follow-up answer...',
    followUpError: 'Could not get the follow-up answer.',
    emptyQuestion: 'Please enter a question first.',
    youLabel: 'You',
    aiLabel: 'AI assistant',
    timeout:
      'Request timed out. Make sure your phone and backend are on the same Wi-Fi and the API is running on port 8080.',
  },
  hi: {
    appName: 'VETAI',
    tagline: 'एक ही पशु की कई फोटो से जांच',
    uploadBtn: 'फोटो अपलोड करें',
    cameraBtn: 'फोटो लें',
    addMoreBtn: 'और फोटो जोड़ें',
    analyzeBtn: 'सभी फोटो जांचें',
    analyzing: 'सभी चुनी गई फोटो का विश्लेषण हो रहा है...',
    result: 'अंतिम निदान',
    confidence: 'सटीकता',
    treatment: 'उपचार के कदम',
    allProbs: 'मिली-जुली संभावनाएं',
    lowConf: 'सटीकता कम है। कृपया और स्पष्ट फोटो अलग-अलग एंगल से लें।',
    tryAgain: 'फिर से शुरू करें',
    toggleLang: 'English',
    selectImg: 'एक ही पशु की अलग-अलग एंगल से कई फोटो जोड़ें।',
    selectedPhotos: 'चुनी गई फोटो',
    photoCount: 'फोटो चुनी गईं',
    angleHint: 'एक ही पशु की सामने, साइड, क्लोज-अप और फुल-बॉडी फोटो लें।',
    contactVet: 'पशु चिकित्सक से संपर्क करें',
    error: 'छवियों के विश्लेषण में त्रुटि। कनेक्शन जांचें।',
    permissionTitle: 'अनुमति आवश्यक',
    permissionMessage: 'कैमरा या गैलरी की अनुमति जरूरी है।',
    analysisSummary: 'विश्लेषित फोटो',
    askTitle: 'फॉलो-अप सवाल पूछें',
    askPlaceholder: 'लक्षण, देखभाल, अलग रखने या आगे क्या करें यह पूछें...',
    askButton: 'AI से पूछें',
    asking: 'फॉलो-अप उत्तर लिया जा रहा है...',
    followUpError: 'फॉलो-अप उत्तर नहीं मिल सका।',
    emptyQuestion: 'पहले अपना सवाल लिखें।',
    youLabel: 'आप',
    aiLabel: 'AI सहायक',
    timeout:
      'अनुरोध समय सीमा से बाहर हो गया। सुनिश्चित करें कि आपका फोन और बैकएंड एक ही Wi-Fi पर हैं और API पोर्ट 8080 पर चल रही है।',
  },
};

// ─── SEVERITY COLORS ─────────────────────────────────────────────────────────
const SEVERITY_COLOR = {
  None: '#4CAF50',
  'कोई नहीं': '#4CAF50',
  'Moderate-High': '#FF9800',
  'मध्यम-गंभीर': '#FF9800',
  High: '#F44336',
  'गंभीर': '#F44336',
};

function Header({ lang, onToggle }) {
  const t = LANG[lang];

  return (
    <View style={styles.header}>
      <View>
        <Text style={styles.headerTitle}>{t.appName}</Text>
        <Text style={styles.headerTagline}>{t.tagline}</Text>
      </View>
      <TouchableOpacity style={styles.langBtn} onPress={onToggle}>
        <Text style={styles.langBtnText}>{t.toggleLang}</Text>
      </TouchableOpacity>
    </View>
  );
}

function ImageSection({ images, lang, onUpload, onCamera }) {
  const t = LANG[lang];

  return (
    <View style={styles.imageSection}>
      {images.length > 0 ? (
        <>
          <Image source={{ uri: images[0] }} style={styles.selectedImage} resizeMode="cover" />
          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>
              {images.length} {t.photoCount}
            </Text>
          </View>
          <Text style={styles.selectionTitle}>{t.selectedPhotos}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbRow}>
            {images.map((uri, index) => (
              <View key={`${uri}-${index}`} style={styles.thumbWrap}>
                <Image source={{ uri }} style={styles.thumbnail} />
                <Text style={styles.thumbLabel}>{index + 1}</Text>
              </View>
            ))}
          </ScrollView>
        </>
      ) : (
        <View style={styles.imagePlaceholder}>
          <Text style={styles.placeholderIcon}>🐄</Text>
          <Text style={styles.placeholderText}>{t.selectImg}</Text>
        </View>
      )}

      <Text style={styles.angleHint}>{t.angleHint}</Text>

      <View style={styles.imageButtons}>
        <TouchableOpacity style={[styles.btn, styles.btnOutline]} onPress={onUpload}>
          <Text style={styles.btnOutlineText}>
            📁 {images.length > 0 ? t.addMoreBtn : t.uploadBtn}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.btn, styles.btnOutline]} onPress={onCamera}>
          <Text style={styles.btnOutlineText}>📷 {t.cameraBtn}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function ResultCard({ result, lang }) {
  const t = LANG[lang];
  const info = result.disease_info;
  const isHindi = lang === 'hi';
  const name = isHindi ? info.name_hi : info.name_en;
  const description = isHindi ? info.description_hi : info.description_en;
  const treatments = isHindi ? info.treatment_hi : info.treatment_en;
  const severity = isHindi ? info.severity_hi : info.severity;
  const severityColor = SEVERITY_COLOR[severity] || '#888';

  return (
    <View style={styles.resultCard}>
      <View style={[styles.resultHeader, { borderLeftColor: info.color || '#4CAF50' }]}>
        <Text style={styles.resultIcon}>{info.icon}</Text>
        <View style={styles.resultHeaderText}>
          <Text style={styles.resultName}>{name}</Text>
          <View style={styles.confRow}>
            <Text style={styles.confLabel}>{t.confidence}: </Text>
            <Text style={[styles.confValue, { color: info.color }]}>{result.confidence}%</Text>
          </View>
          <Text style={styles.summaryText}>
            {t.analysisSummary}: {result.image_count || 1}
          </Text>
        </View>
        <View
          style={[
            styles.severityBadge,
            { backgroundColor: `${severityColor}22`, borderColor: severityColor },
          ]}
        >
          <Text style={[styles.severityText, { color: severityColor }]}>{severity}</Text>
        </View>
      </View>

      <Text style={styles.description}>{description}</Text>

      {result.low_confidence_warning && (
        <View style={styles.warnBox}>
          <Text style={styles.warnText}>{t.lowConf}</Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>{t.allProbs}</Text>
      {Object.entries(result.all_probabilities).map(([cls, prob]) => (
        <View key={cls} style={styles.probRow}>
          <Text style={styles.probLabel}>{cls}</Text>
          <View style={styles.probBarBg}>
            <View
              style={[
                styles.probBarFill,
                { width: `${prob}%`, backgroundColor: info.color || '#2E7D32' },
              ]}
            />
          </View>
          <Text style={styles.probPercent}>{prob}%</Text>
        </View>
      ))}

      <Text style={styles.sectionTitle}>💊 {t.treatment}</Text>
      {treatments.map((step, index) => (
        <View key={index} style={styles.treatmentStep}>
          <View style={[styles.stepNum, { backgroundColor: info.color || '#2E7D32' }]}>
            <Text style={styles.stepNumText}>{index + 1}</Text>
          </View>
          <Text style={styles.stepText}>{step}</Text>
        </View>
      ))}

      <TouchableOpacity
        style={[styles.vetBtn, { backgroundColor: info.color || '#2E7D32' }]}
        onPress={() => Alert.alert(t.contactVet, '1962 (Pashu Helpline India)')}
      >
        <Text style={styles.vetBtnText}>{t.contactVet}</Text>
      </TouchableOpacity>
    </View>
  );
}

function FollowUpCard({
  lang,
  question,
  onChangeQuestion,
  onSubmit,
  history,
  loading,
}) {
  const t = LANG[lang];

  return (
    <View style={styles.followUpCard}>
      <Text style={styles.followUpTitle}>💬 {t.askTitle}</Text>
      <TextInput
        value={question}
        onChangeText={onChangeQuestion}
        placeholder={t.askPlaceholder}
        placeholderTextColor="#7A8F62"
        style={styles.followUpInput}
        multiline
        textAlignVertical="top"
      />
      <TouchableOpacity
        style={[styles.askBtn, loading && styles.askBtnDisabled]}
        onPress={onSubmit}
        disabled={loading}
      >
        <Text style={styles.askBtnText}>{loading ? t.asking : t.askButton}</Text>
      </TouchableOpacity>

      {history.map((item, index) => (
        <View
          key={`${item.role}-${index}`}
          style={[
            styles.chatBubble,
            item.role === 'user' ? styles.userBubble : styles.aiBubble,
          ]}
        >
          <Text style={styles.chatRole}>
            {item.role === 'user' ? t.youLabel : t.aiLabel}
          </Text>
          <Text style={styles.chatText}>{item.content}</Text>
        </View>
      ))}
    </View>
  );
}

export default function App() {
  const scrollViewRef = useRef(null);
  const [lang, setLang] = useState('hi');
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [analysisError, setAnalysisError] = useState('');
  const [followUpQuestion, setFollowUpQuestion] = useState('');
  const [followUpLoading, setFollowUpLoading] = useState(false);
  const [followUpHistory, setFollowUpHistory] = useState([]);
  const t = LANG[lang];

  useEffect(() => {
    if (!result) {
      return;
    }

    const timer = setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);

    return () => clearTimeout(timer);
  }, [result]);

  const appendImages = useCallback((newUris) => {
    if (!newUris.length) {
      return;
    }

    setImages((current) => {
      const next = [...current];

      newUris.forEach((uri) => {
        if (!next.includes(uri)) {
          next.push(uri);
        }
      });

      return next;
    });
    setResult(null);
    setAnalysisError('');
    setFollowUpQuestion('');
    setFollowUpHistory([]);
  }, []);

  const pickImage = useCallback(
    async (fromCamera = false) => {
      const { status } = fromCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(t.permissionTitle, t.permissionMessage);
        return;
      }

      const pickerResult = fromCamera
        ? await ImagePicker.launchCameraAsync({
            quality: 0.8,
            allowsEditing: true,
            aspect: [4, 3],
          })
        : await ImagePicker.launchImageLibraryAsync({
            quality: 0.8,
            allowsMultipleSelection: true,
            orderedSelection: true,
            selectionLimit: 6,
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
          });

      if (!pickerResult.canceled) {
        appendImages(pickerResult.assets.map((asset) => asset.uri));
      }
    },
    [appendImages, t.cameraBtn, t.permissionMessage, t.permissionTitle],
  );

  const analyze = useCallback(async () => {
    if (!images.length) {
      return;
    }

    setLoading(true);
    setResult(null);
    setAnalysisError('');

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
      const formData = new FormData();

      await Promise.all(
        images.map((uri, index) => appendImageToFormData(formData, uri, index)),
      );

      let response;

      try {
        response = await fetch(API_URL, {
          method: 'POST',
          body: formData,
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timeoutId);
      }

      if (!response.ok) {
        let message = 'Server error';

        try {
          const errorData = await response.json();
          message = errorData.error || message;
        } catch {
          // Keep the default message if the server did not return JSON.
        }

        throw new Error(message);
      }

      const data = await response.json();
      setResult(data);
      setFollowUpQuestion('');
      setFollowUpHistory([]);
    } catch (err) {
      const message = err.name === 'AbortError' ? t.timeout : err.message;
      setAnalysisError(message);
      Alert.alert('Error', `${t.error}\n\n${message}`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [images, t.error, t.timeout]);

  const askFollowUp = useCallback(async () => {
    const question = followUpQuestion.trim();

    if (!question) {
      Alert.alert('Error', t.emptyQuestion);
      return;
    }

    if (!result) {
      return;
    }

    setFollowUpHistory((current) => [...current, { role: 'user', content: question }]);
    setFollowUpQuestion('');
    setFollowUpLoading(true);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

      let response;

      try {
        response = await fetch(FOLLOW_UP_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            question,
            analysis: result,
            history: followUpHistory,
            lang,
          }),
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timeoutId);
      }

      if (!response.ok) {
        let message = t.followUpError;

        try {
          const errorData = await response.json();
          message = errorData.error || message;
        } catch {
          // Keep the default message if the server did not return JSON.
        }

        throw new Error(message);
      }

      const data = await response.json();
      setFollowUpHistory((current) => [
        ...current,
        { role: 'assistant', content: data.answer },
      ]);
    } catch (err) {
      setFollowUpHistory((current) => current.slice(0, -1));
      const message = err.name === 'AbortError' ? t.timeout : err.message;
      Alert.alert('Error', `${t.followUpError}\n\n${message}`);
      console.error(err);
    } finally {
      setFollowUpLoading(false);
    }
  }, [followUpHistory, followUpQuestion, lang, result, t.emptyQuestion, t.followUpError, t.timeout]);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar backgroundColor="#1B5E20" barStyle="light-content" />
      <Header lang={lang} onToggle={() => setLang((current) => (current === 'en' ? 'hi' : 'en'))} />

      <ScrollView
        ref={scrollViewRef}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ImageSection
          images={images}
          lang={lang}
          onUpload={() => pickImage(false)}
          onCamera={() => pickImage(true)}
        />

        {images.length > 0 && !loading && !result && (
          <Pressable
            style={({ pressed }) => [
              styles.analyzeBtn,
              pressed && styles.analyzeBtnPressed,
            ]}
            onPress={analyze}
          >
            <Text style={styles.analyzeBtnText}>🔍 {t.analyzeBtn}</Text>
          </Pressable>
        )}

        {!!analysisError && !loading && !result && (
          <View style={styles.inlineError}>
            <Text style={styles.inlineErrorText}>{analysisError}</Text>
          </View>
        )}

        {loading && (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#2E7D32" />
            <Text style={styles.loadingText}>{t.analyzing}</Text>
          </View>
        )}

        {result && (
          <>
            <Text style={styles.resultTitle}>📋 {t.result}</Text>
            <ResultCard result={result} lang={lang} />
            <FollowUpCard
              lang={lang}
              question={followUpQuestion}
              onChangeQuestion={setFollowUpQuestion}
              onSubmit={askFollowUp}
              history={followUpHistory}
              loading={followUpLoading}
            />
            <TouchableOpacity
              style={[styles.btn, styles.tryAgainBtn]}
              onPress={() => {
                setImages([]);
                setResult(null);
                setAnalysisError('');
                setFollowUpQuestion('');
                setFollowUpHistory([]);
              }}
            >
              <Text style={styles.tryAgainText}>🔄 {t.tryAgain}</Text>
            </TouchableOpacity>
          </>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F1F8E9' },
  scroll: { flex: 1 },
  scrollContent: { padding: 16 },
  bottomSpacer: { height: 40 },

  header: {
    backgroundColor: '#2E7D32',
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: 0.5 },
  headerTagline: { fontSize: 12, color: '#A5D6A7', marginTop: 2 },
  langBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  langBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },

  imageSection: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
  },
  selectedImage: {
    width: '100%',
    height: 220,
    borderRadius: 12,
    marginBottom: 10,
  },
  countBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#E8F5E9',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginBottom: 12,
  },
  countBadgeText: {
    color: '#1B5E20',
    fontSize: 12,
    fontWeight: '700',
  },
  selectionTitle: {
    color: '#1B5E20',
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 10,
  },
  thumbRow: { paddingBottom: 4 },
  thumbWrap: { marginRight: 10, alignItems: 'center' },
  thumbnail: {
    width: 72,
    height: 72,
    borderRadius: 12,
    backgroundColor: '#E8F5E9',
  },
  thumbLabel: {
    marginTop: 6,
    color: '#558B2F',
    fontSize: 12,
    fontWeight: '700',
  },
  imagePlaceholder: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    backgroundColor: '#F9FBE7',
    borderWidth: 2,
    borderColor: '#C5E1A5',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  placeholderIcon: { fontSize: 56, marginBottom: 8 },
  placeholderText: {
    color: '#558B2F',
    fontSize: 13,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  angleHint: {
    color: '#607D3B',
    fontSize: 12,
    lineHeight: 18,
    marginBottom: 12,
  },
  imageButtons: { flexDirection: 'row', gap: 10 },

  btn: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  btnOutline: {
    borderWidth: 1.5,
    borderColor: '#2E7D32',
    backgroundColor: '#fff',
  },
  btnOutlineText: {
    color: '#2E7D32',
    fontWeight: '700',
    fontSize: 13,
  },
  analyzeBtn: {
    backgroundColor: '#2E7D32',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#2E7D32',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
  },
  analyzeBtnPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },
  analyzeBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  inlineError: {
    backgroundColor: '#FFEBEE',
    borderColor: '#EF9A9A',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  inlineErrorText: {
    color: '#B71C1C',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
  },
  tryAgainBtn: {
    backgroundColor: '#ECEFF1',
    borderRadius: 12,
    marginTop: 8,
  },
  tryAgainText: {
    color: '#546E7A',
    fontWeight: '700',
    fontSize: 14,
  },

  loadingBox: { alignItems: 'center', padding: 30 },
  loadingText: { marginTop: 12, color: '#2E7D32', fontSize: 15 },

  resultTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1B5E20',
    marginBottom: 12,
    marginLeft: 4,
  },
  resultCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
  },
  followUpCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginTop: 14,
    marginBottom: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
  },
  followUpTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1B5E20',
    marginBottom: 10,
  },
  followUpInput: {
    minHeight: 96,
    borderWidth: 1,
    borderColor: '#C5E1A5',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#1A1A1A',
    backgroundColor: '#F9FBE7',
    marginBottom: 12,
  },
  askBtn: {
    backgroundColor: '#33691E',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    marginBottom: 14,
  },
  askBtnDisabled: {
    opacity: 0.7,
  },
  askBtnText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 14,
  },
  chatBubble: {
    borderRadius: 14,
    padding: 12,
    marginTop: 10,
  },
  userBubble: {
    backgroundColor: '#E8F5E9',
  },
  aiBubble: {
    backgroundColor: '#FFF8E1',
  },
  chatRole: {
    fontSize: 11,
    fontWeight: '800',
    color: '#607D3B',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  chatText: {
    color: '#2F3A22',
    fontSize: 13,
    lineHeight: 20,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    paddingLeft: 12,
    marginBottom: 12,
  },
  resultHeaderText: { flex: 1 },
  resultIcon: { fontSize: 36, marginRight: 12 },
  resultName: { fontSize: 18, fontWeight: '800', color: '#1A1A1A', marginBottom: 4 },
  confRow: { flexDirection: 'row', alignItems: 'center' },
  confLabel: { fontSize: 13, color: '#666' },
  confValue: { fontSize: 15, fontWeight: '800' },
  summaryText: { marginTop: 4, fontSize: 12, color: '#607D3B', fontWeight: '600' },
  severityBadge: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  severityText: { fontWeight: '700', fontSize: 12 },
  description: { color: '#444', fontSize: 13, lineHeight: 20, marginBottom: 16 },

  warnBox: {
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
    padding: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#FF9800',
    marginBottom: 12,
  },
  warnText: { color: '#E65100', fontSize: 12, fontWeight: '600' },

  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1B5E20',
    marginBottom: 10,
    marginTop: 4,
  },
  probRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  probLabel: { width: 110, fontSize: 12, color: '#444' },
  probBarBg: {
    flex: 1,
    height: 8,
    backgroundColor: '#E8F5E9',
    borderRadius: 4,
    overflow: 'hidden',
    marginHorizontal: 8,
  },
  probBarFill: { height: '100%', borderRadius: 4 },
  probPercent: {
    width: 44,
    fontSize: 12,
    fontWeight: '700',
    color: '#333',
    textAlign: 'right',
  },

  treatmentStep: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
    paddingRight: 4,
  },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    marginTop: 2,
    flexShrink: 0,
  },
  stepNumText: { color: '#fff', fontWeight: '800', fontSize: 12 },
  stepText: { flex: 1, fontSize: 13, color: '#333', lineHeight: 20 },

  vetBtn: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  vetBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
});
