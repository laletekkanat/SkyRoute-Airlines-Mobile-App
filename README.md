# SkyRoute-Airlines-Mobile-App
React Native (Expo) &amp; SQLite tabanlı uçuş arama, koltuk seçimi, dijital biniş kartı ve online check-in mobil uygulaması.
# ✈️ SkyRoute Airlines — Mobile Flight Reservation App

React Native (Expo) ve ilişkisel SQLite veritabanı mimarisi kullanılarak geliştirilmiş; uçuş arama, interaktif koltuk seçimi, dijital biniş kartı (PDF & QR) ve online check-in özelliklerine sahip uçtan uca mobil rezervasyon uygulaması.

## 📱 Ekran Görüntüleri

| Açılış & Uçuş Arama | Sefer Listesi | Koltuk Seçimi | Dijital Biniş Kartı |
| :---: | :---: | :---: | :---: |
| <img src="./1-splash.png" width="180" /> | <img src="./2-search.png" width="180" /> | <img src="./3-seats.png" width="180" /> | <img src="./4-ticket.png" width="180" /> |

## ✨ Öne Çıkan Özellikler
* **İlişkisel SQLite Veritabanı (`expo-sqlite`):** `ILLER`, `HAVAYOLU_FIRMALARI`, `UCAK_SEFERLERI` ve `REZERVASYONLAR` tabloları (`FOREIGN KEY` ilişkili) ile cihaz üzerinde kalıcı veri yönetimi.
* **Dinamik SQL Arama ve Filtreleme:** Nereden–Nereye seçimi, tarih aralığı (`BETWEEN`), havayolu filtresi ve fiyat/saat sıralaması yapan `INNER JOIN` sorguları.
* **4 Adımlı Rezervasyon Sihirbazı:** Tek Yön / Gidiş-Dönüş planlama, bilet paketi seçimi, dolu/boş koltuk kontrolü yapan interaktif koltuk haritası (`SeatMap`), yolcu doğrulama ve kupon sistemi (`OGRENCI20`, `SKY250`).
* **PDF Biniş Kartı, QR Kod & E-Bilet:** `expo-print` ve `expo-sharing` ile PDF biniş kartı oluşturma/paylaşma; EmailJS API üzerinden otomatik e-bilet gönderimi ve `expo-notifications` ile anlık bildirimler.
* **Havalimanı Uçuş Panosu (FIDS) & Kişiselleştirme:** Tek dokunuşla Online Check-In (kapı atama), Karanlık Mod (Dark Mode) ve Türkçe/İngilizce (TR/EN) dil desteği.

## 🛠️ Teknoloji Yığını
* **Framework:** React Native, Expo SDK
* **Veritabanı:** SQLite (`expo-sqlite`)
* **Modüller:** `expo-print`, `expo-sharing`, `expo-notifications`, `@react-native-picker/picker`, `@react-native-community/datetimepicker`, EmailJS REST API

## 🚀 Kurulum ve Çalıştırma

```bash
# 1. Repoyu klonlayın
git clone [https://github.com/KULLANICI_ADIN/SkyRoute-Airlines-Mobile-App.git](https://github.com/KULLANICI_ADIN/SkyRoute-Airlines-Mobile-App.git)

# 2. Proje dizinine girin ve bağımlılıkları yükleyin
cd SkyRoute-Airlines-Mobile-App
npm install

# 3. Uygulamayı Expo Go ile başlatın
npx expo start
