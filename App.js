import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  SafeAreaView,
  Platform,
  Image,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Notifications from 'expo-notifications';

import { BILET_PAKETLERI, DIL_SOZLUGU } from './src/constants/data';
import {
  veritabaniHazirla,
  seferSorgula,
  panoSeferleriGetirDB,
  doluKoltuklariSorgula,
  rezervasyonEkleDB,
  biletleriSorgulaDB,
  checkinGuncelleDB,
  biletSilDB,
} from './src/database/db';
import {
  formatTarih,
  pnrUret,
  qrUrlGetir,
  firmaRengiGetir,
  bildirimIzniAl,
  anlikBildirimGonder,
  otomatikMailGonder,
  pdfYazdir,
  pdfPaylas,
} from './src/utils/helpers';
import SeatMap from './src/components/SeatMap';
import CreditCardPreview from './src/components/CreditCardPreview';
import SplashScreen from './src/components/SplashScreen';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function App() {
  const [aktifSekme, setAktifSekme] = useState('ara');
  const [yukleniyor, setYukleniyor] = useState(true);
  const [adim, setAdim] = useState(1);

  const [darkMode, setDarkMode] = useState(false);
  const [dil, setDil] = useState('TR');
  const t = DIL_SOZLUGU[dil];

  const tema = {
    bg: darkMode ? '#090d16' : '#eef2f6',
    kart: darkMode ? '#111827' : '#ffffff',
    yaziAna: darkMode ? '#f8fafc' : '#0f172a',
    yaziAlt: darkMode ? '#94a3b8' : '#475569',
    kenarlik: darkMode ? '#374151' : '#cbd5e1',
    inputBg: darkMode ? '#1f2937' : '#f8fafc',
  };

  // Veritabanı listeleri
  const [iller, setIller] = useState([]);
  const [firmalar, setFirmalar] = useState([]);
  const [gidisSeferleri, setGidisSeferleri] = useState([]);
  const [donusSeferleri, setDonusSeferleri] = useState([]);
  const [panoSeferleri, setPanoSeferleri] = useState([]);
  const [kayitliBiletler, setKayitliBiletler] = useState([]);
  const [istatistik, setIstatistik] = useState({ toplamBilet: 0, toplamHarcama: 0 });

  // Arama Kriterleri
  const [yonTipi, setYonTipi] = useState('TEK_YON');
  const [nereden, setNereden] = useState('İSTANBUL');
  const [nereye, setNereye] = useState('ANKARA');
  const [yolcuSayisi, setYolcuSayisi] = useState(1);
  const [secilenFirma, setSecilenFirma] = useState('TÜMÜ');
  const [siralama, setSiralama] = useState('SAAT');
  const [biletAramaMetni, setBiletAramaMetni] = useState('');

  // Tarihler
  const [baslangicDate, setBaslangicDate] = useState(new Date(2026, 11, 3));
  const [bitisDate, setBitisDate] = useState(new Date(2026, 11, 15));
  const [showBaslangicPicker, setShowBaslangicPicker] = useState(false);
  const [showBitisPicker, setShowBitisPicker] = useState(false);

  // Sepet, Paket, Koltuk & Kupon
  const [secilenGidis, setSecilenGidis] = useState(null);
  const [secilenDonus, setSecilenDonus] = useState(null);
  const [secilenPaket, setSecilenPaket] = useState(BILET_PAKETLERI[0]);
  const [doluKoltuklar, setDoluKoltuklar] = useState([]);
  const [secilenKoltuklar, setSecilenKoltuklar] = useState([]);
  const [kuponKodu, setKuponKodu] = useState('');
  const [uygulananIndirim, setUygulananIndirim] = useState({ kod: '', oran: 0, sabit: 0 });

  // Yolcu & Kart Bilgileri
  const [yolcuIsimleri, setYolcuIsimleri] = useState(['']);
  const [tcNo, setTcNo] = useState('');
  const [telNo, setTelNo] = useState('');
  const [mail, setMail] = useState('');
  const [kartSahibi, setKartSahibi] = useState('');
  const [kartNo, setKartNo] = useState('');
  const [kartSkt, setKartSkt] = useState('');
  const [kartCvv, setKartCvv] = useState('');

  const [sonKayitlar, setSonKayitlar] = useState([]);
  const [mailGonderiliyor, setMailGonderiliyor] = useState(false);

  useEffect(() => {
    bildirimIzniAl();
    const { iller: dbIller, firmalar: dbFirmalar } = veritabaniHazirla();
    setIller(dbIller);
    setFirmalar(dbFirmalar);
    biletleriYenile();
    setPanoSeferleri(panoSeferleriGetirDB());

    const timer = setTimeout(() => {
      setYukleniyor(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  const biletleriYenile = (filtre = biletAramaMetni) => {
    const { liste, istatistik: ozet } = biletleriSorgulaDB(filtre);
    setKayitliBiletler(liste);
    setIstatistik(ozet);
  };

  const yolcuSayisiDegistir = (yeniSayi) => {
    setYolcuSayisi(yeniSayi);
    setSecilenKoltuklar([]);
    setYolcuIsimleri((onceki) => {
      const yeniDizi = [];
      for (let i = 0; i < yeniSayi; i++) yeniDizi.push(onceki[i] || '');
      return yeniDizi;
    });
  };

  const rotaYerDegistir = () => {
    const temp = nereden;
    setNereden(nereye);
    setNereye(temp);
  };

  const ucusAra = () => {
    if (nereden === nereye) {
      Alert.alert('Hatalı Seçim', 'Kalkış ve varış ili aynı olamaz.');
      return;
    }

    const basStr = formatTarih(baslangicDate);
    const bitStr = formatTarih(bitisDate);

    const gidisSonuc = seferSorgula({ nereden, nereye, basStr, bitStr, secilenFirma, siralama });
    setGidisSeferleri(gidisSonuc);
    setSecilenGidis(null);
    setSecilenDonus(null);
    setSecilenKoltuklar([]);
    setSonKayitlar([]);
    setAdim(1);

    if (yonTipi === 'GIDIS_DONUS') {
      const donusSonuc = seferSorgula({ nereden: nereye, nereye: nereden, basStr, bitStr, secilenFirma, siralama });
      setDonusSeferleri(donusSonuc);
      if (gidisSonuc.length === 0 && donusSonuc.length === 0) {
        Alert.alert('Sonuç Yok', 'Seçilen tarih aralığında uygun uçuş bulunamadı.');
      }
    } else {
      setDonusSeferleri([]);
      if (gidisSonuc.length === 0) {
        Alert.alert('Sonuç Yok', 'Seçilen tarih aralığında uygun uçuş bulunamadı.');
      }
    }
  };

  const koltukTikla = (kod) => {
    if (secilenKoltuklar.includes(kod)) {
      setSecilenKoltuklar(secilenKoltuklar.filter((k) => k !== kod));
    } else {
      if (secilenKoltuklar.length >= yolcuSayisi) {
        Alert.alert('Koltuk Limiti', `Toplam ${yolcuSayisi} yolcu seçtiniz.`);
        return;
      }
      setSecilenKoltuklar([...secilenKoltuklar, kod]);
    }
  };

  const kuponUygula = () => {
    const temizKod = kuponKodu.trim().toUpperCase();
    if (temizKod === 'OGRENCI20') {
      setUygulananIndirim({ kod: 'OGRENCI20', oran: 0.2, sabit: 0 });
      Alert.alert('Kupon Uygulandı!', '%20 Öğrenci İndirimi tanımlandı.');
    } else if (temizKod === 'SKY250') {
      setUygulananIndirim({ kod: 'SKY250', oran: 0, sabit: 250 });
      Alert.alert('Kupon Uygulandı!', '250 TL indirim tanımlandı.');
    } else {
      Alert.alert('Geçersiz Kupon', 'Geçerli kodlar: OGRENCI20 veya SKY250');
    }
  };

  const hamTutarHesapla = () => {
    if (!secilenGidis) return 0;
    const gidisBirim = secilenGidis.fiyat + secilenPaket.ekUcret;
    const donusBirim =
      yonTipi === 'GIDIS_DONUS' && secilenDonus ? secilenDonus.fiyat + secilenPaket.ekUcret : 0;
    return (gidisBirim + donusBirim) * yolcuSayisi;
  };

  const netTutarHesapla = () => {
    const ham = hamTutarHesapla();
    if (uygulananIndirim.oran > 0) return Math.round(ham * (1 - uygulananIndirim.oran));
    if (uygulananIndirim.sabit > 0) return Math.max(0, ham - uygulananIndirim.sabit);
    return ham;
  };

  const sonrakiAdimaGec = () => {
    if (adim === 1) {
      if (!secilenGidis) {
        Alert.alert('Seçim Eksik', 'Lütfen gidiş uçuşunuzu seçiniz.');
        return;
      }
      if (yonTipi === 'GIDIS_DONUS' && !secilenDonus) {
        Alert.alert('Seçim Eksik', 'Lütfen dönüş uçuşunuzu seçiniz.');
        return;
      }
      setDoluKoltuklar(doluKoltuklariSorgula(secilenGidis.id));
      setAdim(2);
    } else if (adim === 2) {
      if (secilenKoltuklar.length !== yolcuSayisi) {
        Alert.alert('Koltuk Seçimi', `Lütfen ${yolcuSayisi} adet koltuk seçiniz.`);
        return;
      }
      setAdim(3);
    } else if (adim === 3) {
      for (let i = 0; i < yolcuSayisi; i++) {
        if (!yolcuIsimleri[i] || yolcuIsimleri[i].trim().length < 3) {
          Alert.alert('Eksik Bilgi', `Lütfen ${i + 1}. yolcunun Ad Soyad bilgisini giriniz.`);
          return;
        }
      }
      if (tcNo.length !== 11 || isNaN(tcNo)) {
        Alert.alert('Hatalı T.C. No', 'T.C. Kimlik Numarası 11 haneli olmalıdır.');
        return;
      }
      if (telNo.trim().length < 10) {
        Alert.alert('Hatalı Telefon', 'Lütfen geçerli bir cep telefonu numarası giriniz.');
        return;
      }
      if (!mail.includes('@') || !mail.includes('.')) {
        Alert.alert('Hatalı E-Posta', 'Lütfen geçerli bir e-posta adresi giriniz.');
        return;
      }
      setAdim(4);
    }
  };

  const rezervasyonSakla = async () => {
    const temizKartNo = kartNo.replace(/\s/g, '');
    if (kartSahibi.trim().length < 3 || temizKartNo.length !== 16 || kartSkt.length !== 5 || kartCvv.length !== 3) {
      Alert.alert('Ödeme Hatası', 'Lütfen kart bilgilerini eksiksiz doldurunuz.');
      return;
    }

    setMailGonderiliyor(true);
    const yeniPnr = pnrUret();
    const olusanlar = [];
    const toplamAdet = yolcuSayisi * (yonTipi === 'GIDIS_DONUS' ? 2 : 1);
    const biletBasiNetTutar = Math.round(netTutarHesapla() / toplamAdet);

    for (let i = 0; i < yolcuSayisi; i++) {
      const yolcuAdi = yolcuIsimleri[i].trim();
      const koltuk = secilenKoltuklar[i];

      const gidisKayit = {
        ...secilenGidis,
        pnr_kodu: yeniPnr,
        ucus_id: secilenGidis.id,
        yon_etiketi: 'GİDİŞ',
        paket_adi: secilenPaket.ad,
        koltuk_no: koltuk,
        ad_soyad: yolcuAdi,
        tc_no: tcNo,
        tel_no: telNo.trim(),
        mail: mail.trim(),
        odenen_tutar: biletBasiNetTutar,
        checkin_durumu: 0,
        kapi_no: '-',
      };
      rezervasyonEkleDB(gidisKayit);
      olusanlar.push(gidisKayit);

      if (yonTipi === 'GIDIS_DONUS' && secilenDonus) {
        const donusKayit = {
          ...secilenDonus,
          pnr_kodu: yeniPnr,
          ucus_id: secilenDonus.id,
          yon_etiketi: 'DÖNÜŞ',
          paket_adi: secilenPaket.ad,
          koltuk_no: koltuk,
          ad_soyad: yolcuAdi,
          tc_no: tcNo,
          tel_no: telNo.trim(),
          mail: mail.trim(),
          odenen_tutar: biletBasiNetTutar,
          checkin_durumu: 0,
          kapi_no: '-',
        };
        rezervasyonEkleDB(donusKayit);
        olusanlar.push(donusKayit);
      }
    }

    let mailBasarili = false;
    for (const bilet of olusanlar) {
      if (await otomatikMailGonder(bilet)) mailBasarili = true;
    }

    await anlikBildirimGonder(
      `✈️ Uçuşunuz Onaylandı! PNR: ${yeniPnr}`,
      `${secilenGidis.nereden} ➔ ${secilenGidis.nereye} • Koltuk: ${secilenKoltuklar.join(', ')}`
    );

    setMailGonderiliyor(false);
    setSonKayitlar(olusanlar);
    biletleriYenile();

    Alert.alert(
      'Ödeme Onaylandı!',
      `PNR Kodunuz: ${yeniPnr}\n${mailBasarili ? `✉️ E-bilet ${mail.trim()} adresine gönderildi!` : 'Biletiniz kaydedildi!'}`
    );
  };

  const onlineCheckInYap = async (bilet) => {
    const kapilar = ['A4', 'A11', 'B2', 'B14', 'C7', 'D3'];
    const secilenKapi = kapilar[Math.floor(Math.random() * kapilar.length)];
    checkinGuncelleDB(bilet.rez_id, secilenKapi);
    biletleriYenile();

    await anlikBildirimGonder(
      `✅ Check-In Tamamlandı! (${bilet.pnr_kodu})`,
      `${bilet.ad_soyad} • Koltuk: ${bilet.koltuk_no} | Kapı: ${secilenKapi}`
    );
    Alert.alert('Check-In Başarılı!', `Koltuk: ${bilet.koltuk_no}\nBiniş Kapısı: ${secilenKapi}`);
  };

  const biletSil = (rezId) => {
    Alert.alert('Bileti İptal Et', 'Bu rezervasyonu iptal etmek istediğinize emin misiniz?', [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Evet, İptal Et',
        style: 'destructive',
        onPress: () => {
          biletSilDB(rezId);
          biletleriYenile();
        },
      },
    ]);
  };

  const kartNoFormatla = (text) => {
    const sadeceRakam = text.replace(/\D/g, '').slice(0, 16);
    const bloklar = sadeceRakam.match(/.{1,4}/g);
    setKartNo(bloklar ? bloklar.join(' ') : '');
  };

  const sktFormatla = (text) => {
    const rakam = text.replace(/\D/g, '').slice(0, 4);
    setKartSkt(rakam.length >= 3 ? `${rakam.slice(0, 2)}/${rakam.slice(2)}` : rakam);
  };

  const renderUcusKarti = (ucus, secili, onSec, butonMetni) => {
    const renk = firmaRengiGetir(ucus.havayolu_adi);
    return (
      <View
        key={ucus.id}
        style={[
          styles.ucusKarti,
          { backgroundColor: tema.kart, borderColor: tema.kenarlik },
          secili && styles.seciliUcusKarti,
        ]}
      >
        <View style={styles.ucusUstSatir}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={[styles.havayoluBadge, { backgroundColor: renk.bg }]}>
              <Text style={{ color: renk.text, fontWeight: 'bold', fontSize: 12 }}>
                {ucus.havayolu_adi}
              </Text>
            </View>
            <Text style={[styles.ucusKoduText, { color: tema.yaziAlt }]}>• {ucus.ucus_kodu}</Text>
          </View>
          <Text style={styles.fiyatText}>{ucus.fiyat} TL</Text>
        </View>

        <View style={styles.zamanCizelgesi}>
          <View>
            <Text style={[styles.saatBuyuk, { color: tema.yaziAna }]}>{ucus.kalkis_saati}</Text>
            <Text style={[styles.iataKod, { color: tema.yaziAlt }]}>{ucus.kalkis_iata}</Text>
          </View>

          <View style={styles.rotaOrta}>
            <Text style={[styles.sureText, { color: tema.yaziAlt }]}>{ucus.sure}</Text>
            <View style={styles.cizgiKonteyner}>
              <View style={styles.nokta} />
              <View style={styles.cizgi} />
              <Text style={{ fontSize: 12, color: '#2563eb' }}>✈️</Text>
              <View style={styles.cizgi} />
              <View style={styles.nokta} />
            </View>
            <Text style={styles.direktText}>{t.direkt}</Text>
          </View>

          <View style={{ alignItems: 'flex-end' }}>
            <Text style={[styles.saatBuyuk, { color: tema.yaziAna }]}>{ucus.varis_saati}</Text>
            <Text style={[styles.iataKod, { color: tema.yaziAlt }]}>{ucus.varis_iata}</Text>
          </View>
        </View>

        <View style={[styles.kartAltBilgi, { borderTopColor: tema.kenarlik }]}>
          <Text style={[styles.detayText, { color: tema.yaziAlt }]}>📅 {ucus.tarih}</Text>
          <Text style={[styles.detayText, { color: tema.yaziAlt }]}>📍 {ucus.havalimani}</Text>
        </View>

        <TouchableOpacity
          style={[styles.sepetButon, secili && { backgroundColor: '#16a34a' }]}
          onPress={onSec}
        >
          <Text style={styles.butonYazi}>{butonMetni}</Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (yukleniyor) {
    return <SplashScreen dil={dil} />;
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: tema.bg }]}>
      {/* ÜST HEADER */}
      <View style={styles.ustHeader}>
        <View style={styles.ustKontrolSatiri}>
          <TouchableOpacity
            style={styles.miniToggleBtn}
            onPress={() => setDil(dil === 'TR' ? 'EN' : 'TR')}
          >
            <Text style={styles.miniToggleText}>🌐 {dil === 'TR' ? 'EN' : 'TR'}</Text>
          </TouchableOpacity>

          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Image
              source={require('./assets/logo.png')}
              style={styles.headerLogo}
            />
            <Text style={styles.baslik}>SkyRoute Airlines</Text>
          </View>

          <TouchableOpacity
            style={styles.miniToggleBtn}
            onPress={() => setDarkMode(!darkMode)}
          >
            <Text style={styles.miniToggleText}>{darkMode ? '☀️' : '🌙'}</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.altSlogan}>{t.slogan}</Text>

        {/* 4 ADIMLI İLERLEME ÇUBUĞU */}
        {aktifSekme === 'ara' && gidisSeferleri.length > 0 && (
          <View style={styles.stepperBar}>
            {[
              { no: 1, label: t.step1 },
              { no: 2, label: t.step2 },
              { no: 3, label: t.step3 },
              { no: 4, label: t.step4 },
            ].map((s) => {
              const aktif = adim === s.no;
              const tamamlandi = adim > s.no;
              return (
                <View
                  key={s.no}
                  style={[
                    styles.stepChip,
                    aktif && styles.stepChipAktif,
                    tamamlandi && styles.stepChipTamam,
                  ]}
                >
                  <Text
                    style={[
                      styles.stepText,
                      (aktif || tamamlandi) && { color: '#ffffff' },
                    ]}
                  >
                    {tamamlandi ? '✓ ' : ''}
                    {s.label}
                  </Text>
                </View>
              );
            })}
          </View>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* ================= SEKME 1: UÇUŞ ARA & 4 ADIMLI SİHİRBAZ ================= */}
        {aktifSekme === 'ara' && (
          <>
            {/* ADIM 1 */}
            {adim === 1 && (
              <>
                <View style={[styles.kart, { backgroundColor: tema.kart }]}>
                  <View style={styles.yonSwitchContainer}>
                    <TouchableOpacity
                      style={[styles.yonButon, yonTipi === 'TEK_YON' && styles.yonAktif]}
                      onPress={() => {
                        setYonTipi('TEK_YON');
                        setSecilenDonus(null);
                      }}
                    >
                      <Text style={[styles.yonYazi, yonTipi === 'TEK_YON' && styles.yonAktifYazi]}>
                        {t.tekYon}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.yonButon, yonTipi === 'GIDIS_DONUS' && styles.yonAktif]}
                      onPress={() => setYonTipi('GIDIS_DONUS')}
                    >
                      <Text style={[styles.yonYazi, yonTipi === 'GIDIS_DONUS' && styles.yonAktifYazi]}>
                        {t.gidisDonus}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <Text style={[styles.etiket, { color: tema.yaziAlt }]}>{t.nereden}</Text>
                  <View style={[styles.pickerKutu, { borderColor: tema.kenarlik, backgroundColor: tema.inputBg }]}>
                    <Picker
                      selectedValue={nereden}
                      dropdownIconColor={tema.yaziAna}
                      style={{ color: tema.yaziAna }}
                      onValueChange={(val) => setNereden(val)}
                    >
                      {iller.map((il) => (
                        <Picker.Item key={il.id} label={`${il.il_adi} (${il.iata_kodu})`} value={il.il_adi} />
                      ))}
                    </Picker>
                  </View>

                  <View style={{ alignItems: 'center', marginTop: 8, marginBottom: -4 }}>
                    <TouchableOpacity style={styles.swapButon} onPress={rotaYerDegistir}>
                      <Text style={styles.swapYazi}>{t.yonDegistir}</Text>
                    </TouchableOpacity>
                  </View>

                  <Text style={[styles.etiket, { color: tema.yaziAlt }]}>{t.nereye}</Text>
                  <View style={[styles.pickerKutu, { borderColor: tema.kenarlik, backgroundColor: tema.inputBg }]}>
                    <Picker
                      selectedValue={nereye}
                      dropdownIconColor={tema.yaziAna}
                      style={{ color: tema.yaziAna }}
                      onValueChange={(val) => setNereye(val)}
                    >
                      {iller.map((il) => (
                        <Picker.Item key={il.id} label={`${il.il_adi} (${il.iata_kodu})`} value={il.il_adi} />
                      ))}
                    </Picker>
                  </View>

                  <Text style={[styles.etiket, { color: tema.yaziAlt }]}>{t.yolcuSayisi}</Text>
                  <View style={styles.yolcuSecimRow}>
                    {[1, 2, 3].map((sayi) => (
                      <TouchableOpacity
                        key={sayi}
                        style={[
                          styles.yolcuChip,
                          { borderColor: tema.kenarlik, backgroundColor: tema.inputBg },
                          yolcuSayisi === sayi && styles.yolcuChipAktif,
                        ]}
                        onPress={() => yolcuSayisiDegistir(sayi)}
                      >
                        <Text style={[styles.yolcuChipText, { color: tema.yaziAna }, yolcuSayisi === sayi && { color: '#fff' }]}>
                          👤 {sayi} {t.yolcu}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <View style={styles.tarihSatiri}>
                    <View style={{ flex: 1, marginRight: 6 }}>
                      <Text style={[styles.etiket, { color: tema.yaziAlt }]}>{t.havayolu}</Text>
                      <View style={[styles.pickerKutu, { borderColor: tema.kenarlik, backgroundColor: tema.inputBg }]}>
                        <Picker
                          selectedValue={secilenFirma}
                          dropdownIconColor={tema.yaziAna}
                          style={{ color: tema.yaziAna }}
                          onValueChange={(val) => setSecilenFirma(val)}
                        >
                          <Picker.Item label={t.tumu} value="TÜMÜ" />
                          {firmalar.map((f) => (
                            <Picker.Item key={f.id} label={f.firma_adi} value={f.firma_adi} />
                          ))}
                        </Picker>
                      </View>
                    </View>

                    <View style={{ flex: 1, marginLeft: 6 }}>
                      <Text style={[styles.etiket, { color: tema.yaziAlt }]}>{t.siralama}</Text>
                      <View style={[styles.pickerKutu, { borderColor: tema.kenarlik, backgroundColor: tema.inputBg }]}>
                        <Picker
                          selectedValue={siralama}
                          dropdownIconColor={tema.yaziAna}
                          style={{ color: tema.yaziAna }}
                          onValueChange={(val) => setSiralama(val)}
                        >
                          <Picker.Item label={t.tarihSaat} value="SAAT" />
                          <Picker.Item label={t.enUcuz} value="FIYAT" />
                        </Picker>
                      </View>
                    </View>
                  </View>

                  <View style={styles.tarihSatiri}>
                    <View style={{ flex: 1, marginRight: 6 }}>
                      <Text style={[styles.etiket, { color: tema.yaziAlt }]}>{t.baslangic}</Text>
                      <TouchableOpacity
                        style={[styles.tarihButon, { borderColor: tema.kenarlik, backgroundColor: tema.inputBg }]}
                        onPress={() => setShowBaslangicPicker(true)}
                      >
                        <Text style={[styles.tarihYazi, { color: tema.yaziAna }]}>📅 {formatTarih(baslangicDate)}</Text>
                      </TouchableOpacity>
                    </View>

                    <View style={{ flex: 1, marginLeft: 6 }}>
                      <Text style={[styles.etiket, { color: tema.yaziAlt }]}>{t.bitis}</Text>
                      <TouchableOpacity
                        style={[styles.tarihButon, { borderColor: tema.kenarlik, backgroundColor: tema.inputBg }]}
                        onPress={() => setShowBitisPicker(true)}
                      >
                        <Text style={[styles.tarihYazi, { color: tema.yaziAna }]}>📅 {formatTarih(bitisDate)}</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  {showBaslangicPicker && (
                    <DateTimePicker
                      value={baslangicDate}
                      mode="date"
                      display="default"
                      onChange={(e, d) => {
                        setShowBaslangicPicker(Platform.OS === 'ios');
                        if (d) setBaslangicDate(d);
                      }}
                    />
                  )}

                  {showBitisPicker && (
                    <DateTimePicker
                      value={bitisDate}
                      mode="date"
                      display="default"
                      onChange={(e, d) => {
                        setShowBitisPicker(Platform.OS === 'ios');
                        if (d) setBitisDate(d);
                      }}
                    />
                  )}

                  <TouchableOpacity style={styles.anaButon} onPress={ucusAra}>
                    <Text style={styles.butonYazi}>{t.ucusAraBtn}</Text>
                  </TouchableOpacity>
                </View>

                {gidisSeferleri.length > 0 && (
                  <View style={[styles.kart, { backgroundColor: tema.kart }]}>
                    <Text style={[styles.altBaslik, { color: tema.yaziAna }]}>
                      {t.gidisSeferleri} • {gidisSeferleri.length} {t.ucusBulundu}
                    </Text>
                    {gidisSeferleri.map((ucus) => {
                      const secili = secilenGidis?.id === ucus.id;
                      return renderUcusKarti(
                        ucus,
                        secili,
                        () => setSecilenGidis(ucus),
                        secili ? t.secildiBtn : t.secBtn
                      );
                    })}
                  </View>
                )}

                {yonTipi === 'GIDIS_DONUS' && donusSeferleri.length > 0 && (
                  <View style={[styles.kart, { backgroundColor: tema.kart }]}>
                    <Text style={[styles.altBaslik, { color: tema.yaziAna }]}>
                      {t.donusSeferleri} • {donusSeferleri.length} {t.ucusBulundu}
                    </Text>
                    {donusSeferleri.map((ucus) => {
                      const secili = secilenDonus?.id === ucus.id;
                      return renderUcusKarti(
                        ucus,
                        secili,
                        () => setSecilenDonus(ucus),
                        secili ? t.donusSecildiBtn : t.donusSecBtn
                      );
                    })}
                  </View>
                )}

                {secilenGidis && (yonTipi === 'TEK_YON' || secilenDonus) && (
                  <View style={[styles.kart, { backgroundColor: tema.kart }]}>
                    <Text style={[styles.altBaslik, { color: tema.yaziAna }]}>{t.paketSec}</Text>
                    {BILET_PAKETLERI.map((paket) => {
                      const aktif = secilenPaket.id === paket.id;
                      return (
                        <TouchableOpacity
                          key={paket.id}
                          style={[
                            styles.paketKarti,
                            { backgroundColor: tema.inputBg, borderColor: tema.kenarlik },
                            aktif && { borderColor: paket.renk, borderWidth: 2 },
                          ]}
                          onPress={() => setSecilenPaket(paket)}
                        >
                          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                            <Text style={{ fontWeight: 'bold', fontSize: 15, color: paket.renk }}>
                              {aktif ? '◉ ' : '○ '}
                              {paket.ad}
                            </Text>
                            <Text style={{ fontWeight: 'bold', color: tema.yaziAna }}>
                              {paket.ekUcret === 0 ? t.dahil : `+${paket.ekUcret} TL`}
                            </Text>
                          </View>
                          <Text style={{ fontSize: 12, color: tema.yaziAlt, marginTop: 4 }}>
                            {dil === 'TR' ? paket.ozellikTR : paket.ozellikEN}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}

                    <TouchableOpacity style={styles.anaButon} onPress={sonrakiAdimaGec}>
                      <Text style={styles.butonYazi}>
                        {t.ileriBtn} ({t.step2})
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </>
            )}

            {/* ADIM 2 */}
            {adim === 2 && (
              <View style={[styles.kart, { backgroundColor: tema.kart }]}>
                <Text style={[styles.altBaslik, { color: tema.yaziAna }]}>
                  {t.koltukSec} ({secilenKoltuklar.length}/{yolcuSayisi})
                </Text>

                <SeatMap
                  doluKoltuklar={doluKoltuklar}
                  secilenKoltuklar={secilenKoltuklar}
                  onKoltukTikla={koltukTikla}
                  tema={tema}
                  t={t}
                />

                <View style={styles.wizardNavRow}>
                  <TouchableOpacity style={styles.geriButon} onPress={() => setAdim(1)}>
                    <Text style={styles.butonYazi}>{t.geriBtn}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.ileriButon} onPress={sonrakiAdimaGec}>
                    <Text style={styles.butonYazi}>{t.ileriBtn}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* ADIM 3 */}
            {adim === 3 && (
              <View style={[styles.kart, { backgroundColor: tema.kart }]}>
                <Text style={[styles.altBaslik, { color: tema.yaziAna }]}>{t.yolcuBilgileri}</Text>

                {yolcuIsimleri.map((isim, index) => (
                  <TextInput
                    key={index}
                    style={[styles.input, { backgroundColor: tema.inputBg, borderColor: tema.kenarlik, color: tema.yaziAna }]}
                    placeholder={`${index + 1}. Yolcu Adı Soyadı (${secilenKoltuklar[index]})`}
                    placeholderTextColor="#94a3b8"
                    value={isim}
                    onChangeText={(text) => {
                      const kopya = [...yolcuIsimleri];
                      kopya[index] = text;
                      setYolcuIsimleri(kopya);
                    }}
                  />
                ))}

                <TextInput
                  style={[styles.input, { backgroundColor: tema.inputBg, borderColor: tema.kenarlik, color: tema.yaziAna }]}
                  placeholder="T.C. Kimlik No (11 Hane)"
                  placeholderTextColor="#94a3b8"
                  keyboardType="numeric"
                  maxLength={11}
                  value={tcNo}
                  onChangeText={setTcNo}
                />
                <TextInput
                  style={[styles.input, { backgroundColor: tema.inputBg, borderColor: tema.kenarlik, color: tema.yaziAna }]}
                  placeholder="Cep Telefonu (05XX...)"
                  placeholderTextColor="#94a3b8"
                  keyboardType="phone-pad"
                  maxLength={11}
                  value={telNo}
                  onChangeText={setTelNo}
                />
                <TextInput
                  style={[styles.input, { backgroundColor: tema.inputBg, borderColor: tema.kenarlik, color: tema.yaziAna }]}
                  placeholder="E-Bilet Gönderim E-Posta Adresi"
                  placeholderTextColor="#94a3b8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={mail}
                  onChangeText={setMail}
                />

                <Text style={[styles.etiket, { color: tema.yaziAlt }]}>{t.kuponLabel}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <TextInput
                    style={[styles.input, { flex: 1, marginTop: 0, marginRight: 8, backgroundColor: tema.inputBg, borderColor: tema.kenarlik, color: tema.yaziAna }]}
                    placeholder={t.kuponPlaceholder}
                    placeholderTextColor="#94a3b8"
                    autoCapitalize="characters"
                    value={kuponKodu}
                    onChangeText={setKuponKodu}
                  />
                  <TouchableOpacity style={styles.kuponButon} onPress={kuponUygula}>
                    <Text style={styles.butonYazi}>{t.uygula}</Text>
                  </TouchableOpacity>
                </View>

                <View style={[styles.ozetKutu, { marginTop: 14 }]}>
                  <Text style={{ fontWeight: 'bold', color: '#0f172a' }}>
                    {yolcuSayisi} {t.yolcu} • {secilenPaket.ad} • {secilenKoltuklar.join(', ')}
                  </Text>
                  {uygulananIndirim.kod !== '' && (
                    <Text style={{ color: '#dc2626', fontSize: 12, fontWeight: 'bold', marginTop: 2 }}>
                      🏷️ {uygulananIndirim.kod} ({hamTutarHesapla()} TL)
                    </Text>
                  )}
                  <Text style={{ fontWeight: 'bold', color: '#16a34a', marginTop: 4, fontSize: 17 }}>
                    {t.odenecekTutar} {netTutarHesapla()} TL
                  </Text>
                </View>

                <View style={styles.wizardNavRow}>
                  <TouchableOpacity style={styles.geriButon} onPress={() => setAdim(2)}>
                    <Text style={styles.butonYazi}>{t.geriBtn}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.ileriButon} onPress={sonrakiAdimaGec}>
                    <Text style={styles.butonYazi}>{t.ileriBtn}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* ADIM 4 */}
            {adim === 4 && (
              <View style={[styles.kart, { backgroundColor: tema.kart }]}>
                <Text style={[styles.altBaslik, { color: tema.yaziAna }]}>{t.kartOdeme}</Text>

                <CreditCardPreview
                  kartSahibi={kartSahibi}
                  kartNo={kartNo}
                  kartSkt={kartSkt}
                  kartCvv={kartCvv}
                  t={t}
                />

                <TextInput
                  style={[styles.input, { backgroundColor: tema.inputBg, borderColor: tema.kenarlik, color: tema.yaziAna }]}
                  placeholder="Kart Üzerindeki Ad Soyad"
                  placeholderTextColor="#94a3b8"
                  autoCapitalize="characters"
                  value={kartSahibi}
                  onChangeText={setKartSahibi}
                />
                <TextInput
                  style={[styles.input, { backgroundColor: tema.inputBg, borderColor: tema.kenarlik, color: tema.yaziAna }]}
                  placeholder="Kart Numarası (16 Hane)"
                  placeholderTextColor="#94a3b8"
                  keyboardType="numeric"
                  maxLength={19}
                  value={kartNo}
                  onChangeText={kartNoFormatla}
                />
                <View style={{ flexDirection: 'row' }}>
                  <TextInput
                    style={[styles.input, { flex: 1, marginRight: 6, backgroundColor: tema.inputBg, borderColor: tema.kenarlik, color: tema.yaziAna }]}
                    placeholder="SKT (AA/YY)"
                    placeholderTextColor="#94a3b8"
                    keyboardType="numeric"
                    maxLength={5}
                    value={kartSkt}
                    onChangeText={sktFormatla}
                  />
                  <TextInput
                    style={[styles.input, { flex: 1, marginLeft: 6, backgroundColor: tema.inputBg, borderColor: tema.kenarlik, color: tema.yaziAna }]}
                    placeholder="CVV (3 Hane)"
                    placeholderTextColor="#94a3b8"
                    keyboardType="numeric"
                    maxLength={3}
                    secureTextEntry={true}
                    value={kartCvv}
                    onChangeText={setKartCvv}
                  />
                </View>

                {sonKayitlar.length === 0 ? (
                  <View style={styles.wizardNavRow}>
                    <TouchableOpacity style={styles.geriButon} onPress={() => setAdim(3)}>
                      <Text style={styles.butonYazi}>{t.geriBtn}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.ileriButon, { backgroundColor: '#16a34a' }]}
                      disabled={mailGonderiliyor}
                      onPress={rezervasyonSakla}
                    >
                      <Text style={styles.butonYazi}>
                        {mailGonderiliyor ? '⏳...' : `🔒 ${netTutarHesapla()} TL ${t.odeBtn}`}
                      </Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <>
                    {sonKayitlar.map((bilet, idx) => (
                      <View key={idx} style={styles.sonucAksiyonKutu}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                          <View style={{ flex: 1, paddingRight: 8 }}>
                            <Text style={{ fontWeight: 'bold', fontSize: 15, color: '#0f172a' }}>
                              🎫 {bilet.ad_soyad}
                            </Text>
                            <Text style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>
                              {bilet.yon_etiketi} • {bilet.kalkis_iata} ➔ {bilet.varis_iata} • {bilet.koltuk_no}
                            </Text>
                            <Text style={{ fontSize: 12, fontWeight: 'bold', color: '#b45309', marginTop: 2 }}>
                              PNR: {bilet.pnr_kodu}
                            </Text>
                          </View>

                          <Image
                            source={{ uri: qrUrlGetir(bilet) }}
                            style={{ width: 68, height: 68, borderRadius: 6, borderWidth: 1, borderColor: '#cbd5e1' }}
                          />
                        </View>

                        <View style={{ flexDirection: 'row' }}>
                          <TouchableOpacity
                            style={[styles.pdfButon, { flex: 1, marginRight: 6 }]}
                            onPress={() => pdfYazdir(bilet)}
                          >
                            <Text style={styles.butonYazi}>🖨️ PDF</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={[styles.paylasButon, { flex: 1, marginLeft: 6 }]}
                            onPress={() => pdfPaylas(bilet)}
                          >
                            <Text style={styles.butonYazi}>📤 Paylaş</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    ))}

                    <TouchableOpacity
                      style={[styles.anaButon, { marginTop: 14 }]}
                      onPress={() => {
                        setAdim(1);
                        setSecilenGidis(null);
                        setSecilenDonus(null);
                        setSonKayitlar([]);
                      }}
                    >
                      <Text style={styles.butonYazi}>{t.yeniAramaBtn}</Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            )}
          </>
        )}

        {/* ================= SEKME 2: BİLETLERİM ================= */}
        {aktifSekme === 'biletlerim' && (
          <>
            <View style={styles.istatistikRow}>
              <View style={[styles.istatistikKutu, { marginRight: 6, backgroundColor: tema.kart }]}>
                <Text style={styles.istatistikEtiket}>{t.toplamBilet}</Text>
                <Text style={[styles.istatistikDeger, { color: tema.yaziAna }]}>{istatistik.toplamBilet}</Text>
              </View>
              <View style={[styles.istatistikKutu, { marginLeft: 6, backgroundColor: tema.kart }]}>
                <Text style={styles.istatistikEtiket}>{t.toplamHarcama}</Text>
                <Text style={[styles.istatistikDeger, { color: '#16a34a' }]}>
                  {istatistik.toplamHarcama} TL
                </Text>
              </View>
            </View>

            <View style={[styles.kart, { backgroundColor: tema.kart }]}>
              <Text style={[styles.altBaslik, { color: tema.yaziAna }]}>
                {t.dijitalKartlar} ({kayitliBiletler.length})
              </Text>

              <TextInput
                style={[styles.input, { marginBottom: 12, marginTop: 0, backgroundColor: tema.inputBg, borderColor: tema.kenarlik, color: tema.yaziAna }]}
                placeholder={t.biletAraPlaceholder}
                placeholderTextColor="#94a3b8"
                value={biletAramaMetni}
                onChangeText={(txt) => {
                  setBiletAramaMetni(txt);
                  biletleriYenile(txt);
                }}
              />

              {kayitliBiletler.map((bilet) => {
                const checkinYapildi = bilet.checkin_durumu === 1;
                return (
                  <View
                    key={bilet.rez_id}
                    style={[
                      styles.biletKarti,
                      { backgroundColor: tema.inputBg, borderColor: tema.kenarlik },
                      checkinYapildi && { borderLeftColor: '#16a34a' },
                    ]}
                  >
                    <View style={styles.ucusUstSatir}>
                      <Text style={styles.havayoluBadge}>
                        {bilet.havayolu_adi} • {bilet.ucus_kodu} ({bilet.paket_adi})
                      </Text>
                      <Text style={styles.pnrBadge}>
                        PNR: {bilet.pnr_kodu} | {bilet.koltuk_no}
                      </Text>
                    </View>

                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <View style={{ flex: 1, paddingRight: 8 }}>
                        <Text style={[styles.guzergahText, { color: tema.yaziAna }]}>
                          {bilet.nereden} ({bilet.kalkis_iata}) ➔ {bilet.nereye} ({bilet.varis_iata})
                        </Text>
                        <Text style={[styles.detayText, { color: tema.yaziAlt }]}>
                          🗓️ {bilet.tarih} | ⏰ {bilet.kalkis_saati} - {bilet.varis_saati}
                        </Text>
                        <Text style={[styles.detayText, { marginTop: 4, fontWeight: '600', color: tema.yaziAna }]}>
                          👤 {bilet.ad_soyad} • {bilet.odenen_tutar} TL
                        </Text>
                      </View>

                      <Image
                        source={{ uri: qrUrlGetir(bilet) }}
                        style={{ width: 64, height: 64, borderRadius: 6, borderWidth: 1, borderColor: '#cbd5e1' }}
                      />
                    </View>

                    {checkinYapildi ? (
                      <View style={styles.checkinOnayBanner}>
                        <Text style={{ color: '#15803d', fontWeight: 'bold', fontSize: 12 }}>
                          {t.checkinTamam} {bilet.kapi_no}
                        </Text>
                      </View>
                    ) : (
                      <TouchableOpacity style={styles.checkinButon} onPress={() => onlineCheckInYap(bilet)}>
                        <Text style={{ color: '#ffffff', fontWeight: 'bold', fontSize: 12 }}>
                          {t.checkinYap}
                        </Text>
                      </TouchableOpacity>
                    )}

                    <View style={styles.biletButonSatiri}>
                      <TouchableOpacity
                        style={[styles.kucukButon, { backgroundColor: '#dc2626', flex: 1, marginRight: 4 }]}
                        onPress={() => pdfYazdir(bilet)}
                      >
                        <Text style={styles.kucukButonYazi}>🖨️ PDF</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.kucukButon, { backgroundColor: '#0284c7', flex: 1, marginHorizontal: 4 }]}
                        onPress={() => pdfPaylas(bilet)}
                      >
                        <Text style={styles.kucukButonYazi}>📤 Paylaş</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.kucukButon, { backgroundColor: '#475569', flex: 1, marginLeft: 4 }]}
                        onPress={() => biletSil(bilet.rez_id)}
                      >
                        <Text style={styles.kucukButonYazi}>🗑️ İptal</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}
            </View>
          </>
        )}

        {/* ================= SEKME 3: UÇUŞ PANOSU ================= */}
        {aktifSekme === 'pano' && (
          <View style={styles.fidsEkran}>
            <Text style={styles.fidsBaslik}>{t.panoBaslik}</Text>
            <Text style={styles.fidsAltBaslik}>{t.panoAlt} • 2026-12-05</Text>

            {panoSeferleri.map((sefer, idx) => {
              const durumlar = [
                { metin: t.zamaninda, renk: '#22c55e', kapi: 'A4' },
                { metin: t.kapiAcik, renk: '#38bdf8', kapi: 'B12' },
                { metin: t.binisBasladi, renk: '#fbbf24', kapi: 'C3' },
              ];
              const d = durumlar[idx % 3];

              return (
                <View key={sefer.id} style={styles.fidsSatir}>
                  <View style={{ width: 55 }}>
                    <Text style={styles.fidsSaat}>{sefer.kalkis_saati}</Text>
                    <Text style={styles.fidsKod}>{sefer.ucus_kodu}</Text>
                  </View>

                  <View style={{ flex: 1, paddingHorizontal: 8 }}>
                    <Text style={styles.fidsRota}>
                      {sefer.kalkis_iata} ➔ {sefer.varis_iata}
                    </Text>
                    <Text style={styles.fidsSehir}>
                      {sefer.nereden} - {sefer.nereye}
                    </Text>
                  </View>

                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[styles.fidsDurum, { color: d.renk }]}>{d.metin}</Text>
                    <Text style={styles.fidsKapi}>GATE {d.kapi}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* MODERN ALT NAVİGASYON BARI */}
      <View style={[styles.bottomBar, { backgroundColor: tema.kart, borderTopColor: tema.kenarlik }]}>
        <TouchableOpacity style={styles.bottomTab} onPress={() => setAktifSekme('ara')}>
          <Text style={{ fontSize: 18 }}>{aktifSekme === 'ara' ? '✈️' : '🛫'}</Text>
          <Text style={[styles.bottomTabText, aktifSekme === 'ara' && styles.bottomTabAktif]}>
            {t.tabAra}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.bottomTab}
          onPress={() => {
            biletleriYenile();
            setAktifSekme('biletlerim');
          }}
        >
          <Text style={{ fontSize: 18 }}>🎫</Text>
          <Text style={[styles.bottomTabText, aktifSekme === 'biletlerim' && styles.bottomTabAktif]}>
            {t.tabBiletler} ({istatistik.toplamBilet})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.bottomTab}
          onPress={() => {
            setPanoSeferleri(panoSeferleriGetirDB());
            setAktifSekme('pano');
          }}
        >
          <Text style={{ fontSize: 18 }}>📺</Text>
          <Text style={[styles.bottomTabText, aktifSekme === 'pano' && styles.bottomTabAktif]}>
            {t.tabPano}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  ustHeader: {
    backgroundColor: '#0f172a',
    paddingTop: 38,
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
  },
  ustKontrolSatiri: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  miniToggleBtn: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  miniToggleText: { color: '#f8fafc', fontWeight: 'bold', fontSize: 12 },
  headerLogo: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#fbbf24',
    marginRight: 8,
  },
  baslik: { fontSize: 20, fontWeight: 'bold', color: '#ffffff' },
  altSlogan: { fontSize: 11, textAlign: 'center', color: '#94a3b8', marginTop: 4 },
  stepperBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    backgroundColor: '#1e293b',
    borderRadius: 10,
    padding: 4,
  },
  stepChip: { flex: 1, paddingVertical: 6, borderRadius: 7, alignItems: 'center' },
  stepChipAktif: { backgroundColor: '#2563eb' },
  stepChipTamam: { backgroundColor: '#16a34a' },
  stepText: { color: '#94a3b8', fontWeight: 'bold', fontSize: 11 },
  scrollContent: { padding: 16, paddingBottom: 90 },
  kart: { borderRadius: 14, padding: 16, marginBottom: 16, elevation: 3 },
  altBaslik: { fontSize: 16, fontWeight: 'bold', marginBottom: 12 },
  yonSwitchContainer: {
    flexDirection: 'row',
    backgroundColor: '#e2e8f0',
    borderRadius: 8,
    padding: 3,
    marginBottom: 8,
  },
  yonButon: { flex: 1, paddingVertical: 8, borderRadius: 6, alignItems: 'center' },
  yonAktif: { backgroundColor: '#0f172a' },
  yonYazi: { fontWeight: 'bold', color: '#475569', fontSize: 13 },
  yonAktifYazi: { color: '#ffffff' },
  etiket: { fontSize: 12, fontWeight: '700', marginTop: 12, marginBottom: 4 },
  pickerKutu: { borderWidth: 1, borderRadius: 8 },
  swapButon: {
    backgroundColor: '#e0f2fe',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#bae6fd',
  },
  swapYazi: { fontSize: 12, fontWeight: 'bold', color: '#0369a1' },
  yolcuSecimRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 },
  yolcuChip: {
    flex: 1,
    paddingVertical: 9,
    marginHorizontal: 3,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  yolcuChipAktif: { backgroundColor: '#2563eb', borderColor: '#1d4ed8' },
  yolcuChipText: { fontSize: 12, fontWeight: 'bold' },
  tarihSatiri: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  tarihButon: { borderWidth: 1, borderRadius: 8, padding: 12, alignItems: 'center' },
  tarihYazi: { fontSize: 13, fontWeight: '600' },
  input: { borderWidth: 1, borderRadius: 8, padding: 11, marginTop: 8 },
  anaButon: {
    backgroundColor: '#2563eb',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 16,
  },
  wizardNavRow: { flexDirection: 'row', marginTop: 16 },
  geriButon: {
    flex: 1,
    backgroundColor: '#475569',
    padding: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginRight: 6,
  },
  ileriButon: {
    flex: 2,
    backgroundColor: '#2563eb',
    padding: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginLeft: 6,
  },
  sepetButon: {
    backgroundColor: '#0f172a',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  kuponButon: { backgroundColor: '#0f172a', paddingHorizontal: 16, paddingVertical: 12, borderRadius: 8 },
  pdfButon: { backgroundColor: '#dc2626', padding: 12, borderRadius: 8, alignItems: 'center' },
  paylasButon: { backgroundColor: '#0284c7', padding: 12, borderRadius: 8, alignItems: 'center' },
  butonYazi: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
  ucusKarti: { borderWidth: 1, borderRadius: 12, padding: 14, marginBottom: 12 },
  seciliUcusKarti: { borderColor: '#16a34a', borderWidth: 2 },
  ucusUstSatir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  havayoluBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, fontWeight: 'bold', fontSize: 11 },
  ucusKoduText: { fontSize: 12, fontWeight: '600', marginLeft: 6 },
  fiyatText: { fontSize: 17, fontWeight: 'bold', color: '#16a34a' },
  zamanCizelgesi: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 6, paddingHorizontal: 4 },
  saatBuyuk: { fontSize: 20, fontWeight: 'bold' },
  iataKod: { fontSize: 13, fontWeight: '700', marginTop: 2 },
  rotaOrta: { flex: 1, alignItems: 'center', paddingHorizontal: 10 },
  sureText: { fontSize: 11, marginBottom: 2 },
  cizgiKonteyner: { flexDirection: 'row', alignItems: 'center', width: '100%' },
  cizgi: { flex: 1, height: 1, backgroundColor: '#cbd5e1' },
  nokta: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#2563eb' },
  direktText: { fontSize: 10, color: '#16a34a', fontWeight: '600', marginTop: 2 },
  kartAltBilgi: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8, paddingTop: 8, borderTopWidth: 1 },
  paketKarti: { borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 8 },
  biletKarti: { borderWidth: 1, borderLeftWidth: 5, borderLeftColor: '#0f172a', borderRadius: 10, padding: 12, marginBottom: 12 },
  pnrBadge: { backgroundColor: '#fef3c7', color: '#b45309', fontWeight: 'bold', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, fontSize: 11 },
  guzergahText: { fontSize: 15, fontWeight: 'bold', marginBottom: 4 },
  detayText: { fontSize: 12 },
  ozetKutu: { backgroundColor: '#eff6ff', padding: 12, borderRadius: 8, marginBottom: 8, borderLeftWidth: 4, borderLeftColor: '#2563eb' },
  sonucAksiyonKutu: { marginTop: 12, padding: 12, backgroundColor: '#f1f5f9', borderRadius: 8, borderWidth: 1, borderColor: '#cbd5e1' },
  checkinButon: { backgroundColor: '#7c3aed', padding: 9, borderRadius: 7, alignItems: 'center', marginTop: 10 },
  checkinOnayBanner: { backgroundColor: '#dcfce7', padding: 8, borderRadius: 7, alignItems: 'center', marginTop: 10, borderWidth: 1, borderColor: '#86efac' },
  biletButonSatiri: { flexDirection: 'row', marginTop: 8 },
  kucukButon: { padding: 10, borderRadius: 6, alignItems: 'center' },
  kucukButonYazi: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  istatistikRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  istatistikKutu: { flex: 1, padding: 14, borderRadius: 12, elevation: 2, alignItems: 'center' },
  istatistikEtiket: { fontSize: 11, fontWeight: 'bold', color: '#64748b' },
  istatistikDeger: { fontSize: 18, fontWeight: 'bold', marginTop: 4 },
  fidsEkran: { backgroundColor: '#090d16', borderRadius: 14, padding: 16, borderWidth: 2, borderColor: '#1e293b' },
  fidsBaslik: { color: '#fbbf24', fontSize: 17, fontWeight: 'bold', letterSpacing: 0.5 },
  fidsAltBaslik: { color: '#94a3b8', fontSize: 12, marginBottom: 14, marginTop: 2 },
  fidsSatir: { flexDirection: 'row', alignItems: 'center', paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: '#1e293b' },
  fidsSaat: { color: '#ffffff', fontWeight: 'bold', fontSize: 15, fontFamily: 'monospace' },
  fidsKod: { color: '#38bdf8', fontSize: 11, fontWeight: 'bold', marginTop: 2 },
  fidsRota: { color: '#f8fafc', fontWeight: 'bold', fontSize: 14 },
  fidsSehir: { color: '#94a3b8', fontSize: 11, marginTop: 2 },
  fidsDurum: { fontWeight: 'bold', fontSize: 11, letterSpacing: 0.5 },
  fidsKapi: { color: '#cbd5e1', fontSize: 11, fontWeight: 'bold', marginTop: 2 },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingVertical: 8,
    paddingBottom: 12,
    elevation: 10,
  },
  bottomTab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  bottomTabText: { fontSize: 11, fontWeight: '600', color: '#64748b', marginTop: 2 },
  bottomTabAktif: { color: '#2563eb', fontWeight: 'bold' },
});