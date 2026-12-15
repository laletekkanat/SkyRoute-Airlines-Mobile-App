import React, { useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  Animated,
  Image,
} from 'react-native';

export default function SplashScreen({ dil = 'TR' }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.logoWrapper,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* Özel Tasarım SkyRoute Logosu */}
        <View style={styles.logoFrame}>
          <Image
            source={require('../../assets/logo.png')}
            style={styles.logoImage}
            resizeMode="cover"
          />
        </View>

        {/* Marka İsmi */}
        <View style={styles.brandRow}>
          <Text style={styles.brandMain}>SkyRoute</Text>
          <View style={styles.airlinesTag}>
            <Text style={styles.airlinesText}>AIRLINES</Text>
          </View>
        </View>

        <Text style={styles.tagline}>
          {dil === 'TR'
            ? 'Akıllı Uçuş, Ödeme & Dijital Biniş Kartı'
            : 'Smart Flight, Payment & Digital Boarding Pass'}
        </Text>
      </Animated.View>

      {/* Alt Yükleniyor Dairesi */}
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#fbbf24" />
        <Text style={styles.loadingText}>
          {dil === 'TR'
            ? 'Uçuş sistemi hazırlanıyor...'
            : 'Preparing flight system...'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#090d16',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 80,
  },
  logoWrapper: {
    alignItems: 'center',
    marginTop: 60,
  },
  logoFrame: {
    width: 144,
    height: 144,
    borderRadius: 72,
    borderWidth: 2,
    borderColor: '#fbbf24',
    overflow: 'hidden',
    marginBottom: 24,
    elevation: 12,
    backgroundColor: '#090d16',
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandMain: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: 1,
  },
  airlinesTag: {
    backgroundColor: '#fbbf24',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginLeft: 8,
  },
  airlinesText: {
    color: '#090d16',
    fontWeight: 'bold',
    fontSize: 12,
    letterSpacing: 1.5,
  },
  tagline: {
    color: '#94a3b8',
    fontSize: 13,
    marginTop: 10,
    letterSpacing: 0.3,
  },
  loaderContainer: {
    alignItems: 'center',
  },
  loadingText: {
    color: '#cbd5e1',
    fontSize: 13,
    marginTop: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});