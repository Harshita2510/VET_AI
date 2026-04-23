// /**
//  * PashuSwasthya (पशु स्वास्थ्य) - Cattle Disease Detection App
//  * 
//  * React Native app for farmers to detect cattle diseases from photos.
//  * Supports Hindi and English.
//  * 
//  * Setup:
//  *   npm install
//  *   npx expo start   (or react-native run-android / run-ios)
//  */

// import React, { useState, useCallback } from 'react';
// import {
//   View, Text, StyleSheet, TouchableOpacity, Image, ScrollView,
//   ActivityIndicator, StatusBar, Animated, Platform, Alert,
//   SafeAreaView, Dimensions
// } from 'react-native';
// import * as ImagePicker from 'expo-image-picker';

// const { width } = Dimensions.get('window');

// // ─── CONFIG ──────────────────────────────────────────────────────────────────
// // Change this to your server IP when running on a real device
// const API_URL = 'http://192.168.0.105:5000/predict';  // <-- UPDATE THIS

// // ─── TRANSLATIONS ─────────────────────────────────────────────────────────────
// const LANG = {
//   en: {
//     appName: 'PashuSwasthya',
//     tagline: 'AI Cattle Disease Detection',
//     uploadBtn: 'Upload Photo',
//     cameraBtn: 'Take Photo',
//     analyzeBtn: 'Analyze Now',
//     analyzing: 'Analyzing image...',
//     result: 'Diagnosis Result',
//     confidence: 'Confidence',
//     treatment: 'Treatment Steps',
//     allProbs: 'All Probabilities',
//     lowConf: '⚠️ Low confidence — please take a clearer photo',
//     tryAgain: 'Try Again',
//     toggleLang: 'हिंदी',
//     selectImg: 'Select an image to begin diagnosis',
//     severity: 'Severity',
//     contactVet: '📞 Contact Veterinarian',
//     share: 'Share Report',
//     error: 'Error analyzing image. Check your connection.',
//   },
//   hi: {
//     appName: 'पशु स्वास्थ्य',
//     tagline: 'AI पशु रोग पहचान',
//     uploadBtn: 'फोटो अपलोड करें',
//     cameraBtn: 'फोटो लें',
//     analyzeBtn: 'जांच करें',
//     analyzing: 'छवि का विश्लेषण हो रहा है...',
//     result: 'निदान परिणाम',
//     confidence: 'सटीकता',
//     treatment: 'उपचार के कदम',
//     allProbs: 'सभी संभावनाएं',
//     lowConf: '⚠️ कम सटीकता — कृपया स्पष्ट फोटो लें',
//     tryAgain: 'फिर से कोशिश करें',
//     toggleLang: 'English',
//     selectImg: 'निदान शुरू करने के लिए छवि चुनें',
//     severity: 'गंभीरता',
//     contactVet: '📞 पशु चिकित्सक से संपर्क करें',
//     share: 'रिपोर्ट शेयर करें',
//     error: 'छवि विश्लेषण में त्रुटि। कनेक्शन जांचें।',
//   }
// };

// // ─── SEVERITY COLORS ─────────────────────────────────────────────────────────
// const SEVERITY_COLOR = {
//   'None': '#4CAF50',
//   'कोई नहीं': '#4CAF50',
//   'Moderate-High': '#FF9800',
//   'मध्यम-गंभीर': '#FF9800',
//   'High': '#F44336',
//   'गंभीर': '#F44336',
// };

// // ─── COMPONENTS ──────────────────────────────────────────────────────────────

// function Header({ lang, onToggle }) {
//   const t = LANG[lang];
//   return (
//     <View style={styles.header}>
//       <View>
//         <Text style={styles.headerTitle}>{t.appName}</Text>
//         <Text style={styles.headerTagline}>{t.tagline}</Text>
//       </View>
//       <TouchableOpacity style={styles.langBtn} onPress={onToggle}>
//         <Text style={styles.langBtnText}>{t.toggleLang}</Text>
//       </TouchableOpacity>
//     </View>
//   );
// }

// function ImageSection({ image, lang, onUpload, onCamera }) {
//   const t = LANG[lang];
//   return (
//     <View style={styles.imageSection}>
//       {image ? (
//         <Image source={{ uri: image }} style={styles.selectedImage} resizeMode="cover" />
//       ) : (
//         <View style={styles.imagePlaceholder}>
//           <Text style={styles.placeholderIcon}>🐄</Text>
//           <Text style={styles.placeholderText}>{t.selectImg}</Text>
//         </View>
//       )}
//       <View style={styles.imageButtons}>
//         <TouchableOpacity style={[styles.btn, styles.btnOutline]} onPress={onUpload}>
//           <Text style={styles.btnOutlineText}>📁 {t.uploadBtn}</Text>
//         </TouchableOpacity>
//         <TouchableOpacity style={[styles.btn, styles.btnOutline]} onPress={onCamera}>
//           <Text style={styles.btnOutlineText}>📷 {t.cameraBtn}</Text>
//         </TouchableOpacity>
//       </View>
//     </View>
//   );
// }

// function ResultCard({ result, lang }) {
//   const t = LANG[lang];
//   const info = result.disease_info;
//   const isHindi = lang === 'hi';

//   const name = isHindi ? info.name_hi : info.name_en;
//   const description = isHindi ? info.description_hi : info.description_en;
//   const treatments = isHindi ? info.treatment_hi : info.treatment_en;
//   const severity = isHindi ? info.severity_hi : info.severity;
//   const severityColor = SEVERITY_COLOR[severity] || '#888';

//   return (
//     <View style={styles.resultCard}>
//       {/* Disease Name */}
//       <View style={[styles.resultHeader, { borderLeftColor: info.color || '#4CAF50' }]}>
//         <Text style={styles.resultIcon}>{info.icon}</Text>
//         <View style={{ flex: 1 }}>
//           <Text style={styles.resultName}>{name}</Text>
//           <View style={styles.confRow}>
//             <Text style={styles.confLabel}>{t.confidence}: </Text>
//             <Text style={[styles.confValue, { color: info.color }]}>
//               {result.confidence}%
//             </Text>
//           </View>
//         </View>
//         <View style={[styles.severityBadge, { backgroundColor: severityColor + '22', borderColor: severityColor }]}>
//           <Text style={[styles.severityText, { color: severityColor }]}>{severity}</Text>
//         </View>
//       </View>

//       {/* Description */}
//       <Text style={styles.description}>{description}</Text>

//       {/* Low confidence warning */}
//       {result.low_confidence_warning && (
//         <View style={styles.warnBox}>
//           <Text style={styles.warnText}>{t.lowConf}</Text>
//         </View>
//       )}

//       {/* Probability bars */}
//       <Text style={styles.sectionTitle}>{t.allProbs}</Text>
//       {Object.entries(result.all_probabilities).map(([cls, prob]) => (
//         <View key={cls} style={styles.probRow}>
//           <Text style={styles.probLabel}>{cls}</Text>
//           <View style={styles.probBarBg}>
//             <View style={[styles.probBarFill, { width: `${prob}%`, backgroundColor: info.color }]} />
//           </View>
//           <Text style={styles.probPercent}>{prob}%</Text>
//         </View>
//       ))}

//       {/* Treatment steps */}
//       <Text style={styles.sectionTitle}>💊 {t.treatment}</Text>
//       {treatments.map((step, i) => (
//         <View key={i} style={styles.treatmentStep}>
//           <View style={[styles.stepNum, { backgroundColor: info.color }]}>
//             <Text style={styles.stepNumText}>{i + 1}</Text>
//           </View>
//           <Text style={styles.stepText}>{step}</Text>
//         </View>
//       ))}

//       {/* Contact Vet */}
//       <TouchableOpacity
//         style={[styles.vetBtn, { backgroundColor: info.color }]}
//         onPress={() => Alert.alert(t.contactVet, '1962 (Pashu Helpline India)\n+91-11-25841378')}
//       >
//         <Text style={styles.vetBtnText}>{t.contactVet}</Text>
//       </TouchableOpacity>
//     </View>
//   );
// }

// // ─── MAIN APP ─────────────────────────────────────────────────────────────────
// export default function App() {
//   const [lang, setLang] = useState('hi');
//   const [image, setImage] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [result, setResult] = useState(null);
//   const t = LANG[lang];

//   const pickImage = useCallback(async (fromCamera = false) => {
//     const { status } = fromCamera
//       ? await ImagePicker.requestCameraPermissionsAsync()
//       : await ImagePicker.requestMediaLibraryPermissionsAsync();

//     if (status !== 'granted') {
//       Alert.alert('Permission required', 'Camera/Gallery permission is needed.');
//       return;
//     }

//     const pickerResult = fromCamera
//       ? await ImagePicker.launchCameraAsync({ quality: 0.8, allowsEditing: true, aspect: [4, 3] })
//       : await ImagePicker.launchImageLibraryAsync({ quality: 0.8, allowsEditing: true, aspect: [4, 3] });

//     if (!pickerResult.canceled) {
//       setImage(pickerResult.assets[0].uri);
//       setResult(null);
//     }
//   }, []);

//   const analyze = useCallback(async () => {
//     if (!image) return;
//     setLoading(true);
//     setResult(null);

//     try {
//       const formData = new FormData();
//       formData.append('image', {
//         uri: image,
//         name: 'photo.jpg',
//         type: 'image/jpeg',
//       });

//       const response = await fetch(API_URL, {
//         method: 'POST',
//         body: formData,
//       });

//       if (!response.ok) {
//         let message = 'Server error';

//         try {
//           const errorData = await response.json();
//           message = errorData.error || message;
//         } catch {
//           // Keep the default message if the server did not return JSON.
//         }

//         throw new Error(message);
//       }

//       const data = await response.json();
//       setResult(data);
//     } catch (err) {
//       Alert.alert('Error', `${t.error}\n\n${err.message}`);
//       console.error(err);
//     } finally {
//       setLoading(false);
//     }
//   }, [image, t]);

//   return (
//     <SafeAreaView style={styles.safe}>
//       <StatusBar backgroundColor="#1B5E20" barStyle="light-content" />
//       <Header lang={lang} onToggle={() => setLang(l => l === 'en' ? 'hi' : 'en')} />

//       <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
//         <ImageSection
//           image={image}
//           lang={lang}
//           onUpload={() => pickImage(false)}
//           onCamera={() => pickImage(true)}
//         />

//         {/* Analyze Button */}
//         {image && !loading && !result && (
//           <TouchableOpacity style={styles.analyzeBtn} onPress={analyze}>
//             <Text style={styles.analyzeBtnText}>🔍 {t.analyzeBtn}</Text>
//           </TouchableOpacity>
//         )}

//         {/* Loading */}
//         {loading && (
//           <View style={styles.loadingBox}>
//             <ActivityIndicator size="large" color="#2E7D32" />
//             <Text style={styles.loadingText}>{t.analyzing}</Text>
//           </View>
//         )}

//         {/* Result */}
//         {result && (
//           <>
//             <Text style={styles.resultTitle}>📋 {t.result}</Text>
//             <ResultCard result={result} lang={lang} />
//             <TouchableOpacity
//               style={[styles.btn, styles.tryAgainBtn]}
//               onPress={() => { setImage(null); setResult(null); }}
//             >
//               <Text style={styles.tryAgainText}>🔄 {t.tryAgain}</Text>
//             </TouchableOpacity>
//           </>
//         )}

//         <View style={{ height: 40 }} />
//       </ScrollView>
//     </SafeAreaView>
//   );
// }

// // ─── STYLES ───────────────────────────────────────────────────────────────────
// const styles = StyleSheet.create({
//   safe: { flex: 1, backgroundColor: '#F1F8E9' },
//   scroll: { flex: 1 },
//   scrollContent: { padding: 16 },

//   // Header
//   header: {
//     backgroundColor: '#2E7D32',
//     paddingHorizontal: 20,
//     paddingVertical: 16,
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     elevation: 4,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.2,
//   },
//   headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: 0.5 },
//   headerTagline: { fontSize: 12, color: '#A5D6A7', marginTop: 2 },
//   langBtn: {
//     backgroundColor: 'rgba(255,255,255,0.2)',
//     paddingHorizontal: 14,
//     paddingVertical: 7,
//     borderRadius: 20,
//     borderWidth: 1,
//     borderColor: 'rgba(255,255,255,0.4)',
//   },
//   langBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },

//   // Image section
//   imageSection: {
//     backgroundColor: '#fff',
//     borderRadius: 16,
//     padding: 16,
//     marginBottom: 16,
//     elevation: 2,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.1,
//   },
//   selectedImage: { width: '100%', height: 220, borderRadius: 12, marginBottom: 12 },
//   imagePlaceholder: {
//     width: '100%', height: 200, borderRadius: 12,
//     backgroundColor: '#F9FBE7', borderWidth: 2, borderColor: '#C5E1A5', borderStyle: 'dashed',
//     justifyContent: 'center', alignItems: 'center', marginBottom: 12,
//   },
//   placeholderIcon: { fontSize: 56, marginBottom: 8 },
//   placeholderText: { color: '#558B2F', fontSize: 13, textAlign: 'center', paddingHorizontal: 20 },
//   imageButtons: { flexDirection: 'row', gap: 10 },

//   // Buttons
//   btn: { flex: 1, borderRadius: 10, paddingVertical: 12, alignItems: 'center' },
//   btnOutline: { borderWidth: 1.5, borderColor: '#2E7D32', backgroundColor: '#fff' },
//   btnOutlineText: { color: '#2E7D32', fontWeight: '700', fontSize: 13 },
//   analyzeBtn: {
//     backgroundColor: '#2E7D32', borderRadius: 14, paddingVertical: 16,
//     alignItems: 'center', marginBottom: 16, elevation: 3,
//     shadowColor: '#2E7D32', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3,
//   },
//   analyzeBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
//   tryAgainBtn: { backgroundColor: '#ECEFF1', borderRadius: 12, marginTop: 8 },
//   tryAgainText: { color: '#546E7A', fontWeight: '700', fontSize: 14 },

//   // Loading
//   loadingBox: { alignItems: 'center', padding: 30 },
//   loadingText: { marginTop: 12, color: '#2E7D32', fontSize: 15 },

//   // Result
//   resultTitle: {
//     fontSize: 17, fontWeight: '800', color: '#1B5E20',
//     marginBottom: 12, marginLeft: 4,
//   },
//   resultCard: {
//     backgroundColor: '#fff', borderRadius: 16, padding: 16,
//     elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1,
//   },
//   resultHeader: {
//     flexDirection: 'row', alignItems: 'center',
//     borderLeftWidth: 4, paddingLeft: 12, marginBottom: 12,
//   },
//   resultIcon: { fontSize: 36, marginRight: 12 },
//   resultName: { fontSize: 18, fontWeight: '800', color: '#1A1A1A', marginBottom: 4 },
//   confRow: { flexDirection: 'row', alignItems: 'center' },
//   confLabel: { fontSize: 13, color: '#666' },
//   confValue: { fontSize: 15, fontWeight: '800' },
//   severityBadge: {
//     borderWidth: 1, borderRadius: 8,
//     paddingHorizontal: 10, paddingVertical: 4,
//   },
//   severityText: { fontWeight: '700', fontSize: 12 },
//   description: { color: '#444', fontSize: 13, lineHeight: 20, marginBottom: 16 },

//   // Warning
//   warnBox: {
//     backgroundColor: '#FFF3E0', borderRadius: 8, padding: 10,
//     borderLeftWidth: 3, borderLeftColor: '#FF9800', marginBottom: 12,
//   },
//   warnText: { color: '#E65100', fontSize: 12, fontWeight: '600' },

//   // Probability bars
//   sectionTitle: { fontSize: 15, fontWeight: '800', color: '#1B5E20', marginBottom: 10, marginTop: 4 },
//   probRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
//   probLabel: { width: 110, fontSize: 12, color: '#444' },
//   probBarBg: { flex: 1, height: 8, backgroundColor: '#E8F5E9', borderRadius: 4, overflow: 'hidden', marginHorizontal: 8 },
//   probBarFill: { height: '100%', borderRadius: 4 },
//   probPercent: { width: 44, fontSize: 12, fontWeight: '700', color: '#333', textAlign: 'right' },

//   // Treatment
//   treatmentStep: {
//     flexDirection: 'row', alignItems: 'flex-start',
//     marginBottom: 10, paddingRight: 4,
//   },
//   stepNum: {
//     width: 24, height: 24, borderRadius: 12,
//     justifyContent: 'center', alignItems: 'center',
//     marginRight: 10, marginTop: 2, flexShrink: 0,
//   },
//   stepNumText: { color: '#fff', fontWeight: '800', fontSize: 12 },
//   stepText: { flex: 1, fontSize: 13, color: '#333', lineHeight: 20 },

//   // Vet button
//   vetBtn: {
//     borderRadius: 12, paddingVertical: 14,
//     alignItems: 'center', marginTop: 16,
//   },
//   vetBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
// });
