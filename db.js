import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('ucak_rezervasyon_v6.db');

export const veritabaniHazirla = () => {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS ILLER (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      il_adi TEXT NOT NULL,
      iata_kodu TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS HAVAYOLU_FIRMALARI (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      firma_adi TEXT NOT NULL,
      kod_oneki TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS UCAK_SEFERLERI (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      firma_id INTEGER,
      ucus_kodu TEXT,
      kalkis_saati TEXT,
      varis_saati TEXT,
      sure TEXT,
      nereden TEXT,
      nereye TEXT,
      kalkis_iata TEXT,
      varis_iata TEXT,
      tarih TEXT,
      havalimani TEXT,
      fiyat INTEGER,
      FOREIGN KEY (firma_id) REFERENCES HAVAYOLU_FIRMALARI(id)
    );
    CREATE TABLE IF NOT EXISTS REZERVASYONLAR (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      pnr_kodu TEXT,
      ucus_id INTEGER,
      yon_etiketi TEXT,
      paket_adi TEXT,
      koltuk_no TEXT,
      ad_soyad TEXT,
      tc_no TEXT,
      tel_no TEXT,
      mail TEXT,
      odenen_tutar INTEGER,
      checkin_durumu INTEGER DEFAULT 0,
      kapi_no TEXT DEFAULT '-',
      FOREIGN KEY (ucus_id) REFERENCES UCAK_SEFERLERI(id)
    );
  `);

  if (db.getAllSync('SELECT * FROM ILLER').length === 0) {
    db.execSync(`
      INSERT INTO ILLER (il_adi, iata_kodu) VALUES 
      ('İSTANBUL', 'IST'), 
      ('ANKARA', 'ESB'), 
      ('İZMİR', 'ADB'), 
      ('ANTALYA', 'AYT');
    `);
  }

  if (db.getAllSync('SELECT * FROM HAVAYOLU_FIRMALARI').length === 0) {
    db.execSync(`
      INSERT INTO HAVAYOLU_FIRMALARI (firma_adi, kod_oneki) VALUES 
      ('THY', 'TK'), 
      ('PEGASUS', 'PC'), 
      ('ANADOLUJET', 'AJ');
    `);
  }

  if (db.getAllSync('SELECT * FROM UCAK_SEFERLERI').length === 0) {
    const rotalar = [
      { nereden: 'İSTANBUL', nereye: 'ANKARA', kIata: 'IST', vIata: 'ESB', havalimani: 'İstanbul Havalimanı (IST)', sure: '1s 10dk', tabanFiyat: 1350 },
      { nereden: 'ANKARA', nereye: 'İSTANBUL', kIata: 'ESB', vIata: 'IST', havalimani: 'Esenboğa Havalimanı (ESB)', sure: '1s 10dk', tabanFiyat: 1300 },
      { nereden: 'İSTANBUL', nereye: 'İZMİR', kIata: 'SAW', vIata: 'ADB', havalimani: 'Sabiha Gökçen (SAW)', sure: '1s 15dk', tabanFiyat: 1250 },
      { nereden: 'İZMİR', nereye: 'İSTANBUL', kIata: 'ADB', vIata: 'IST', havalimani: 'Adnan Menderes (ADB)', sure: '1s 15dk', tabanFiyat: 1290 },
      { nereden: 'İSTANBUL', nereye: 'ANTALYA', kIata: 'IST', vIata: 'AYT', havalimani: 'İstanbul Havalimanı (IST)', sure: '1s 25dk', tabanFiyat: 1490 },
      { nereden: 'ANTALYA', nereye: 'İSTANBUL', kIata: 'AYT', vIata: 'SAW', havalimani: 'Antalya Havalimanı (AYT)', sure: '1s 25dk', tabanFiyat: 1450 },
      { nereden: 'ANKARA', nereye: 'İZMİR', kIata: 'ESB', vIata: 'ADB', havalimani: 'Esenboğa Havalimanı (ESB)', sure: '1s 20dk', tabanFiyat: 1380 },
      { nereden: 'İZMİR', nereye: 'ANKARA', kIata: 'ADB', vIata: 'ESB', havalimani: 'Adnan Menderes (ADB)', sure: '1s 20dk', tabanFiyat: 1360 },
      { nereden: 'ANKARA', nereye: 'ANTALYA', kIata: 'ESB', vIata: 'AYT', havalimani: 'Esenboğa Havalimanı (ESB)', sure: '1s 10dk', tabanFiyat: 1420 },
      { nereden: 'ANTALYA', nereye: 'ANKARA', kIata: 'AYT', vIata: 'ESB', havalimani: 'Antalya Havalimanı (AYT)', sure: '1s 10dk', tabanFiyat: 1400 },
      { nereden: 'İZMİR', nereye: 'ANTALYA', kIata: 'ADB', vIata: 'AYT', havalimani: 'Adnan Menderes (ADB)', sure: '1s 05dk', tabanFiyat: 1220 },
      { nereden: 'ANTALYA', nereye: 'İZMİR', kIata: 'AYT', vIata: 'ADB', havalimani: 'Antalya Havalimanı (AYT)', sure: '1s 05dk', tabanFiyat: 1240 },
    ];

    const saatSlotlari = [
      { firmaId: 1, prefix: 'TK', kalkis: '07:45', varis: '09:00', carpan: 250 },
      { firmaId: 2, prefix: 'PC', kalkis: '13:30', varis: '14:45', carpan: 0 },
      { firmaId: 3, prefix: 'AJ', kalkis: '19:15', varis: '20:30', carpan: 110 },
    ];

    let insertSatirlari = [];
    for (let gun = 1; gun <= 31; gun++) {
      const gunStr = String(gun).padStart(2, '0');
      const tarihStr = `2026-12-${gunStr}`;

      rotalar.forEach((rota, rIdx) => {
        saatSlotlari.forEach((slot, sIdx) => {
          const ucusNo = `${slot.prefix}${2100 + rIdx * 15 + sIdx * 3 + (gun % 9)}`;
          const fiyat = rota.tabanFiyat + slot.carpan + (gun % 5) * 45;
          insertSatirlari.push(
            `(${slot.firmaId}, '${ucusNo}', '${slot.kalkis}', '${slot.varis}', '${rota.sure}', '${rota.nereden}', '${rota.nereye}', '${rota.kIata}', '${rota.vIata}', '${tarihStr}', '${rota.havalimani}', ${fiyat})`
          );
        });
      });
    }

    db.execSync(`
      INSERT INTO UCAK_SEFERLERI 
      (firma_id, ucus_kodu, kalkis_saati, varis_saati, sure, nereden, nereye, kalkis_iata, varis_iata, tarih, havalimani, fiyat) 
      VALUES ${insertSatirlari.join(',')};
    `);
  }

  return {
    iller: db.getAllSync('SELECT * FROM ILLER'),
    firmalar: db.getAllSync('SELECT * FROM HAVAYOLU_FIRMALARI'),
  };
};

export const seferSorgula = ({ nereden, nereye, basStr, bitStr, secilenFirma, siralama }) => {
  const orderBy =
    siralama === 'FIYAT'
      ? 'UCAK_SEFERLERI.fiyat ASC'
      : 'UCAK_SEFERLERI.tarih ASC, UCAK_SEFERLERI.kalkis_saati ASC';

  let query = `
    SELECT UCAK_SEFERLERI.*, HAVAYOLU_FIRMALARI.firma_adi AS havayolu_adi
    FROM UCAK_SEFERLERI
    INNER JOIN HAVAYOLU_FIRMALARI ON UCAK_SEFERLERI.firma_id = HAVAYOLU_FIRMALARI.id
    WHERE nereden = ? AND nereye = ? AND tarih BETWEEN ? AND ?
  `;
  let params = [nereden, nereye, basStr, bitStr];

  if (secilenFirma !== 'TÜMÜ') {
    query += ` AND HAVAYOLU_FIRMALARI.firma_adi = ?`;
    params.push(secilenFirma);
  }
  query += ` ORDER BY ${orderBy}`;

  return db.getAllSync(query, params);
};

export const panoSeferleriGetirDB = () => {
  return db.getAllSync(`
    SELECT UCAK_SEFERLERI.*, HAVAYOLU_FIRMALARI.firma_adi AS havayolu_adi
    FROM UCAK_SEFERLERI
    INNER JOIN HAVAYOLU_FIRMALARI ON UCAK_SEFERLERI.firma_id = HAVAYOLU_FIRMALARI.id
    WHERE tarih = '2026-12-05'
    ORDER BY kalkis_saati ASC
    LIMIT 15
  `);
};

export const doluKoltuklariSorgula = (ucusId) => {
  const kayitlar = db.getAllSync(
    'SELECT koltuk_no FROM REZERVASYONLAR WHERE ucus_id = ?',
    [ucusId]
  );
  return kayitlar.map((k) => k.koltuk_no);
};

export const rezervasyonEkleDB = (kayit) => {
  db.runSync(
    `INSERT INTO REZERVASYONLAR (pnr_kodu, ucus_id, yon_etiketi, paket_adi, koltuk_no, ad_soyad, tc_no, tel_no, mail, odenen_tutar, checkin_durumu, kapi_no) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, '-')`,
    [
      kayit.pnr_kodu,
      kayit.ucus_id,
      kayit.yon_etiketi,
      kayit.paket_adi,
      kayit.koltuk_no,
      kayit.ad_soyad,
      kayit.tc_no,
      kayit.tel_no,
      kayit.mail,
      kayit.odenen_tutar,
    ]
  );
};

export const biletleriSorgulaDB = (aramaFiltresi = '') => {
  let query = `
    SELECT 
      REZERVASYONLAR.id AS rez_id,
      REZERVASYONLAR.pnr_kodu,
      REZERVASYONLAR.yon_etiketi,
      REZERVASYONLAR.paket_adi,
      REZERVASYONLAR.koltuk_no,
      REZERVASYONLAR.ad_soyad,
      REZERVASYONLAR.tc_no,
      REZERVASYONLAR.tel_no,
      REZERVASYONLAR.mail,
      REZERVASYONLAR.odenen_tutar,
      REZERVASYONLAR.checkin_durumu,
      REZERVASYONLAR.kapi_no,
      UCAK_SEFERLERI.ucus_kodu,
      UCAK_SEFERLERI.nereden,
      UCAK_SEFERLERI.nereye,
      UCAK_SEFERLERI.kalkis_iata,
      UCAK_SEFERLERI.varis_iata,
      UCAK_SEFERLERI.tarih,
      UCAK_SEFERLERI.kalkis_saati,
      UCAK_SEFERLERI.varis_saati,
      UCAK_SEFERLERI.sure,
      UCAK_SEFERLERI.havalimani,
      HAVAYOLU_FIRMALARI.firma_adi AS havayolu_adi
    FROM REZERVASYONLAR
    INNER JOIN UCAK_SEFERLERI ON REZERVASYONLAR.ucus_id = UCAK_SEFERLERI.id
    INNER JOIN HAVAYOLU_FIRMALARI ON UCAK_SEFERLERI.firma_id = HAVAYOLU_FIRMALARI.id
  `;
  let params = [];

  if (aramaFiltresi.trim() !== '') {
    query += ` WHERE REZERVASYONLAR.pnr_kodu LIKE ? OR REZERVASYONLAR.ad_soyad LIKE ?`;
    params.push(`%${aramaFiltresi.trim()}%`, `%${aramaFiltresi.trim()}%`);
  }
  query += ` ORDER BY REZERVASYONLAR.id DESC`;

  const liste = db.getAllSync(query, params);
  const ozet = db.getFirstSync(
    'SELECT COUNT(*) AS adet, COALESCE(SUM(odenen_tutar), 0) AS toplam FROM REZERVASYONLAR'
  );

  return {
    liste,
    istatistik: { toplamBilet: ozet.adet, toplamHarcama: ozet.toplam },
  };
};

export const checkinGuncelleDB = (rezId, kapiNo) => {
  db.runSync(
    'UPDATE REZERVASYONLAR SET checkin_durumu = 1, kapi_no = ? WHERE id = ?',
    [kapiNo, rezId]
  );
};

export const biletSilDB = (rezId) => {
  db.runSync('DELETE FROM REZERVASYONLAR WHERE id = ?', [rezId]);
};