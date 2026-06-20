import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View, Platform, Dimensions } from 'react-native';
import { Tabs, useRouter } from 'expo-router';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { isLoggedIn } from '../../lib/authStorage';

const { width, height } = Dimensions.get('window');
const isWeb = Platform.OS === 'web';
const isDesktop = isWeb && width > 1024;

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const loggedIn = await isLoggedIn();
      if (!loggedIn) {
        router.replace('/login');
        return;
      }
      setChecking(false);
    };

    checkAuth();
  }, [router]);

  if (checking) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={Colors[colorScheme ?? 'light'].tint} />
      </View>
    );
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopWidth: 1,
          borderTopColor: '#e5e5e5',
          height: isWeb ? (isDesktop ? 80 : 70) : 65,
          paddingBottom: isWeb ? (isDesktop ? 10 : 8) : 5,
          paddingTop: isWeb ? (isDesktop ? 10 : 8) : 5,
          ...(isWeb && {
            borderTopWidth: 0,
            borderRightWidth: 1,
            borderLeftWidth: 1,
            borderBottomWidth: 1,
            borderColor: '#e5e5e5',
            borderRadius: isDesktop ? 16 : 12,
            marginHorizontal: isDesktop ? 48 : 20,
            marginBottom: isDesktop ? 20 : 10,
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
          }),
        },
        tabBarItemStyle: {
          paddingVertical: isWeb ? (isDesktop ? 8 : 6) : 4,
        },
        tabBarLabelStyle: {
          fontSize: isWeb ? (isDesktop ? 14 : 13) : 11,
          fontWeight: '600',
          marginTop: isWeb ? (isDesktop ? 4 : 2) : 0,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <IconSymbol size={isWeb ? (isDesktop ? 32 : 30) : 28} name="house.fill" color={color} />,
          tabBarLabelStyle: {
            fontSize: isWeb ? (isDesktop ? 14 : 13) : 11,
            fontWeight: '600',
          },
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color }) => <IconSymbol size={isWeb ? (isDesktop ? 32 : 30) : 28} name="paperplane.fill" color={color} />,
          tabBarLabelStyle: {
            fontSize: isWeb ? (isDesktop ? 14 : 13) : 11,
            fontWeight: '600',
          },
        }}
      />
    </Tabs>
  );
}
