import { Alert, Platform } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as Notifications from 'expo-notifications';

const EMAILJS_SERVICE_ID = 'service_ivk211d';
const EMAILJS_TEMPLATE_ID = 'template_z3ts0mh';
const EMAILJS_PUBLIC_KEY = '-FNTye6F-eeD4ip3B';

export const formatTarih = (date) => {
  const yil = date.getFullYear();
  const ay = String(date.getMonth() + 1).padStart(2, '0');
  const gun = String(date.getDate()).padStart(2, '0');
  return `${yil}-${ay}-${gun}`;
};

export const pnrUret = () => {
  const karakterler = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let pnr = '';
  for (let i = 0; i < 6; i++) {
    pnr += karakterler.charAt(Math.floor(Math.random() * karakterler.length));
  }
  return pnr;
};

export const qrUrlGetir = (bilet) => {
  const veri = `PNR:${bilet.pnr_kodu} | YOLCU:${bilet.ad_soyad} | UCUS:${bilet.ucus_kodu} (${bilet.nereden}-${bilet.nereye}) | KOLTUK:${bilet.koltuk_no} | CHECKIN:${bilet.checkin_durumu ? 'OK-' + bilet.kapi_no : 'BEKLIYOR'}`;
  return `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(veri)}`;
};

export const firmaRengiGetir = (firmaAdi) => {
  if (firmaAdi === 'THY') return { bg: '#fee2e2', text: '#b91c1c' };
  if (firmaAdi === 'PEGASUS') return { bg: '#fef3c7', text: '#b45309' };
  return { bg: '#dbeafe', text: '#1d4ed8' };
};

export const bildirimIzniAl = async () => {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    if (existingStatus !== 'granted') {
      await Notifications.requestPermissionsAsync();
    }
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'SkyRoute Bildirimleri',
        importance: Notifications.AndroidImportance.MAX,
      });
    }
  } catch (e) {}
};

export const anlikBildirimGonder = async (baslik, icerik) => {
  try {
    await Notifications.scheduleNotificationAsync({
      content: { title: baslik, body: icerik, sound: true },
      trigger: null,
    });
  } catch (e) {}
};

export const otomatikMailGonder = async (bilet) => {
  try {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'http://localhost',
      },
      body: JSON.stringify({
        service_id: EMAILJS_SERVICE_ID,
        template_id: EMAILJS_TEMPLATE_ID,
        user_id: EMAILJS_PUBLIC_KEY,
        template_params: {
          to_email: bilet.mail,
          pnr_kodu: bilet.pnr_kodu,
          yolcu_adi: bilet.ad_soyad,
          havayolu: bilet.havayolu_adi,
          ucus_kodu: bilet.ucus_kodu,
          guzergah: `${bilet.nereden} (${bilet.kalkis_iata}) ➔ ${bilet.nereye} (${bilet.varis_iata})`,
          tarih: bilet.tarih,
          kalkis: bilet.kalkis_saati,
          varis: bilet.varis_saati,
          koltuk: bilet.koltuk_no,
          paket: bilet.paket_adi,
          tutar: bilet.odenen_tutar,
        },
      }),
    });
    return response.ok;
  } catch (error) {
    return false;
  }
};

export const biletHtmlOlustur = (bilet) => {
  const qrResimUrl = qrUrlGetir(bilet);
  const checkinMetni =
    bilet.checkin_durumu === 1
      ? `<span style="color: #16a34a; font-weight: bold;">CHECK-IN YAPILDI (KAPI: ${bilet.kapi_no})</span>`
      : `<span style="color: #b45309;">Online Check-In Bekleniyor</span>`;

  return `
    <html>
      <body style="font-family: 'Helvetica Neue', Arial, sans-serif; padding: 25px; background-color: #f1f5f9;">
        <div style="max-width: 650px; margin: auto; background: #ffffff; border-radius: 16px; overflow: hidden; border: 2px solid #0f172a;">
          <div style="background: linear-gradient(90deg, #0f172a, #1e3a8a); color: white; padding: 22px; display: flex; justify-content: space-between;">
            <div>
              <h2 style="margin: 0; letter-spacing: 1px;">✈️ BİNİŞ KARTI / E-BİLET</h2>
              <p style="margin: 4px 0 0 0; font-size: 13px; color: #cbd5e1;">${bilet.havayolu_adi} • ${bilet.ucus_kodu} (${bilet.yon_etiketi || 'TEK YÖN'}) • ${bilet.paket_adi || 'EcoFly'}</p>
            </div>
            <div style="text-align: right;">
              <span style="font-size: 11px; color: #94a3b8;">PNR KODU</span><br/>
              <strong style="font-size: 24px; letter-spacing: 2px; color: #fbbf24;">${bilet.pnr_kodu}</strong>
            </div>
          </div>
          <div style="padding: 24px;">
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
              <tr>
                <td style="width: 40%;">
                  <span style="font-size: 28px; font-weight: bold; color: #0f172a;">${bilet.kalkis_iata || ''}</span><br/>
                  <strong style="font-size: 16px; color: #334155;">${bilet.nereden}</strong><br/>
                  <span style="font-size: 12px; color: #64748b;">${bilet.havalimani}</span>
                </td>
                <td style="width: 20%; text-align: center;">
                  <span style="font-size: 12px; color: #64748b;">${bilet.sure || 'Direkt'}</span><br/>
                  <span style="font-size: 24px; color: #2563eb;">─── ✈️ ───</span>
                </td>
                <td style="width: 40%; text-align: right;">
                  <span style="font-size: 28px; font-weight: bold; color: #0f172a;">${bilet.varis_iata || ''}</span><br/>
                  <strong style="font-size: 16px; color: #334155;">${bilet.nereye}</strong><br/>
                  <span style="font-size: 12px; color: #64748b;">Tarih: ${bilet.tarih}</span>
                </td>
              </tr>
            </table>
            <div style="background: #f8fafc; padding: 14px; border-radius: 10px; border: 1px solid #cbd5e1; margin-bottom: 20px; display: flex; justify-content: space-between;">
              <div><span style="font-size: 11px; color: #64748b;">KALKIŞ / VARIŞ</span><br/><strong>${bilet.kalkis_saati} - ${bilet.varis_saati}</strong></div>
              <div><span style="font-size: 11px; color: #64748b;">KOLTUK</span><br/><strong style="font-size: 18px; color: #dc2626;">${bilet.koltuk_no}</strong></div>
              <div><span style="font-size: 11px; color: #64748b;">DURUM</span><br/>${checkinMetni}</div>
            </div>
            <table style="width: 100%; border-top: 2px dashed #cbd5e1; padding-top: 16px; margin-top: 10px;">
              <tr>
                <td style="width: 68%; vertical-align: top;">
                  <h3 style="color: #0f172a; margin: 0 0 8px 0; font-size: 15px;">YOLCU BİLGİLERİ</h3>
                  <p style="margin: 4px 0; font-size: 14px;"><strong>Ad Soyad:</strong> ${bilet.ad_soyad}</p>
                  <p style="margin: 4px 0; font-size: 14px;"><strong>T.C. Kimlik No:</strong> ${bilet.tc_no}</p>
                  <p style="margin: 4px 0; font-size: 14px;"><strong>Telefon:</strong> ${bilet.tel_no}</p>
                  <p style="margin: 4px 0; font-size: 14px;"><strong>Ödenen Tutar:</strong> ${bilet.odenen_tutar} TL</p>
                </td>
                <td style="width: 32%; text-align: right; vertical-align: middle;">
                  <img src="${qrResimUrl}" width="125" height="125" style="border: 1px solid #cbd5e1; padding: 4px; border-radius: 8px;" />
                  <div style="font-size: 10px; color: #64748b; margin-top: 4px;">Mobil Biniş QR Kodu</div>
                </td>
              </tr>
            </table>
          </div>
        </div>
      </body>
    </html>
  `;
};

export const pdfYazdir = async (bilet) => {
  await Print.printAsync({ html: biletHtmlOlustur(bilet) });
};

export const pdfPaylas = async (bilet) => {
  try {
    const { uri } = await Print.printToFileAsync({ html: biletHtmlOlustur(bilet) });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Uçak Biletini Paylaş',
        UTI: 'com.adobe.pdf',
      });
    }
  } catch (error) {
    Alert.alert('Hata', 'PDF paylaşılırken bir sorun oluştu.');
  }
};