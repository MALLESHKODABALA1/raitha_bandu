import { useState, useEffect, createContext, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Platform from 'react-native';

// Language translations
const translations = {
  en: {
    // Navigation & Common
    home: 'Home',
    explore: 'Explore',
    logout: 'Logout',
    back: 'Back',
    next: 'Next',
    save: 'Save',
    cancel: 'Cancel',
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    
    // Auth
    login: 'Login',
    register: 'Register',
    email: 'Email',
    password: 'Password',
    name: 'Name',
    fullName: 'Full Name',
    confirmPassword: 'Confirm Password',
    alreadyHaveAccount: 'Already have an account?',
    dontHaveAccount: "Don't have an account?",
    createAccount: 'Create Account',
    registerSubtitle: 'Register to use the app',
    alreadyRegistered: 'Already registered',
    welcomeBack: 'Welcome Back',
    loginToContinue: 'Login to continue',
    newUser: 'New user',
    
    // Dashboard
    dashboard: 'Dashboard',
    welcome: 'Welcome',
    diseaseDetection: 'Disease Detection',
    weather: 'Weather',
    soilHealth: 'Soil Health',
    marketPrices: 'Market Prices',
    
    // Disease Detection
    diseaseDetectionTitle: '🦠 Disease Detection',
    diseaseSubtitle: 'Select a crop image and click Predict to detect disease.',
    pickImage: 'Pick Image',
    predict: 'Predict',
    predicting: 'Predicting...',
    scanningImage: 'Scanning image...',
    result: '🩺 Result',
    disease: 'Disease',
    recommendation: 'Recommendation',
    medication: 'Medication',
    prevention: 'Prevention',
    confidence: 'Confidence',
    otherDiseases: '📋 Other Common Diseases',
    healthyCropDetected: 'Healthy crop detected. No disease prediction required.',
    
    // Disease Prediction Outputs
    unknownDisease: 'Unknown',
    fallbackRecommendation: 'Remove severely affected leaves and use a broad-spectrum fungicide or bactericide as advised locally.',
    fallbackMedication: 'Neem-based spray or copper fungicide can be used as per label instructions.',
    fallbackPrevention: 'Avoid overwatering, improve airflow, sanitize tools, and inspect crop regularly.',
    leafSpot: 'Leaf Spot',
    powderyMildew: 'Powdery Mildew',
    rust: 'Rust',
    blight: 'Blight',
    rootRot: 'Root Rot',
    
    // Weather
    weatherTitle: '🌦 Weather',
    currentConditions: 'Current Conditions',
    temp: 'Temp',
    wind: 'Wind',
    condition: 'Condition',
    alerts: 'Alerts',
    suggestions: 'Suggestions',
    weeklyForecast: 'Weekly Forecast',
    refresh: 'Refresh',
    
    // Soil Health
    soilTitle: '🧪 Soil Health',
    soilSubtitle: 'Choose your soil type to get crop and fertilizer guidance.',
    soilType: 'Soil type',
    selectSoilType: 'Select soil type...',
    getGuidance: 'Get Guidance',
    suitableCrops: '🌾 Suitable crops for',
    fertilizerRecommendations: '🧴 Fertilizer recommendations',
    soilImprovementTips: '💡 Soil improvement tips',
    pleaseSelectSoil: 'Please select a soil type to get guidance.',
    
    // Soil Types
    black: 'Black',
    red: 'Red',
    sandy: 'Sandy',
    loamy: 'Loamy',
    clay: 'Clay',
    alluvial: 'Alluvial',
    laterite: 'Laterite',
    saline: 'Saline',
    peaty: 'Peaty',
    chalky: 'Chalky',
    
    // Additional Dashboard Features
    profile: 'Profile',
    profileSubtitle: 'Your land, soil and crop details',
    weatherSubtitle: 'Rain, wind and temperature outlook',
    pricesSubtitle: 'Live mandi market rates',
    cropRecommendation: 'Crop Recommendation',
    recommendationSubtitle: 'Best crop by soil and weather',
    soilSubtitle: 'Crops, fertilizer and improvement tips',
    reminders: 'Reminders',
    remindersSubtitle: 'Irrigation, fertilizer, harvesting',
    voiceHelp: 'Voice Help',
    voiceSubtitle: 'Ask and hear recommendations',
    schemes: 'Schemes',
    schemesSubtitle: 'Government support programs',
    headerSubtitle: 'Grow smarter with daily farm intelligence',
    selectLanguage: 'Select Language',
    selectSoilTypeAndTap: 'Select your soil type and tap "Get Guidance".',
    
    // Profile Screen
    farmerProfile: 'Farmer Profile',
    profileSubtitle: 'Register once to get personalized guidance.',
    loadingProfile: 'Loading profile...',
    yourName: 'Your name',
    location: 'Location (Village / Mandal / District)',
    locationExample: 'Example: Nizamabad',
    landSize: 'Land size (acres)',
    landSizeExample: 'Example: 2.5',
    mainCrop: 'Main crop',
    cropExample: 'Example: Rice / Cotton / Tomato',
    examples: 'Examples',
    saveProfile: 'Save Profile',
    profileSummary: 'Your profile summary',
    notProvided: 'Not provided',
    notSelected: 'Not selected',
    land: 'Land',
    soil: 'Soil',
    crop: 'Crop',
    
    // Weather Screen
    showingGuidance: 'Showing helpful guidance. Try refresh when online.',
    currentConditions: 'Current Conditions',
    temp: 'Temp',
    wind: 'Wind',
    condition: 'Condition',
    alerts: 'Alerts',
    suggestions: 'Suggestions',
    weeklyForecast: 'Weekly Forecast',
    forecastUnavailable: 'Forecast unavailable',
    forecastDetails: 'Forecast details will appear when internet is available.',
    day: 'Day',
    
    // Recommendation Screen
    usingProfile: 'Using profile',
    enterTempHumidity: 'Enter temperature and humidity to get suitable crop suggestions.',
    pleaseEnterTempHumidity: 'Please enter both temperature and humidity.',
    enterValidNumbers: 'Please enter valid numeric values.',
    invalidTemperature: 'Please enter a valid temperature range (-50°C to 60°C).',
    invalidHumidity: 'Please enter a valid humidity range (0% to 100%).',
    usingLocalRecommendations: 'Using local crop recommendations.',
    backendUnreachable: 'Backend unreachable. Showing smart local recommendations.',
    enterValidTempHumidity: 'Please enter valid temperature and humidity values.',
    temperature: 'Temperature (°C)',
    humidity: 'Humidity (%)',
    getRecommendation: 'Get Recommendation',
    recommendedCrops: 'Recommended Crops',
    
    // Schemes Screen
    governmentSchemes: 'Government Schemes',
    liveSchemesLoaded: 'Live schemes loaded',
    learnMore: 'Learn More',
    
    // Notifications Screen
    irrigation: 'Irrigation',
    reminders: 'Reminders',
    notifications: 'Notifications',
    addReminder: 'Add Reminder',
    title: 'Title',
    dueDate: 'Due Date',
    notes: 'Notes',
    save: 'Save',
    
    // Price Screen
    cropPrices: 'Crop Prices',
    bestTimeToSell: 'Best time to sell',
    viewDetails: 'View Details',
    currentMarketPrice: 'Current Market Price',
    priceDownfall: 'Price Downfall Risk',
    optimalSellingTime: 'Optimal Selling Time',
    priceHistory: 'Price History (Last 12 Months)',
    priceGoodSellNow: 'Price looks good compared to today\'s average — selling now may be beneficial.',
    priceBelowAverage: 'Price is below today\'s average — if storage is safe, waiting may give a better rate.',
    selectCropForSuggestion: 'Tip: select a crop to see a sell suggestion.',
    noDataAvailable: 'No specific data available',
    noHistoryData: 'No historical data available',
    
    // Schemes Screen
    allSchemes: 'All Schemes',
    financialSupport: 'Financial Support',
    insurance: 'Insurance',
    equipmentSupport: 'Equipment Support',
    organicFarming: 'Organic Farming',
    irrigationSupport: 'Irrigation Support',
    marketSupport: 'Market Support',
    technologySupport: 'Technology Support',
    infrastructure: 'Infrastructure',
    educationTraining: 'Education & Training',
    renewableEnergy: 'Renewable Energy',
    exportSupport: 'Export Support',
    category: 'Category',
    eligibility: 'Eligibility',
    benefits: 'Benefits',
    visitWebsite: 'Visit Website',
    searchSchemes: 'Search schemes...',
    
    // Voice Screen
    voiceStatus: 'Voice Status',
    
    // Voice Screen
    voiceAssistant: 'Voice Assistant',
    voiceSubtitle: 'Speak or type your question and hear recommendations.',
    voiceAnswer: 'Answer',
    voiceNotAvailable: 'Voice output is not available on this device.',
    voiceError: 'Voice output failed. Text answer is shown below.',
    generalError: 'Sorry, I encountered an error. Please try again.',
    weatherAnswer: 'Today is partly cloudy with moderate temperature. Good day for most farming activities.',
    seedAnswer: 'Choose quality seeds from certified sources. Consider soil type and climate for better germination.',
    try: 'Try',
    askSpeak: 'Ask & Speak',
    answer: 'Answer',
    voiceExample1: 'Should I irrigate today?',
    voiceExample2: 'What fertilizer is good for black soil?',
    voiceExample3: 'Is it good time to sell tomato?',
    voiceExample4: 'What to do if leaf has brown spots?',
    askQuestion: 'Ask a question to get recommendations.',
    
    // Image Picker Errors
    permissionDenied: 'Permission denied. Please allow image access.',
    noImageSelected: 'No image selected. Please try again.',
    invalidImage: 'Invalid image selected. Please try again.',
    unsupportedFileType: 'Unsupported file type. Only images (JPG, PNG, etc.) are supported.',
    imagePickerError: 'Failed to pick image. Please try again.',
    invalidPlantImage: 'This is not a valid plant leaf image. Please upload a clear image of a plant leaf showing disease symptoms.',
    
    irrigationAnswer: 'If rain is expected, reduce irrigation. Otherwise irrigate early morning and avoid waterlogging.',
    fertilizerAnswer: 'Use compost/FYM first, then apply balanced NPK based on crop stage. Avoid overuse of nitrogen.',
    priceAnswer: 'Check today\'s market price and compare with average. If price is high, selling now may be beneficial.',
    diseaseAnswer: 'Remove infected leaves, avoid overhead watering, and apply neem/copper-based spray as per label and local guidance.',
    voiceHelpText: 'I can help with weather, soil, crop and disease questions. Try one of the example questions.',
    
    // Disease Detection Error Messages
    invalidPlantImage: 'This is not a valid plant leaf image. Please upload a clear image of a plant leaf showing disease symptoms.',
    validImageRequired: 'Please upload a clear image of a plant leaf showing disease symptoms.',
    imageTooLarge: 'Image file is too large. Please use an image smaller than 10MB.',
    selectImageFirst: 'Please select an image file first.',
    selectDifferentImage: 'Invalid image selected. Please choose a different image.',
    
    // Register Screen Error Messages
    fillAllFields: 'Please fill all fields.',
    validEmailRequired: 'Please enter a valid email address.',
    registrationSuccess: 'Registration successful. Please login.',
    registrationError: 'Unable to register.',
    
    // Disease Detection - Model Classes
    fungi: 'Fungal Infection',
    healthy: 'Healthy Plant',
    nematode: 'Nematode Damage',
    pest: 'Pest Attack',
    phytopthora: 'Phytophthora Infection',
    phytophthora: 'Phytophthora Infection',
    
    // Login Screen Messages
    enterEmailPassword: 'Please enter email and password.',
    loginFailed: 'Login failed.',
    loginError: 'Unable to login.',
  },
  
  kn: {
    // Navigation & Common
    home: 'ಮುಖಪುಟ',
    explore: 'ಅನ್ವೇಷಿಸಿ',
    logout: 'ನಿರ್ಗಮಿಸಿ',
    back: 'ಹಿಂದೆ',
    next: 'ಮುಂದೆ',
    save: 'ಉಳಿಸಿ',
    cancel: 'ರದ್ದುಮಾಡಿ',
    loading: 'ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
    error: 'ದೋಷ',
    success: 'ಯಶಸ್ಸು',
    
    // Auth
    login: 'ಲಾಗಿನ್',
    register: 'ನೋಂದಣಿ',
    email: 'ಇಮೇಲ್',
    password: 'ಪಾಸ್‌ವರ್ಡ್',
    name: 'ಹೆಸರು',
    fullName: 'ಪೂರ್ಣ ಹೆಸರು',
    confirmPassword: 'ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ',
    alreadyHaveAccount: 'ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ?',
    dontHaveAccount: 'ಖಾತೆ ಇಲ್ಲವೇ?',
    createAccount: 'ಖಾತೆ ರಚಿಸಿ',
    registerSubtitle: 'ಅಪ್ಲಿಕೇಶನ್ ಬಳಸಲು ನೋಂದಾಯಿಸಿ',
    alreadyRegistered: 'ಈಗಾಗಲೇ ನೋಂದಾಯಿಸಿದ್ದೀರಾ',
    welcomeBack: 'ಮತ್ತೆ ಸ್ವಾಗತ',
    loginToContinue: 'ಮುಂದುವರಿಯಲು ಲಾಗಿನ್ ಮಾಡಿ',
    newUser: 'ಹೊಸ ಬಳಕೆದಾರ',
    
    // Dashboard
    dashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    welcome: 'ಸ್ವಾಗತ',
    diseaseDetection: 'ರೋಗ ಪತ್ತೆ',
    weather: 'ಹವಾಮಾನ',
    soilHealth: 'ಮಣ್ಣಿನ ಆರೋಗ್ಯ',
    marketPrices: 'ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳು',
    
    // Schemes Screen
    governmentSchemes: 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು',
    searchSchemes: 'ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ...',
    visitWebsite: 'ವೆಬ್‌ಸೈಟ್ ಭೇಟಿ ಮಾಡಿ',
    error: 'ದೋಷ',
    noWebsiteAvailable: 'ವೆಬ್‌ಸೈಟ್ ಲಭ್ಯವಿಲ್ಲ',
    failedToOpenWebsite: 'ವೆಬ್‌ಸೈಟ್ ತೆರೆಯಲು ವಿಫಲವಾಗಿದೆ',
    category: 'ವರ್ಗ',
    eligibility: 'ಅರ್ಹತೆ',
    benefits: 'ಪ್ರಯೋಜನಗಳು',
    
    // Voice Screen
    voiceStatus: 'ಧ್ವನಿ ಸ್ಥಿತಿ',
    
    // Disease Detection
    diseaseDetectionTitle: '🦠 ರೋಗ ಪತ್ತೆ',
    diseaseSubtitle: 'ಬೆಳೆ ಚಿತ್ರವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ ಮತ್ತು ರೋಗವನ್ನು ಪತ್ತೆ ಮಾಡಲು ಊಹಿಸಿ ಕ್ಲಿಕ್ ಮಾಡಿ.',
    pickImage: 'ಚಿತ್ರ ಆಯ್ಕೆಮಾಡಿ',
    predict: 'ಊಹಿಸಿ',
    predicting: 'ಊಹಿಸುತ್ತಿದೆ...',
    scanningImage: 'ಚಿತ್ರ ಸ್ಕ್ಯಾನ್ ಮಾಡುತ್ತಿದೆ...',
    result: '🩺 ಫಲಿತಾಂಶ',
    disease: 'ರೋಗ',
    recommendation: 'ಶಿಫಾರಸು',
    medication: 'ಔಷಧಿ',
    prevention: 'ತಡೆಗಟ್ಟುವಿಕೆ',
    confidence: 'ವಿಶ್ವಾಸ',
    otherDiseases: '📋 ಇತರ ಸಾಮಾನ್ಯ ರೋಗಗಳು',
    healthyCropDetected: 'ಆರೋಗ್ಯಕರ ಬೆಳೆ ಪತ್ತೆಯಾಗಿದೆ. ರೋಗ ಊಹೆಯ ಅಗತ್ಯವಿಲ್ಲ.',
    
    // Disease Prediction Outputs
    unknownDisease: 'ಅಜ್ಞಾತ',
    fallbackRecommendation: 'ತೀವ್ರವಾಗಿ ಪರಿಣಾಮಕ್ಕೊಳಗಾದ ಎಲೆಗಳನ್ನು ತೆಗೆದುಹಾಕಿ ಮತ್ತು ಸ್ಥಳೀಯವಾಗಿ ಸಲಹೆ ನೀಡಿದಂತೆ ವಿಶಾಲ-ವ್ಯಾಪಿ ಫಂಗಸೈಡ್ ಅಥವಾ ಬ್ಯಾಕ್ಟೀರಿಯಾಸೈಡ್ ಬಳಸಿ.',
    fallbackMedication: 'ನಿಂಬೆ ಆಧಾರಿತ ಸ್ಪ್ರೇ ಅಥವಾ ತಾಮ್ರ ಫಂಗಸೈಡ್ ಅನ್ನು ಲೇಬಲ್ ಸೂಚನೆಗಳ ಪ್ರಕಾರ ಬಳಸಬಹುದು.',
    fallbackPrevention: 'ಅತಿಯಾದ ನೀರು ನೀರಾವರಿ ತಪ್ಪಿಸಿ, ಗಾಳಿ ಚಲನೆಯನ್ನು ಸುಧಾರಿಸಿ, ಉಪಕರಣಗಳನ್ನು ಸ್ವಚ್ಛಗೊಳಿಸಿ, ಮತ್ತು ನಿಯಮಿತವಾಗಿ ಬೆಳೆಯನ್ನು ಪರಿಶೀಲಿಸಿ.',
    leafSpot: 'ಎಲೆ ಚುಕ್ಕೆ',
    powderyMildew: 'ಪುಡಿಮಂದ ಬೂಷ್ಟು',
    rust: 'ತುಪ್ಪಿ',
    blight: 'ಬ್ಲೈಟ್',
    rootRot: 'ಬೇರು ಕೊಳೆತ',
    
    // Weather
    weatherTitle: '🌦 ಹವಾಮಾನ',
    currentConditions: 'ಪ್ರಸ್ತುತ ಪರಿಸ್ಥಿತಿಗಳು',
    temp: 'ತಾಪಮಾನ',
    wind: 'ಗಾಳಿ',
    condition: 'ಸ್ಥಿತಿ',
    alerts: 'ಎಚ್ಚರಿಕೆಗಳು',
    suggestions: 'ಸಲಹೆಗಳು',
    weeklyForecast: 'ವಾರದ ಮುನ್ಸೂಚನೆ',
    refresh: 'ರಿಫ್ರೆಶ್',
    
    // Soil Health
    soilTitle: '🧪 ಮಣ್ಣಿನ ಆರೋಗ್ಯ',
    soilSubtitle: 'ಬೆಳೆ ಮತ್ತು ಗೊಬ್ಬರ ಮಾರ್ಗದರ್ಶನ ಪಡೆಯಲು ನಿಮ್ಮ ಮಣ್ಣಿನ ಪ್ರಕಾರವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.',
    soilType: 'ಮಣ್ಣಿನ ಪ್ರಕಾರ',
    selectSoilType: 'ಮಣ್ಣಿನ ಪ್ರಕಾರ ಆಯ್ಕೆಮಾಡಿ...',
    getGuidance: 'ಮಾರ್ಗದರ್ಶನ ಪಡೆಯಿರಿ',
    suitableCrops: '🌾 ಕ್ಕೆ ಸೂಕ್ತವಾದ ಬೆಳೆಗಳು',
    fertilizerRecommendations: '🧴 ಗೊಬ್ಬರ ಶಿಫಾರಸುಗಳು',
    soilImprovementTips: '💡 ಮಣ್ಣು ಸುಧಾರಣೆ ಸಲಹೆಗಳು',
    pleaseSelectSoil: 'ಮಾರ್ಗದರ್ಶನ ಪಡೆಯಲು ದಯವಿಟ್ಟು ಮಣ್ಣಿನ ಪ್ರಕಾರವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.',
    
    // Soil Types
    black: 'ಕಪ್ಪು',
    red: 'ಕೆಂಪು',
    sandy: 'ಮರಳು',
    loamy: 'ಲೋಮಿ',
    clay: 'ಜೇಡಿ',
    alluvial: 'ಜಲ್ಲುಭೂಮಿ',
    laterite: 'ಲ್ಯಾಟರೈಟ್',
    saline: 'ಲವಣಯುಕ್ತ',
    peaty: 'ಪೀಟ್',
    chalky: 'ಸುಣ್ಣಾಂಬು',
    
    // Additional Dashboard Features
    profile: 'ಪ್ರೊಫೈಲ್',
    profileSubtitle: 'ನಿಮ್ಮ ಭೂಮಿ, ಮಣ್ಣು ಮತ್ತು ಬೆಳೆ ವಿವರಗಳು',
    weatherSubtitle: 'ಮಳೆ, ಗಾಳಿ ಮತ್ತು ತಾಪಮಾನ ದೃಷ್ಟಿಕೋನ',
    pricesSubtitle: 'ನೇರ ಮಂಡಿ ಮಾರುಕಟ್ಟೆ ದರಗಳು',
    cropRecommendation: 'ಬೆಳೆ ಶಿಫಾರಸು',
    recommendationSubtitle: 'ಮಣ್ಣು ಮತ್ತು ಹವಾಮಾನದ ಪ್ರಕಾರ ಅತ್ಯುತ್ತಮ ಬೆಳೆ',
    soilSubtitle: 'ಬೆಳೆಗಳು, ಗೊಬ್ಬರ ಮತ್ತು ಸುಧಾರಣೆ ಸಲಹೆಗಳು',
    reminders: 'ನೆನಪುಗಳು',
    remindersSubtitle: 'ನೀರಾವರಿ, ಗೊಬ್ಬರ, ಕೊಯ್ಲು',
    voiceHelp: 'ಧ್ವನಿ ಸಹಾಯ',
    voiceSubtitle: 'ಕೇಳಿ ಮತ್ತು ಶಿಫಾರಸುಗಳನ್ನು ಕೇಳಿ',
    schemes: 'ಯೋಜನೆಗಳು',
    schemesSubtitle: 'ಸರ್ಕಾರಿ ಬೆಂಬಲ ಕಾರ್ಯಕ್ರಮಗಳು',
    headerSubtitle: 'ದೈನಂದಿನ ಕೃಷಿ ಬುದ್ಧಿಯೊಂದಿಗೆ ಸ್ಮಾರ್ಟ್ ಆಗಿ ಬೆಳೆಯಿರಿ',
    selectLanguage: 'ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ',
    selectSoilTypeAndTap: 'ನಿಮ್ಮ ಮಣ್ಣಿನ ಪ್ರಕಾರವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ ಮತ್ತು "ಮಾರ್ಗದರ್ಶನ ಪಡೆಯಿರಿ" ಟ್ಯಾಪ್ ಮಾಡಿ.',
    
    // Profile Screen
    farmerProfile: 'ರೈತ ಪ್ರೊಫೈಲ್',
    profileSubtitle: 'ವೈಯಕ್ತಿಕಗೊಳಿಸಿದ ಮಾರ್ಗದರ್ಶನ ಪಡೆಯಲು ಒಮ್ಮೆ ನೋಂದಾಯಿಸಿ.',
    loadingProfile: 'ಪ್ರೊಫೈಲ್ ಲೋಡ್ ಆಗುತ್ತಿದೆ...',
    yourName: 'ನಿಮ್ಮ ಹೆಸರು',
    location: 'ಸ್ಥಳ (ಗ್ರಾಮ / ಮಂಡಲ / ಜಿಲ್ಲಾ)',
    locationExample: 'ಉದಾಹರಣೆ: ನಿಜಾಮಾಬಾದ್',
    landSize: 'ಭೂಮಿ ಗಾತ್ರ (ಎಕರೆಗಳು)',
    landSizeExample: 'ಉದಾಹರಣೆ: 2.5',
    mainCrop: 'ಮುಖ್ಯ ಬೆಳೆ',
    cropExample: 'ಉದಾಹರಣೆ: ಭತ್ತ / ಹತ್ತಿ / ಟೊಮ್ಯಾಟೊ',
    examples: 'ಉದಾಹರಣೆಗಳು',
    saveProfile: 'ಪ್ರೊಫೈಲ್ ಉಳಿಸಿ',
    profileSummary: 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಸಾರಾಂಶ',
    notProvided: 'ಒದಗಿಸಲಿಲ್ಲ',
    notSelected: 'ಆಯ್ಕೆಮಾಡಿಲಿಲ್ಲ',
    land: 'ಭೂಮಿ',
    soil: 'ಮಣ್ಣು',
    crop: 'ಬೆಳೆ',
    
    // Weather Screen
    showingGuidance: 'ಸಹಾಯಕವಾದ ಮಾರ್ಗದರ್ಶನ ತೋರಿಸಲಾಗುತ್ತಿದೆ. ಆನ್‌ಲೈನ್‌ನಲ್ಲಿದ್ದಾಗ ರಿಫ್ರೆಶ್ ಮಾಡಲು ಪ್ರಯತ್ನಿಸಿ.',
    currentConditions: 'ಪ್ರಸ್ತುತ ಪರಿಸ್ಥಿತಿಗಳು',
    temp: 'ತಾಪಮಾನ',
    wind: 'ಗಾಳಿ',
    condition: 'ಸ್ಥಿತಿ',
    alerts: 'ಎಚ್ಚರಿಕೆಗಳು',
    suggestions: 'ಸಲಹೆಗಳು',
    weeklyForecast: 'ವಾರದ ಮುನ್ಸೂಚನೆ',
    forecastUnavailable: 'ಮುನ್ಸೂಚನೆ ಲಭ್ಯವಿಲ್ಲ',
    forecastDetails: 'ಇಂಟರ್ನೆಟ್ ಲಭ್ಯವಿದ್ದಾಗ ಮುನ್ಸೂಚನೆ ವಿವರಗಳು ಕಾಣಿಸುತ್ತವೆ.',
    day: 'ದಿನ',
    
    // Recommendation Screen
    usingProfile: 'ಪ್ರೊಫೈಲ್ ಬಳಸಿ',
    enterTempHumidity: 'ಸೂಕ್ತ ಬೆಳೆ ಶಿಫಾರಸುಗಳನ್ನು ಪಡೆಯಲು ತಾಪಮಾನ ಮತ್ತು ಆರ್ದ್ರತೆಯನ್ನು ನಮೂದಿಸಿ.',
    pleaseEnterTempHumidity: 'ದಯವಿಟ್ಟು ತಾಪಮಾನ ಮತ್ತು ಆರ್ದ್ರತೆಯನ್ನು ನಮೂದಿಸಿ.',
    enterValidNumbers: 'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ ಸಂಖ್ಯೆಯ ಮೌಲ್ಯಗಳನ್ನು ನಮೂದಿಸಿ.',
    invalidTemperature: 'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ ತಾಪಮಾನ ವ್ಯಾಪ್ತಿಯನ್ನು (-50°C ರಿಂದ 60°C) ನಮೂದಿಸಿ.',
    invalidHumidity: 'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ ಆರ್ದ್ರತೆ ವ್ಯಾಪ್ತಿಯನ್ನು (0% ರಿಂದ 100%) ನಮೂದಿಸಿ.',
    usingLocalRecommendations: 'ಸ್ಥಳೀಯ ಬೆಳೆ ಶಿಫಾರಸುಗಳನ್ನು ಬಳಸುತ್ತಿದೆ.',
    backendUnreachable: 'ಬ್ಯಾಕೆಂಡ್ ತಲುಗಲಿಲ್ಲ. ಚುಟುವಾದ ಸ್ಥಳೀಯ ಶಿಫಾರಸುಗಳನ್ನು ತೋರಿಸಲಾಗುತ್ತಿದೆ.',
    enterValidTempHumidity: 'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ ತಾಪಮಾನ ಮತ್ತು ಆರ್ದ್ರತೆ ಮೌಲ್ಯಗಳನ್ನು ನಮೂದಿಸಿ.',
    temperature: 'ತಾಪಮಾನ (°C)',
    humidity: 'ಆರ್ದ್ರತೆ (%)',
    getRecommendation: 'ಶಿಫಾರಸು ಪಡೆಯಿರಿ',
    recommendedCrops: 'ಶಿಫಾರಸು ಮಾಡಿದ ಬೆಳೆಗಳು',
    
    // Schemes Screen
    governmentSchemes: 'ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು',
    liveSchemesLoaded: 'ಲೈವ್ ಯೋಜನೆಗಳು ಲೋಡ್ ಆಗಿವೆ',
    learnMore: 'ಇನ್ನಷ್ಟು ತಿಳಿಯಿರಿ',
    allSchemes: 'ಎಲ್ಲಾ ಯೋಜನೆಗಳು',
    financialSupport: 'ಹಣಕಾಸು ಬೆಂಬಲ',
    insurance: 'ವಿಮಾ',
    equipmentSupport: 'ಸಲಕರಣೆ ಬೆಂಬಲ',
    organicFarming: 'ಸಾವಯವ ಕೃಷಿ',
    irrigationSupport: 'ನೀರಾವರಿ ಬೆಂಬಲ',
    marketSupport: 'ಮಾರುಕಟ್ಟೆ ಬೆಂಬಲ',
    technologySupport: 'ತಂತ್ರಜ್ಞಾನ ಬೆಂಬಲ',
    infrastructure: 'ಮೂಲಸೌಕರ್ಯ',
    educationTraining: 'ಶಿಕ್ಷಣ ಮತ್ತು ತರಬೇತಿ',
    renewableEnergy: 'ನವೀಕರಿಸಬಲ್ಲ ಶಕ್ತಿ',
    exportSupport: 'ರಫ್ತು ಬೆಂಬಲ',
    category: 'ವರ್ಗ',
    eligibility: 'ಅರ್ಹತೆ',
    benefits: 'ಪ್ರಯೋಜನಗಳು',
    visitWebsite: 'ವೆಬ್‌ಸೈಟ್ ಭೇಟಿ ಮಾಡಿ',
    searchSchemes: 'ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ...',
    
    // Notifications Screen
    irrigation: 'ನೀರಾವರಿ',
    reminders: 'ನೆನಪುಗಳು',
    notifications: 'ಅಧಿಸೂಚನೆಗಳು',
    addReminder: 'ನೆನಪು ಸೇರಿಸಿ',
    title: 'ಶೀರ್ಷಿಕೆ',
    dueDate: 'ಅಂತಿಮ ದಿನಾಂಕ',
    notes: 'ಟಿಪ್ಪಣಿಗಳು',
    
    // Price Screen
    cropPrices: 'ಬೆಳೆ ಬೆಲೆಗಳು',
    bestTimeToSell: 'ಮಾರಲಾದ ಸಮಯ',
    viewDetails: 'ವಿವರಗಳ ನೋಡಿ',
    currentMarketPrice: 'ಪ್ರಸ್ತ ಮಾರುಕೆಟ ಬೆಲೆ',
    priceDownfall: 'ಬೆಲೆ ಇಳಿಳಿ ಅಪಾಯ',
    optimalSellingTime: 'ಉತ್ತಮ ಮಾರಾದ ಸಮಯ',
    priceHistory: 'ಬೆಲೆ ಚರಿತೆ (ಕೊನ್ನೆ 12 ತಿಂಗಳು)',
    priceGoodSellNow: 'ಇಂದು ದಿನ ಸರಾಸರೆಯೊಂದಿಗೆ ಹೋಲಿಕೆಯೊ - ಈಗ ಮಾರಾದುವು ಲಾಭವಾಯ.',
    priceBelowAverage: 'ಇಂದು ದಿನ ಸರಾಸರೆಯೊಂದಿಗೆ ಸರಾಸವೆಯೊ - ಶೇಖರಣ ಸುರಕ್ಕವಾದಿದ್ದರೆ, ನಿಂತರ ಉತ್ತಮ ಉತ್ತಮ ಸಾಗಬಹುದು.',
    selectCropForSuggestion: 'ಸಲಹೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿ ಮಾರಾದ ಸಲಹೆ ನೋಡಿ.',
    noDataAvailable: 'ನಿರ್ಚಿತ ದತಾತ ಲಭ್ಯವೆ.',
    noHistoryData: 'ಚಾರಿತಾಯ ದತಾತ ಲಭ್ಯವೆ.',
    
    // Voice Screen
    voiceAssistant: 'ಧ್ವನಿ ಸಹಾಯಕ',
    voiceSubtitle: 'ನಿಮ್ಮ ಪ್ರಶ್ನವನ್ನು ಟೈಪ್ ಮಾಡಿ ಮತ್ತು ಶಿಫಾರಸುಗಳನ್ನು ಕೇಳಿ.',
    try: 'ಪ್ರಯಿಸಿ',
    askSpeak: 'ಕೇಳಿ ಮತ್ತು ಮಾತನಾಡಿ',
    answer: 'ಉತ್ತರ',
    voiceExample1: 'ಇಂದು ನೀರಾವರಿ ಮಾಡಬೇಕೆ?',
    voiceExample2: 'ಕಪ್ಪು ಮಣ್ಣಿಗೆ ಯಾವ ಗೊಬ್ಬರ ಒಳ್ಳುವುದು?',
    voiceExample3: 'ಟೊಮ್ಯಾಟೊ ಮಾರಾಟು ಒಳ್ಳುವ ಸಮಯ ಒಳ್ಳುತೆ?',
    voiceExample4: 'ಎಲೆಯಲ್ಲಿ ಕಂದು ಚುಕ್ಕೆಗಳಿದ್ದರೆ ಏನ್ ಮಾಡಬೇಕೆ?',
    askQuestion: 'ಶಿಫಾರಸುಗಳನ್ನು ಪಡೆಯಲು ಪ್ರಶ್ನವನ್ನು ಕೇಳಿ.',
    irrigationAnswer: 'ಮಳೆ ನಿರೀಕ್ಷಿಸಲಾಗಿದ್ದರೆ, ನೀರಾವರಿಯನ್ನು ಕಡಿಮೆ ಮಾಡಿ. ಇಲ್ಲದಿದ್ದರೆ ಬೆಳಿಗೆ ನೀರಾವರಿ ಮಾಡಿ ಮತ್ತು ನೀರು ಸುರಿಯದಂತೆ ನೋಡಿಸಿಕೊಳ್ಳಿ.',
    fertilizerAnswer: 'ಮೊದಲು ಕಂಪೋಸ್ಟ್/ಎಫ್ವೈಎಂ ಬಳಸಿ, ನಂತರ ಬೆಳೆಯ ಹಂತದ ಆಧಾರದಲ್ಲಿ ಸಮತೋಲಿತ ಎನ್ಪಿಕೆ ಅನ್ವಯಸಿಸಿ. ನೈಟ್ರೋಜನ್ ಅಧಿಕ ಬಳಕೆಯನ್ನು ತಪ್ಪಿಸಿ.',
    priceAnswer: 'ಇಂದಿನ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಯನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಸರಾಸರಿಯೊಂದಿಗೆ ಹೋಲಿಕೆ ನೀಡಿ. ಬೆಲೆ ಹೆಚ್ಚಿದಿದ್ದರೆ, ಈಗಲೇ ಮಾರಾಟು ಮಾಡುವುದು ಲಾಭವನೀಯವಾಗಿರಬಹುದು.',
    diseaseAnswer: 'ಸೋಂಕು ಹಿಡಿದ ಎಲೆಗಳನ್ನು ತೆಗೆದುಹಾಕಿ, ಮೇಲೆ ಮೇಲೆ ನೀರು ಹಾಕುವುದನ್ನು ತಪ್ಪಿಸಿ, ಮತ್ತು ಲೇಬಲ್ ಮತ್ತು ಸ್ಥಳೀಯ ಮಾರ್ಗದರ್ಶನ್ ಪ್ರಕಾರ ನೀಡಿ.',
    voiceHelpText: 'ನಾನು ಹವಾಮಾನ, ಮಣ್ಣು, ಬೆಳೆ ಮತ್ತು ರೋಗ ಪ್ರಶ್ನಗಳಲ್ಲಿ ಸಹಾಯ ಮಾಡಬಹುದು. ಉದಾಹರಣೆ ಪ್ರಶ್ನಗಳಲ್ಲಿ ಒಂದನ್ನು ಪ್ರಯಿಸಿ.',
    
    // Disease Detection Error Messages
    invalidPlantImage: 'ಇದು ಮಾನ್ಯ ಸಸ್ಯ ಎಲೆಯ ಚಿತ್ರವಲ್ಲ. ದಯವಿಟ್ಟು ರೋಗ ಲಕ್ಷಣಗಳನ್ನು ತೋರಿಸುವ ಸ್ಪಷ್ಟ ಸಸ್ಯ ಎಲೆಯ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
    validImageRequired: 'ದಯವಿಟ್ಟು ರೋಗ ಲಕ್ಷಣಗಳನ್ನು ತೋರಿಸುವ ಸ್ಪಷ್ಟ ಸಸ್ಯ ಎಲೆಯ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
    imageTooLarge: 'ಚಿತ್ರ ಫೈಲ್ ಬಹಳ ದೊಡ್ಡದಾಗಿದೆ. ದಯವಿಟ್ಟು 10MB ಗಿಂತ ಚಿಕ್ಕದಾದ ಚಿತ್ರವನ್ನು ಬಳಸಿ.',
    selectImageFirst: 'ದಯವಿಟ್ಟು ಮೊದಲು ಚಿತ್ರ ಫೈಲ್ ಆಯ್ಕೆ ಮಾಡಿ.',
    selectDifferentImage: 'ಅಮಾನ್ಯ ಚಿತ್ರ ಆಯ್ಕೆ ಮಾಡಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಬೇರೆಯಾದ ಚಿತ್ರವನ್ನು ಆಯ್ಕೆ ಮಾಡಿ.',
    
    // Register Screen Error Messages
    fillAllFields: 'ದಯವಿಟ್ಟು ಎಲ್ಲಾ ಕ್ಷೇತ್ರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಿ.',
    validEmailRequired: 'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ.',
    registrationSuccess: 'ನೋಂದಣಿ ಯಶಸ್ವಿಯಾಗಿದೆ. ದಯವಿಟ್ಟು ಲಾಗಿನ್ ಮಾಡಿ.',
    registrationError: 'ನೋಂದಣಿ ಮಾಡಲು ಸಾಧ್ಯವಿಲ್ಲ.',
    
    // Disease Detection - Model Classes
    fungi: 'ಶಿಲೀಂಧ್ರ ಸೋಂಕು',
    healthy: 'ಆರೋಗ್ಯಕರ ಸಸ್ಯ',
    nematode: 'ನೆಮಟೋಡ್ ಹಾನಿ',
    pest: 'ಕೀಟ ದಾಳಿ',
    phytopthora: 'ಫೈಟೋಫ್ಥೋರಾ ಸೋಂಕು',
    phytophthora: 'ಫೈಟೋಫ್ಥೋರಾ ಸೋಂಕು',
    
    // Login Screen Messages
    enterEmailPassword: 'ದಯವಿಟ್ಟು ಇಮೇಲ್ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ.',
    loginFailed: 'ಲಾಗಿನ್ ವಿಫಲವಾಗಿದೆ.',
    loginError: 'ಲಾಗಿನ್ ಮಾಡಲು ಸಾಧ್ಯವಿಲ್ಲ.',
  },
  
  hi: {
    // Navigation & Common
    home: 'होम',
    explore: 'एक्सप्लोर',
    logout: 'लॉगआउट',
    back: 'वापस',
    next: 'अगला',
    save: 'सेव करें',
    cancel: 'रद्द करें',
    loading: 'लोड हो रहा है...',
    error: 'त्रुटि',
    success: 'सफलता',
    
    // Auth
    login: 'लॉगिन',
    register: 'रजिस्टर',
    email: 'ईमेल',
    password: 'पासवर्ड',
    name: 'नाम',
    fullName: 'पूरा नाम',
    confirmPassword: 'पासवर्ड की पुष्टि करें',
    alreadyHaveAccount: 'पहले से खाता है?',
    dontHaveAccount: 'खाता नहीं है?',
    createAccount: 'खाता बनाएं',
    registerSubtitle: 'ऐप का उपयोग करने के लिए रजिस्टर करें',
    alreadyRegistered: 'पहले से रजिस्टर्ड?',
    welcomeBack: 'वापसी पर स्वागत है',
    loginToContinue: 'जारी रखने के लिए लॉगिन करें',
    newUser: 'नया उपयोगकर्ता',
    
    // Dashboard
    dashboard: 'डैशबोर्ड',
    welcome: 'स्वागत',
    diseaseDetection: 'रोग पहचान',
    weather: 'मौसम',
    soilHealth: 'मिट्टी का स्वास्थ्य',
    marketPrices: 'बाजार मूल्य',
    
    // Schemes Screen
    governmentSchemes: 'सरकारी योजनाएं',
    searchSchemes: 'योजनाएं खोजें...',
    visitWebsite: 'वेबसाइट पर जाएं',
    error: 'त्रुटि',
    noWebsiteAvailable: 'कोई वेबसाइट उपलब्ध नहीं',
    failedToOpenWebsite: 'वेबसाइट खोलने में विफल',
    category: 'श्रेणी',
    eligibility: 'पात्रता',
    benefits: 'लाभ',
    
    // Voice Screen
    voiceStatus: 'आवाज़ स्थिति',
    
    // Disease Detection
    diseaseDetectionTitle: '🦠 रोग पहचान',
    diseaseSubtitle: 'फसल की छवि का चयन करें और रोग का पता लगाने के लिए प्रेडिक्ट पर क्लिक करें।',
    pickImage: 'छवि चुनें',
    predict: 'प्रेडिक्ट',
    predicting: 'प्रेडिक्ट हो रहा है...',
    scanningImage: 'छवि स्कैन हो रही है...',
    result: '🩺 परिणाम',
    disease: 'रोग',
    recommendation: 'सिफारिश',
    medication: 'दवा',
    prevention: 'रोकथाम',
    confidence: 'विश्वास',
    otherDiseases: '📋 अन्य सामान्य रोग',
    healthyCropDetected: 'स्वस्थ फसल का पता चला। रोग पूर्वानुमान की आवश्यकता नहीं।',
    
    // Disease Prediction Outputs
    unknownDisease: 'अज्ञात',
    fallbackRecommendation: 'गंभीर रूप से प्रभावित पत्तियों को हटा दें और स्थानीय रूप से सलाह के अनुसार व्यापक-वर्गीय फफूंदनाशक या बैक्टीरियासाइड का उपयोग करें।',
    fallbackMedication: 'नीम आधारित स्प्रे या तांबा फफूंदनाशक का उपयोग लेबल निर्देशों के अनुसार किया जा सकता है।',
    fallbackPrevention: 'अधिक पानी देने से बचें, हवा के प्रवाह में सुधार करें, उपकरणों को सैनिटाइज़ करें, और नियमित रूप से फसल की जांच करें।',
    leafSpot: 'पत्ती धब्बा',
    powderyMildew: 'फफूंदी रोग',
    rust: 'जंग',
    blight: 'ब्लाइट',
    rootRot: 'जड़ सड़न',
    
    // Weather
    weatherTitle: '🌦 मौसम',
    currentConditions: 'वर्तमान परिस्थितियां',
    temp: 'तापमान',
    wind: 'हवा',
    condition: 'स्थिति',
    alerts: 'चेतावनी',
    suggestions: 'सुझाव',
    weeklyForecast: 'साप्ताहिक पूर्वानुमान',
    refresh: 'रिफ्रेश',
    
    // Soil Health
    soilTitle: '🧪 मिट्टी का स्वास्थ्य',
    soilSubtitle: 'फसल और उर्वरक मार्गदर्शन प्राप्त करने के लिए अपनी मिट्टी का प्रकार चुनें।',
    soilType: 'मिट्टी का प्रकार',
    selectSoilType: 'मिट्टी का प्रकार चुनें...',
    getGuidance: 'मार्गदर्शन प्राप्त करें',
    suitableCrops: '🌾 के लिए उपयुक्त फसलें',
    fertilizerRecommendations: '🧴 उर्वरक सिफारिशें',
    soilImprovementTips: '💡 मिट्टी सुधार टिप्स',
    pleaseSelectSoil: 'मार्गदर्शन प्राप्त करने के लिए कृपया मिट्टी का प्रकार चुनें।',
    
    // Soil Types
    black: 'काली',
    red: 'लाल',
    sandy: 'रेतीली',
    loamy: 'दोमट',
    clay: 'चिकनी',
    alluvial: 'जलोढ़',
    laterite: 'लैटेराइट',
    saline: 'लवणीय',
    peaty: 'पीट',
    chalky: 'चॉक',
    
    // Additional Dashboard Features
    profile: 'प्रोफाइल',
    profileSubtitle: 'आपकी भूमि, मिट्टी और फसल विवरण',
    weatherSubtitle: 'बारिश, हवा और तापमान दृष्टिकोण',
    pricesSubtitle: 'लाइव मंडी बाजार दरें',
    cropRecommendation: 'फसल अनुशंसा',
    recommendationSubtitle: 'मिट्टी और मौसम के अनुसार सर्वश्रेष्ठ फसल',
    soilSubtitle: 'फसलें, उर्वरक और सुधार टिप्स',
    reminders: 'रिमाइंडर',
    remindersSubtitle: 'सिंचाई, उर्वरक, कटाई',
    voiceHelp: 'वॉयस सहायता',
    voiceSubtitle: 'पूछें और अनुशंसाएं सुनें',
    schemes: 'योजनाएं',
    schemesSubtitle: 'सरकारी समर्थन कार्यक्रम',
    headerSubtitle: 'दैनिक कृषि बुद्धि के साथ बेहतर उगाएं',
    selectLanguage: 'भाषा चुनें',
    selectSoilTypeAndTap: 'अपनी मिट्टी का प्रकार चुनें और "मार्गदर्शन प्राप्त करें" टैप करें।',
    
    // Profile Screen
    farmerProfile: 'किसान प्रोफाइल',
    profileSubtitle: 'व्यक्तिगत मार्गदर्शन प्राप्त करने के लिए एक बार रजिस्टर करें।',
    loadingProfile: 'प्रोफाइल लोड हो रहा है...',
    yourName: 'आपका नाम',
    location: 'स्थान (गाँव / मंडल / जिला)',
    locationExample: 'उदाहरण: निज़ामाबाद',
    landSize: 'भूमि आकार (एकड़)',
    landSizeExample: 'उदाहरण: 2.5',
    mainCrop: 'मुख्य फसल',
    cropExample: 'उदाहरण: चावल / कपास / टमाटर',
    examples: 'उदाहरण',
    saveProfile: 'प्रोफाइल सेव करें',
    profileSummary: 'आपका प्रोफाइल सारांश',
    notProvided: 'प्रदान नहीं किया गया',
    notSelected: 'चयनित नहीं',
    land: 'भूमि',
    soil: 'मिट्टी',
    crop: 'फसल',
    
    // Weather Screen
    showingGuidance: 'उपयोगी मार्गदर्शन दिखा रहे हैं। ऑनलाइन होने पर रिफ्रेश करने का प्रयास करें।',
    currentConditions: 'वर्तमान परिस्थितियां',
    temp: 'तापमान',
    wind: 'हवा',
    condition: 'स्थिति',
    alerts: 'चेतावनी',
    suggestions: 'सुझाव',
    weeklyForecast: 'साप्ताहिक पूर्वानुमान',
    forecastUnavailable: 'पूर्वानुमान उपलब्ध नहीं',
    forecastDetails: 'इंटरनेट उपलब्ध होने पर पूर्वानुमान विवरण दिखाई देगा।',
    day: 'दिन',
    
    // Recommendation Screen
    usingProfile: 'प्रोफाइल का उपयोग कर रहे हैं',
    enterTempHumidity: 'उपयुक्त फसल सुझाव प्राप्त करने के लिए तापमान और आर्द्रता दर्ज करें।',
    pleaseEnterTempHumidity: 'कृपया तापमान और आर्द्रता दोनों दर्ज करें।',
    enterValidNumbers: 'कृपया मान्य संख्या मान दर्ज करें।',
    invalidTemperature: 'कृपया वैध तापमान रेंज (-50°C से 60°C) दर्ज करें।',
    invalidHumidity: 'कृपया वैध आर्द्रता रेंज (0% से 100%) दर्ज करें।',
    usingLocalRecommendations: 'स्थानीय फसल सुझावों का उपयोग कर रहे हैं।',
    backendUnreachable: 'बैकएंड तक पहुंच नहीं जा रहा। स्मार्ट स्थानीय सुझाव दिखा रहा है।',
    enterValidTempHumidity: 'कृपया वैध तापमान और आर्द्रता मान दर्ज करें।',
    temperature: 'तापमान (°C)',
    humidity: 'आर्द्रता (%)',
    getRecommendation: 'अनुशंसा प्राप्त करें',
    recommendedCrops: 'अनुशंसित फसलें',
    
    // Schemes Screen
    governmentSchemes: 'सरकारी योजनाएं',
    liveSchemesLoaded: 'लाइव योजनाएं लोड हो गईं',
    learnMore: 'और जानें',
    allSchemes: 'सभी योजनाएं',
    financialSupport: 'वित्तीय सहायता',
    insurance: 'बीमा',
    equipmentSupport: 'उपकरण सहायता',
    organicFarming: 'जैविक खेती',
    irrigationSupport: 'सिंचाई सहायता',
    marketSupport: 'बाजार सहायता',
    technologySupport: 'प्रौद्योगिकी सहायता',
    infrastructure: 'बुनियादी ढांचा',
    educationTraining: 'शिक्षा और प्रशिक्षण',
    renewableEnergy: 'नवीकरणीय ऊर्जा',
    exportSupport: 'निर्यात सहायता',
    category: 'श्रेणी',
    eligibility: 'पात्रता',
    benefits: 'लाभ',
    visitWebsite: 'वेबसाइट देखें',
    searchSchemes: 'योजनाएं खोजें...',
    
    // Notifications Screen
    irrigation: 'सिंचाई',
    reminders: 'रिमाइंडर',
    notifications: 'सूचनाएं',
    addReminder: 'रिमाइंडर जोड़ें',
    title: 'शीर्षक',
    dueDate: 'नियत तारीख',
    notes: 'नोट्स',
    
    // Price Screen
    cropPrices: 'फसल की कीमतें',
    bestTimeToSell: 'बेचने का सबसे समय',
    viewDetails: 'विवरण देखें',
    currentMarketPrice: 'वर्तमान बाजार कीमत',
    priceDownfall: 'कीमत में गिरावट का जोखिम',
    optimalSellingTime: 'बेचने का इष्ट समय',
    priceHistory: 'कीमत इतिहास (पिछले 12 महीने)',
    priceGoodSellNow: 'आज के औसत की तुलना से अच्छा लग रहा है - अभी अभी बेचना फायदा लाभदायक हो सकता है।',
    priceBelowAverage: 'आज के औसत की तुलना से नीचा है - यदि भंडारण सुरक्षित है तो इंतजार करने से बेहतर दर मिल सकता है।',
    selectCropForSuggestion: 'टिप: बेचने का चयन करें बेचने सुझाव देखने के लिए।',
    noDataAvailable: 'कोई विशेष डेटा उपलब्ध नहीं।',
    noHistoryData: 'कोई ऐतिहासिक डेटा उपलब्ध नहीं।',
    
    // Voice Screen
    voiceAssistant: 'वॉयस असिस्टेंट',
    voiceSubtitle: 'अपना सवाल टाइप करें और अनुशंसाएं सुनें।',
    try: 'प्रयास करें',
    askSpeak: 'पूछें और बोलें',
    answer: 'उत्तर',
    voiceExample1: 'क्या मुझे आज सिंचाई करनी चाहिए?',
    voiceExample2: 'काली मिट्टी के लिए कौन सा उर्वरक अच्छा है?',
    voiceExample3: 'क्या टमाटर बेचने का सही समय है?',
    voiceExample4: 'अगर पत्ती पर भूरे धब्बे हैं तो क्या करें?',
    askQuestion: 'अनुशंसाएं प्राप्त करने के लिए प्रश्न पूछें।',
    irrigationAnswer: 'यदि बारिश होने की उम्मीद है, तो सिंचाई कम करें। अन्यथा सुबह जल्द सिंचाई करें और पानी भरने से बचें।',
    fertilizerAnswer: 'पहले कंपोस्ट/एफवाईएम का उपयोग करें, फिर फसल के चरण के आधार पर संतुलित एनपीके लागाएं। नाइट्रोजन का अधिक उपयोग से बचें।',
    priceAnswer: 'आज की बाजार कीमत की जांच करें और औसत से तुलना करें। यदि कीमत अधिक है, तो अभी बेचना लाभदायक हो सकता है।',
    diseaseAnswer: 'संक्रमित पत्तियों को हटा दें, ऊपर से पानी देने से बचें, और लेबल और स्थानीय मार्गदर्शन के अनुसार नीम/तांबा आधारित स्प्रे का उपयोग करें।',
    voiceHelpText: 'मैं मौसम, मिट्टी, फसल और रोग के प्रश्नों में मदद कर सकता हूं। उदाहरण प्रश्नों में से एक प्रयास करें।',
    
    // Disease Detection Error Messages
    invalidPlantImage: 'यह एक वैध पौधे की पत्ती की छवि नहीं है। कृपया रोग के लक्षणों दिखाते हुए एक स्पष्ट पौधे की पत्ती की छवि अपलोड करें।',
    validImageRequired: 'कृपया रोग के लक्षणों दिखाते हुए एक स्पष्ट पौधे की पत्ती की छवि अपलोड करें।',
    imageTooLarge: 'छवि फ़ाइल बहुत बड़ी है। कृपया 10MB से छोटी छवि का उपयोग करें।',
    selectImageFirst: 'कृपया पहले एक छवि फ़ाइल चुनें।',
    selectDifferentImage: 'अमान्य छवि चुनी गई। कृपया एक भिन्न छवि चुनें।',
    
    // Register Screen Error Messages
    fillAllFields: 'कृपया सभी फ़ील्ड भरें।',
    validEmailRequired: 'कृपया एक वैध ईमेल पता दर्ज करें।',
    registrationSuccess: 'पंजीकरण सफल हुआ। कृपया लॉगिन करें।',
    registrationError: 'पंजीकरण करने में असमर्थ।',
    
    // Disease Detection - Model Classes
    fungi: 'फंगल संक्रमण',
    healthy: 'स्वस्थ पौधा',
    nematode: 'नेमेटोड क्षति',
    pest: 'कीट हमला',
    phytopthora: 'फाइटोफ्थोरा संक्रमण',
    phytophthora: 'फाइटोफ्थोरा संक्रमण',
    
    // Login Screen Messages
    enterEmailPassword: 'कृपया ईमेल और पासवर्ड दर्ज करें।',
    loginFailed: 'लॉगिन विफल हुआ।',
    loginError: 'लॉगिन करने में असमर्थ।',
  }
};

// Create context
const LanguageContext = createContext();

// Language provider component
export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState('en');

  useEffect(() => {
    // Load saved language preference
    const loadLanguage = async () => {
      try {
        // Use AsyncStorage for React Native, localStorage for web
        const savedLang = Platform.OS === 'web' 
          ? localStorage.getItem('appLanguage') || 'en'
          : await AsyncStorage.getItem('appLanguage') || 'en';
        setLanguage(savedLang);
        console.log(`🌐 Loaded language: ${savedLang}`);
      } catch (error) {
        console.log('Error loading language:', error);
      }
    };
    loadLanguage();
  }, []);

  const changeLanguage = (lang) => {
    console.log(`🌐 Changing language from "${language}" to "${lang}"`);
    setLanguage(lang);
    // Save language preference
    try {
      if (Platform.OS === 'web') {
        localStorage.setItem('appLanguage', lang);
      } else {
        AsyncStorage.setItem('appLanguage', lang);
      }
      console.log(`🌐 Saved language preference: ${lang}`);
    } catch (error) {
      console.log('Error saving language:', error);
    }
  };

  const t = (key) => {
    const translation = translations[language]?.[key] || translations['en']?.[key] || key;
    // Only log in development or when translation is missing
    if (__DEV__ && !translations[language]?.[key]) {
      console.log(`🌐 Missing translation for key="${key}" in lang="${language}"`);
    }
    return translation;
  };

  return (
    <LanguageContext.Provider value={{ language, changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

// Hook to use translations
export function useTranslation() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useTranslation must be used within LanguageProvider');
  }
  return context;
}

// Export translations for direct access if needed
export { translations };
