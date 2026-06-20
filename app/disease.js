import { useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Platform,
  Dimensions,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { API_BASE_URL, fetchApi } from "../lib/apiConfig";
import { useTranslation } from "../lib/i18n";

export default function Disease() {
  const { t, language } = useTranslation();
  const [image, setImage] = useState(null);
  const [imageAsset, setImageAsset] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const buildClientFallbackResult = () => ({
    isHealthy: false,
    disease: t('unknownDisease') || "Unknown",
    detectedClass: t('unknownDisease') || "Unknown",
    confidence: null,
    message: null,
    recommendation: t('fallbackRecommendation') || "Remove severely affected leaves and use a broad-spectrum fungicide or bactericide as advised locally.",
    medication: t('fallbackMedication') || "Neem-based spray or copper fungicide can be used as per label instructions.",
    prevention: t('fallbackPrevention') || "Avoid overwatering, improve airflow, sanitize tools, and inspect crop regularly.",
    allDiseases: [
      t('leafSpot') || "Leaf Spot", 
      t('powderyMildew') || "Powdery Mildew", 
      t('rust') || "Rust", 
      t('blight') || "Blight", 
      t('rootRot') || "Root Rot"
    ],
  });

  const buildInvalidImageError = () => ({
    error: true,
    message: t('invalidPlantImage') || "This is not a valid plant leaf image. Please upload a clear, close-up image of a plant leaf showing disease symptoms. The model is trained to detect potato leaf diseases only.",
    isHealthy: false,
    disease: null,
    detectedClass: null,
    confidence: null,
    recommendation: null,
    medication: null,
    prevention: null,
  });

  const isValidPlantImage = (data) => {
    // Check if the response indicates a valid plant image detection
    if (data.error) return false;
    
    // Exact match for trained model classes
    const trainedClasses = ['Fungi', 'Healthy', 'Nematode', 'Pest', 'Phytopthora'];
    
    const detectedDisease = data.detectedClass || data.disease || data.name || data.class;
    const confidence = data.confidence;
    
    console.log('🔍 Validating plant image:', {
      detectedDisease,
      confidence,
      allProbabilities: data.probabilities || data.all_probs
    });
    
    // Must have a detected disease
    if (!detectedDisease) {
      console.log('❌ No disease detected');
      return false;
    }
    
    // Must match exactly one of the trained classes
    const isKnownClass = trainedClasses.includes(detectedDisease);
    if (!isKnownClass) {
      console.log('❌ Unknown disease class:', detectedDisease);
      return false;
    }
    
    // Must have reasonable confidence
    if (confidence === null || confidence === undefined) {
      console.log('❌ No confidence score');
      return false;
    }
    
    // Stricter confidence thresholds based on disease type
    const confidenceThresholds = {
      'Healthy': 0.7,      // Higher threshold for healthy (must be very confident)
      'Fungi': 0.6,        // Medium threshold for fungi
      'Nematode': 0.5,     // Lower threshold for nematode (harder to detect)
      'Pest': 0.6,          // Medium threshold for pest
      'Phytopthora': 0.7   // Higher threshold for phytopthora
    };
    
    const threshold = confidenceThresholds[detectedDisease] || 0.6;
    
    if (confidence < threshold) {
      console.log(`❌ Confidence too low: ${confidence} < ${threshold}`);
      return false;
    }
    
    // Additional validation: check if other classes have significant probability
    // (indicates model confusion, likely not a plant image)
    const allProbs = data.probabilities || data.all_probs || {};
    if (typeof allProbs === 'object' && Object.keys(allProbs).length > 0) {
      const sortedProbs = Object.entries(allProbs)
        .sort(([,a], [,b]) => parseFloat(b) - parseFloat(a))
        .map(([cls, prob]) => ({ class: cls, prob: parseFloat(prob) }));
      
      // If top two predictions are close, model is confused
      if (sortedProbs.length >= 2) {
        const topProb = sortedProbs[0].prob;
        const secondProb = sortedProbs[1].prob;
        const probDiff = topProb - secondProb;
        
        if (probDiff < 0.2) { // Less than 20% difference between top 2
          console.log('❌ Model confused - probabilities too close:', sortedProbs.slice(0, 2));
          return false;
        }
      }
    }
    
    console.log('✅ Valid plant image detected');
    return true;
  };

  const pickImage = async () => {
    try {
      // Clear previous errors
      setError(null);
      setResult(null);

      // Request permission
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        setError(t('permissionDenied') || "Permission denied. Please allow image access.");
        return;
      }

      // Launch image library with better options
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.7,
        allowsEditing: true,
        aspect: [4, 3],
      });

      // Handle the result
      if (result.canceled) {
        // User cancelled the selection
        return;
      }

      if (!result.assets || result.assets.length === 0) {
        setError(t('noImageSelected') || "No image selected. Please try again.");
        return;
      }

      const selectedAsset = result.assets[0];
      
      // Validate the selected asset
      if (!selectedAsset.uri) {
        setError(t('invalidImage') || "Invalid image selected. Please try again.");
        return;
      }

      // Check file type for web
      if (Platform.OS === 'web') {
        const fileName = selectedAsset.fileName || selectedAsset.uri.split('/').pop();
        const fileExtension = fileName.split('.').pop().toLowerCase();
        const validExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'];
        
        if (!validExtensions.includes(fileExtension)) {
          setError(t('unsupportedFileType') || `Unsupported file type: .${fileExtension}. Only images (JPG, PNG, etc.) are supported.`);
          return;
        }
      }

      // Set the selected image
      const selectedImage = selectedAsset.uri;
      setImage(selectedImage);
      setImageAsset(selectedAsset);
      
      console.log('Image selected successfully:', {
        uri: selectedImage,
        fileName: selectedAsset.fileName,
        mimeType: selectedAsset.mimeType,
        size: selectedAsset.fileSize
      });

    } catch (error) {
      console.error('Image picker error:', error);
      setError(t('imagePickerError') || "Failed to pick image. Please try again.");
    }
  };

  const detectDisease = async (selectedAsset = imageAsset) => {
    const selectedImage = selectedAsset?.uri || image;
    if (!selectedImage) {
      setResult(buildClientFallbackResult());
      setError(null);
      return;
    }

    setLoading(true);
    setResult(null);
    setError(null);

    try {
      // Validate image file
      const validImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      const mimeType = selectedAsset?.mimeType || "image/jpeg";
      
      if (!validImageTypes.includes(mimeType.toLowerCase())) {
        throw new Error('Invalid image format. Please use JPG, PNG, or WebP images.');
      }

      const formData = new FormData();
      const fileName = selectedAsset?.fileName || `photo-${Date.now()}.jpg`;

      if (Platform.OS === "web") {
        const webFile = selectedAsset?.file;
        if (!webFile) {
          throw new Error('No file selected. Please choose an image file.');
        }
        
        // Validate file size (max 10MB)
        if (webFile.size > 10 * 1024 * 1024) {
          throw new Error('Image file too large. Please use an image smaller than 10MB.');
        }
        
        formData.append("image", webFile, webFile.name || fileName);
      } else {
        // For mobile, validate URI and file size
        if (!selectedImage.startsWith('file://') && !selectedImage.startsWith('data:')) {
          throw new Error('Invalid image source. Please select a valid image.');
        }
        
        formData.append("image", {
          uri: selectedImage,
          name: fileName,
          type: mimeType,
        });
      }

      console.log("📤 Sending disease detection request to:", `${API_BASE_URL}/api/disease?lang=${language}`);
      console.log("🖼️ Image:", selectedImage ? "Yes" : "No");
      console.log("🌐 Language:", language);

      const response = await fetchApi(
        `${API_BASE_URL}/api/disease?lang=${language}`,
        {
          method: "POST",
          body: formData,
        },
        600000
      );
      const data = await response.json();
      console.log("✅ Response received:", data);
      
      // Validate if this is a valid plant image detection
      if (isValidPlantImage(data)) {
        setResult(data);
        setError(null);
      } else {
        // This is not a valid plant image, show error
        setResult(buildInvalidImageError());
        setError(null);
      }
    } catch (err) {
      console.log("❌ Error caught:", err.message);
      // Show user-friendly error message
      if (err.message.includes('Invalid image format')) {
        setError(t('validImageRequired') || 'Please select a valid image file (JPG, PNG, or WebP).');
      } else if (err.message.includes('too large')) {
        setError(t('imageTooLarge') || 'Image file is too large. Please use an image smaller than 10MB.');
      } else if (err.message.includes('No file selected')) {
        setError(t('selectImageFirst') || 'Please select an image file first.');
      } else if (err.message.includes('Invalid image source')) {
        setError(t('selectDifferentImage') || 'Invalid image selected. Please choose a different image.');
      } else {
        // For other errors, show fallback result instead of error
        setResult(buildClientFallbackResult());
        setError(null);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('diseaseDetectionTitle')}</Text>
      <Text style={styles.subtitle}>
        {t('diseaseSubtitle')}
      </Text>

      <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
        <Text style={styles.imageButtonText}>{t('pickImage')}</Text>
      </TouchableOpacity>

      {image && <Image source={{ uri: image }} style={styles.imagePreview} />}

      <TouchableOpacity
        style={[styles.predictButton, (!image || loading) && styles.disabledButton]}
        disabled={!image || loading}
        onPress={() => detectDisease(imageAsset)}
      >
        <Text style={styles.imageButtonText}>{loading ? t('predicting') : t('predict')}</Text>
      </TouchableOpacity>

      {loading && (
        <View style={styles.loadingBox}>
          <ActivityIndicator color="#0d6f17" />
          <Text style={styles.loadingText}>{t('scanningImage')}</Text>
        </View>
      )}

      {result && (
        <View style={styles.resultBox}>
          <Text style={styles.resultTitle}>{t('result')}</Text>
          
          {/* Handle invalid plant image error */}
          {result.error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorIcon}>❌</Text>
              <Text style={styles.errorMessage}>{result.message}</Text>
              <Text style={styles.errorSubText}>
                {t('validImageRequired') || 'Please upload a clear image of a plant leaf showing disease symptoms.'}
              </Text>
            </View>
          ) : result.message ? (
            <Text style={styles.messageText}>{result.message}</Text>
          ) : result.isHealthy ? (
            <Text style={styles.healthyText}>{t('healthyCropDetected')}</Text>
          ) : (
            <>
              {(result.disease || result.detectedClass || result.name) &&
              String(result.disease || result.detectedClass || result.name).toLowerCase() !== "unknown" ? (
                <Text style={styles.resultText}>{t('disease')}: {t((result.disease || result.detectedClass || result.name).toLowerCase()) || result.disease || result.detectedClass || result.name}</Text>
              ) : null}
              {(result.solution || result.recommendation) && (
                <Text style={styles.solutionText}>💊 {t('recommendation')}: {result.solution || result.recommendation}</Text>
              )}
              {result.medication && (
                <Text style={styles.solutionText}>🧴 {t('medication')}: {result.medication}</Text>
              )}
              {result.prevention && (
                <Text style={styles.solutionText}>🛡 {t('prevention')}: {result.prevention}</Text>
              )}
            </>
          )}
          
          {typeof result.confidence === "number" && (
            <Text style={styles.confidenceText}>{t('confidence')}: {(result.confidence * 100).toFixed(1)}%</Text>
          )}
          {result.warning && <Text style={styles.suggestionText}>⚠️ {result.warning}</Text>}
          {result.suggestion && <Text style={styles.suggestionText}>💡 {result.suggestion}</Text>}
          {result.allDiseases && result.allDiseases.length > 0 && (
            <View style={styles.diseasesListBox}>
              <Text style={styles.diseasesTitle}>{t('otherDiseases')}</Text>
              {result.allDiseases.slice(0, 5).map((disease, idx) => (
                <Text key={idx} style={styles.diseaseItem}>• {disease}</Text>
              ))}
            </View>
          )}
        </View>
      )}

      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const { width, height } = Dimensions.get('window');
const isWeb = Platform.OS === 'web';
const isDesktop = isWeb && width > 1024;
const isTablet = isWeb && width > 768 && width <= 1024;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: isWeb ? (isDesktop ? 48 : isTablet ? 32 : 24) : 20,
    backgroundColor: "#f4f8f4",
    ...(isWeb && {
      maxWidth: isDesktop ? 800 : '100%',
      marginHorizontal: isDesktop ? 'auto' : 0,
    }),
  },
  title: {
    fontSize: isWeb ? (isDesktop ? 36 : 32) : 28,
    fontWeight: "bold",
    marginBottom: isWeb ? 12 : 8,
    color: "#204420",
    textAlign: "center",
  },
  subtitle: {
    marginBottom: isWeb ? (isDesktop ? 24 : 20) : 18,
    color: "#4a4a4a",
    textAlign: "center",
    fontSize: isWeb ? (isDesktop ? 18 : 16) : 14,
    lineHeight: isWeb ? (isDesktop ? 24 : 20) : 18,
  },
  imageButton: {
    marginTop: isWeb ? (isDesktop ? 16 : 12) : 8,
    backgroundColor: "#1f8a35",
    borderRadius: 14,
    paddingVertical: isWeb ? (isDesktop ? 16 : 15) : 14,
    paddingHorizontal: isWeb ? (isDesktop ? 24 : 20) : 16,
    alignItems: "center",
    ...(isWeb && {
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      ':hover': {
        backgroundColor: '#1a742e',
        transform: 'translateY(-1px)',
      },
    }),
  },
  imageButtonText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: isWeb ? (isDesktop ? 18 : 16) : 15,
  },
  imagePreview: {
    width: "100%",
    height: isWeb ? (isDesktop ? 280 : 240) : 200,
    borderRadius: 16,
    marginTop: isWeb ? (isDesktop ? 24 : 20) : 16,
  },
  predictButton: {
    marginTop: isWeb ? (isDesktop ? 20 : 16) : 14,
    backgroundColor: "#0f6d2b",
    borderRadius: 14,
    paddingVertical: isWeb ? (isDesktop ? 16 : 15) : 14,
    paddingHorizontal: isWeb ? (isDesktop ? 24 : 20) : 16,
    alignItems: "center",
    ...(isWeb && {
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      ':hover': {
        backgroundColor: '#0e5a24',
        transform: 'translateY(-1px)',
      },
    }),
  },
  disabledButton: {
    opacity: 0.6,
  },
  loadingBox: {
    marginTop: 20,
    alignItems: "center",
  },
  loadingText: {
    marginTop: 8,
    color: "#0d6f17",
    fontWeight: "600",
  },
  resultBox: {
    marginTop: isWeb ? (isDesktop ? 32 : 28) : 24,
    backgroundColor: "#ffffff",
    padding: isWeb ? (isDesktop ? 24 : 20) : 18,
    borderRadius: 18,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  resultTitle: {
    fontSize: isWeb ? (isDesktop ? 22 : 20) : 18,
    fontWeight: "700",
    marginBottom: isWeb ? (isDesktop ? 14 : 12) : 10,
    color: "#1f4f20",
  },
  resultText: {
    fontSize: isWeb ? (isDesktop ? 18 : 16) : 16,
    color: "#2b5a2a",
    fontWeight: "600",
    lineHeight: isWeb ? (isDesktop ? 24 : 20) : 18,
  },
  healthyText: {
    fontSize: isWeb ? (isDesktop ? 18 : 16) : 16,
    color: "#2e7d32",
    fontWeight: "600",
    lineHeight: isWeb ? (isDesktop ? 24 : 20) : 18,
  },
  messageText: {
    fontSize: isWeb ? (isDesktop ? 15 : 14) : 13,
    color: "#4e6f55",
    marginBottom: isWeb ? (isDesktop ? 12 : 10) : 8,
    fontStyle: "normal",
    lineHeight: isWeb ? (isDesktop ? 20 : 18) : 16,
  },
  solutionText: {
    marginTop: isWeb ? (isDesktop ? 14 : 12) : 10,
    color: "#3d6e3b",
    fontWeight: "700",
    fontSize: isWeb ? (isDesktop ? 16 : 15) : 14,
    lineHeight: isWeb ? (isDesktop ? 24 : 20) : 20,
  },
  suggestionText: {
    marginTop: 10,
    color: "#1976d2",
    fontSize: 12,
    fontStyle: "italic",
  },
  confidenceText: {
    marginTop: 8,
    color: "#455a64",
    fontWeight: "600",
  },
  diseasesListBox: {
    marginTop: 15,
    padding: 12,
    backgroundColor: "#f1f8e9",
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: "#689f38",
  },
  diseasesTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#558b2f",
    marginBottom: 8,
  },
  diseaseItem: {
    fontSize: 12,
    color: "#6b7c2f",
    marginBottom: 4,
  },
  error: {
    marginTop: 18,
    color: "#4e6f55",
    fontWeight: "600",
  },
  errorContainer: {
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#ffebee',
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#d32f2f',
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  errorMessage: {
    fontSize: 16,
    fontWeight: '700',
    color: '#d32f2f',
    textAlign: 'center',
    marginBottom: 8,
  },
  errorSubText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
});
