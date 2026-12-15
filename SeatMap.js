import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { KABIN_SIRALARI } from '../constants/data';

export default function SeatMap({
  doluKoltuklar,
  secilenKoltuklar,
  onKoltukTikla,
  tema,
  t,
}) {
  return (
    <View style={[styles.kabinKutu, { backgroundColor: tema.inputBg, borderColor: tema.kenarlik }]}>
      <View style={[styles.koltukAciklama, { borderBottomColor: tema.kenarlik }]}>
        <Text style={[styles.aciklamaText, { color: tema.yaziAlt }]}>{t.musait}</Text>
        <Text style={[styles.aciklamaText, { color: '#16a34a' }]}>{t.secili}</Text>
        <Text style={[styles.aciklamaText, { color: '#dc2626' }]}>{t.dolu}</Text>
      </View>

      {KABIN_SIRALARI.map((sira) => (
        <View key={sira} style={styles.koltukSatiri}>
          {['A', 'B'].map((harf) => {
            const kod = `${sira}${harf}`;
            const dolu = doluKoltuklar.includes(kod);
            const secili = secilenKoltuklar.includes(kod);
            return (
              <TouchableOpacity
                key={kod}
                disabled={dolu}
                style={[
                  styles.koltukButon,
                  dolu && styles.koltukDolu,
                  secili && styles.koltukSecili,
                ]}
                onPress={() => onKoltukTikla(kod)}
              >
                <Text style={[styles.koltukYazi, (dolu || secili) && { color: '#fff' }]}>
                  {kod}
                </Text>
              </TouchableOpacity>
            );
          })}

          <View style={styles.koridorBosluk}>
            <Text style={{ fontSize: 10, color: '#94a3b8' }}>{t.koridor}</Text>
          </View>

          {['C', 'D'].map((harf) => {
            const kod = `${sira}${harf}`;
            const dolu = doluKoltuklar.includes(kod);
            const secili = secilenKoltuklar.includes(kod);
            return (
              <TouchableOpacity
                key={kod}
                disabled={dolu}
                style={[
                  styles.koltukButon,
                  dolu && styles.koltukDolu,
                  secili && styles.koltukSecili,
                ]}
                onPress={() => onKoltukTikla(kod)}
              >
                <Text style={[styles.koltukYazi, (dolu || secili) && { color: '#fff' }]}>
                  {kod}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  kabinKutu: { borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 8 },
  koltukAciklama: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 10,
    paddingBottom: 6,
    borderBottomWidth: 1,
  },
  aciklamaText: { fontSize: 12, fontWeight: 'bold' },
  koltukSatiri: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  koltukButon: {
    width: 44,
    height: 36,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#94a3b8',
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 3,
  },
  koltukSecili: { backgroundColor: '#16a34a', borderColor: '#15803d' },
  koltukDolu: { backgroundColor: '#dc2626', borderColor: '#b91c1c' },
  koltukYazi: { fontWeight: 'bold', fontSize: 12, color: '#1e293b' },
  koridorBosluk: { width: 54, alignItems: 'center' },
});