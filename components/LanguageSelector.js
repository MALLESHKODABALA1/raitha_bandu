import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, Platform, Dimensions } from 'react-native';
import { useTranslation } from '../lib/i18n';

const { width } = Dimensions.get('window');
const isWeb = Platform.OS === 'web';
const isDesktop = isWeb && width > 1024;

const languages = [
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'kn', name: 'ಕನ್ನಡ', flag: '🇮🇳' },
  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' }
];

export default function LanguageSelector() {
  const { language, changeLanguage, t } = useTranslation();
  const [showModal, setShowModal] = useState(false);

  console.log(`🌐 LanguageSelector Debug: Current language="${language}"`);

  const currentLanguage = languages.find(lang => lang.code === language) || languages[0];

  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.selectorButton} 
        onPress={() => setShowModal(true)}
      >
        <Text style={styles.flag}>{currentLanguage.flag}</Text>
        <Text style={styles.languageText}>{currentLanguage.name}</Text>
        <Text style={styles.arrow}>▼</Text>
      </TouchableOpacity>

      <Modal
        visible={showModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowModal(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay} 
          activeOpacity={1} 
          onPress={() => setShowModal(false)}
        >
          <View style={styles.languageModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('selectLanguage') || 'Select Language'}</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>
            {languages.map((lang) => (
              <TouchableOpacity
                key={lang.code}
                style={[
                  styles.languageItem,
                  language === lang.code && styles.selectedItem
                ]}
                onPress={() => {
                  console.log(`🌐 LanguageSelector: Changing from "${language}" to "${lang.code}"`);
                  changeLanguage(lang.code);
                  setShowModal(false);
                }}
              >
                <Text style={styles.itemFlag}>{lang.flag}</Text>
                <Text style={[
                  styles.itemText,
                  language === lang.code && styles.selectedText
                ]}>
                  {lang.name}
                </Text>
                {language === lang.code && (
                  <Text style={styles.checkmark}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  selectorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: isWeb ? (isDesktop ? 12 : 10) : 8,
    borderWidth: 1,
    borderColor: '#e5e5e5',
    minWidth: isWeb ? 140 : 120,
    ...(isWeb && {
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      ':hover': {
        borderColor: '#1f8a35',
        backgroundColor: '#f8f8f8',
      },
    }),
  },
  flag: {
    fontSize: isWeb ? (isDesktop ? 18 : 16) : 16,
    marginRight: 8,
  },
  languageText: {
    fontSize: isWeb ? (isDesktop ? 14 : 13) : 13,
    color: '#333',
    fontWeight: '600',
    flex: 1,
  },
  arrow: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  languageModal: {
    backgroundColor: '#fff',
    borderRadius: 16,
    margin: isWeb ? (isDesktop ? 48 : 32) : 20,
    width: isWeb ? (isDesktop ? 300 : 280) : '90%',
    maxHeight: isWeb ? (isDesktop ? 400 : 350) : 300,
    ...(isWeb && {
      maxWidth: 350,
      boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
    }),
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  modalTitle: {
    fontSize: isWeb ? (isDesktop ? 18 : 16) : 16,
    fontWeight: '700',
    color: '#1f8a35',
  },
  closeButton: {
    fontSize: isWeb ? (isDesktop ? 20 : 18) : 18,
    color: '#999',
    width: 30,
    height: 30,
    textAlign: 'center',
    lineHeight: 30,
  },
  languageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: isWeb ? (isDesktop ? 16 : 14) : 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    ...(isWeb && {
      cursor: 'pointer',
      transition: 'background-color 0.2s ease',
      ':hover': {
        backgroundColor: '#f8f8f8',
      },
    }),
  },
  selectedItem: {
    backgroundColor: '#f0f8f0',
  },
  itemFlag: {
    fontSize: isWeb ? (isDesktop ? 20 : 18) : 18,
    marginRight: 12,
  },
  itemText: {
    fontSize: isWeb ? (isDesktop ? 16 : 15) : 15,
    color: '#333',
    fontWeight: '600',
    flex: 1,
  },
  selectedText: {
    color: '#1f8a35',
    fontWeight: '700',
  },
  checkmark: {
    fontSize: isWeb ? (isDesktop ? 18 : 16) : 16,
    color: '#1f8a35',
    fontWeight: '700',
  },
});
