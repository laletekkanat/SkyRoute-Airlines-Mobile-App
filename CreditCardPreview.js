import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function CreditCardPreview({ kartSahibi, kartNo, kartSkt, kartCvv, t }) {
  const kartTipiGetir = () => {
    if (kartNo.startsWith('4')) return 'VISA';
    if (kartNo.startsWith('5')) return 'MASTERCARD';
    if (kartNo.startsWith('9')) return 'TROY';
    return 'WORLD / BONUS';
  };

  return (
    <View style={styles.krediKartiGorsel}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={styles.kartCip} />
        <Text style={styles.kartMarkaText}>{kartTipiGetir()}</Text>
      </View>

      <Text style={styles.kartNumaraOnizleme}>
        {kartNo || '••••  ••••  ••••  ••••'}
      </Text>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 }}>
        <View>
          <Text style={styles.kartKucukEtiket}>{t.kartSahibi}</Text>
          <Text style={styles.kartDegerText}>
            {kartSahibi ? kartSahibi.toUpperCase() : 'AD SOYAD'}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={styles.kartKucukEtiket}>{t.sktCvv}</Text>
          <Text style={styles.kartDegerText}>
            {kartSkt || 'AA/YY'}  •  {kartCvv || '•••'}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  krediKartiGorsel: {
    backgroundColor: '#1e293b',
    borderRadius: 14,
    padding: 18,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: '#334155',
    elevation: 4,
  },
  kartCip: { width: 36, height: 26, borderRadius: 5, backgroundColor: '#fbbf24' },
  kartMarkaText: { color: '#ffffff', fontWeight: 'bold', fontSize: 14, letterSpacing: 1 },
  kartNumaraOnizleme: {
    color: '#f8fafc',
    fontSize: 19,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginTop: 18,
  },
  kartKucukEtiket: { color: '#94a3b8', fontSize: 9, fontWeight: 'bold', letterSpacing: 0.5 },
  kartDegerText: { color: '#ffffff', fontSize: 13, fontWeight: 'bold', marginTop: 2 },
});