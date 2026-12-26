// Tostçu Nuri: Dükkânı Büyüt
// Nuri'yi koştur: tost yap, götür, parayı topla, yeşil alanlara girip dükkânı büyüt.
'use strict';

/* ---------- AYARLAR (dengeyi buradan değiştir) ---------- */
const FIYAT = { tost: 8, ayran: 5, sucuk: 14, balik: 24, limon: 15, midye: 32, kahve: 55, kek: 40, cay: 28, turk: 55, gozleme: 85, soguk: 110, sac: 95, sakal: 70, fon: 85, boya: 150, cilt: 200, bakim: 210, tirnak: 150, hamam: 420, masaj: 240, gelin: 1200 };   // ₺
const SABIR = 48;                                // müşteri kaç saniye bekler
const YEME = 5;                                  // kaç saniyede yer
const PISME = { nuri: 1.0, usta: 1.9 };          // bir ürün kaç saniyede hazır olur
const YIGIN = 8;                                 // tezgâhta en fazla kaç ürün birikir
const TUVALET_UCRETI = { 1: 6, 2: 18, 3: 30, 4: 15 };
const PAKET = { sure: 75, ara: 28, hak: 3, odul: 200 };  // paket kaç saniyede yetişmeli, siparişler arası, gerçek günde kaç sipariş (bütün dükkânlarda toplam), seviye başına ödül
const OZEL = { sure: 60, garson: 20, hayran: 40, unlu: .6, gurme: 7, tekrar: 3, hizli: 20 };   // ünlü ve gurme kaç saniye bekler, son kaç saniyede garson devreye girer, hayranlar kaç saniye doldurur, ünlünün gelme ihtimali (günlük), gurme kaç günde bir, düşük puandan kaç gün sonra tekrar, en az kaç saniye kala servis hızlı sayılır
const COP = .14;                                 // yemeğini bitiren müşteri ne sıklıkla çöp atar
const LEKE = .16;                                // ne sıklıkla yere bir şey döker
const KASA = { x: 1.9, z: 4.7, nuri: .35, kasiyer: .95, sabir: 14, enCok: 10 };   // yeri, bir hesabı kaç saniyede alırlar, bahşiş kaç saniye sonra azalır, en uzun sıra

const GUN = { ac: 540, kapa: 1440, hiz: 3 };       // dakika olarak 09:00 ve 24:00; hiz: bir saniyede kaç oyun dakikası geçer
const YOGUN = s => s < 11 ? 1.25 : s < 14 ? .75 : s < 17.5 ? 1.15 : s < 21 ? .75 : 1.3;   // saate göre müşteri aralığı (küçükse kalabalık)
const SEVIYE_PUAN = s => 5 * s * (s - 1);          // o seviyeye kaç puanda gelinir (müşteri 1, paket 4 puan)
const SEVIYE_ODUL = s => 15 * s;                 // seviye atlayınca verilen ₺

// 'seviye' yazan açılım o seviyeye gelmeden alınamaz.
// Açılımlar sırayla gelir. Aynı anda ilk ikisi yerde görünür.
// 'gerek' yazan açılım, o bölüm açılmadan görünmez.
// 'bekle' yazan açılımın gerekleri tamamlanmadan ondan sonrakiler de görünmez.
const ACILIMLAR = { 1: [
  { id: 'masa2', ad: 'Masa', fiyat: 30, x: 4.3, z: -.1, soz: 'Yeni masa geldi!' },
  { id: 'masa3', ad: 'Masa', fiyat: 60, x: -4.3, z: 3.7, soz: 'Dükkân doluyor!' },
  { id: 'garson1', ad: 'Garson al', fiyat: 120, x: 2.2, z: 0.6, soz: 'Garson işe başladı!' },
  { id: 'masa4', ad: 'Masa', fiyat: 180, x: 4.3, z: 3.7, soz: 'Oturacak yer çoğaldı!' },
  { id: 'kasiyer', ad: 'Kasiyer al', fiyat: 240, x: -2.4, z: 5, soz: 'Kasa artık kasiyere emanet!' },
  { id: 'tuvalet', ad: 'Tuvalet', fiyat: 320, x: -5.9, z: 1.8, soz: 'Tuvalet açıldı! Girişi 6 ₺' },
  { id: 'usta1', ad: 'Usta al', fiyat: 420, x: -4.9, z: -3.4, soz: 'Tostlar artık ustada!' },
  { id: 'ayran', ad: 'Ayran tezgâhı', fiyat: 550, x: 0, z: -3, soz: 'Ayran çıktı! Köpüklü.' },
  { id: 'usta2', gerek: 'ayran', ad: 'Ayrancı al', fiyat: 700, x: 2.3, z: -3.4, soz: 'Ayranı artık usta yapıyor!' },
  { id: 'arka', ad: 'Arka salon', fiyat: 650, x: 4.6, z: -0.9, soz: 'Arka salon açıldı, dükkân derinleşti!' },
  { id: 'garson2', gerek: 'arka', ad: 'Garson al', fiyat: 800, x: 2.2, z: 0.6, soz: 'İkinci garson geldi!' },
  { id: 'arkaA', gerek: 'arka', ad: 'Masa', fiyat: 800, soz: 'Arka salona ilk masa!' },
  { id: 'arkaB', gerek: 'arka', ad: 'Masa', fiyat: 900, soz: 'Arka salon doluyor!' },
  { id: 'arkaC', gerek: 'arka', ad: 'Masa', fiyat: 1000, soz: 'Arkada bir masa daha!' },
  { id: 'arkaD', gerek: 'arka', ad: 'Masa', fiyat: 1100, soz: 'Arkada yer kalmıyor!' },
  { id: 'arkaE', gerek: 'arka', ad: 'Masa', fiyat: 1200, soz: 'Arka salon tamam!' },
  { id: 'salon', gerek: ['arkaA', 'arkaB', 'arkaC', 'arkaD', 'arkaE'], bekle: true, ad: 'Yan salon', fiyat: 1300, x: 6.1, z: 1.8, soz: 'Duvarı yıktık, salon büyüdü!' },
  { id: 'salonA', gerek: 'salon', ad: 'Masa', fiyat: 1500, soz: 'Yan salona ilk masa!' },
  { id: 'salonB', gerek: 'salon', ad: 'Masa', fiyat: 1600, soz: 'Yan salon doluyor!' },
  { id: 'salonC', gerek: 'salon', ad: 'Masa', fiyat: 1700, soz: 'Yan salon tamam!' },
  { id: 'sube', ad: 'Sahil dükkânı', seviye: 10, fiyat: 2500, x: 3.4, z: 13.4, soz: 'Balık Ekmek Nuri açıldı! Haritaya bak.' },
  { id: 'temizlikci', ad: 'Temizlikçi al', fiyat: 1700, x: 2.3, z: -3.4, soz: 'Temizlikçi geldi, yerler pırıl pırıl!' },
  { id: 'bahce', ad: 'Bahçe', fiyat: 2000, x: 0, z: 4.9, soz: 'Bahçe açıldı. Bunlar... penguen mi?' },
  { id: 'garson3', ad: 'Garson al', fiyat: 2800, x: 2.2, z: 0.6, soz: 'Üçüncü garson da geldi, rahatladık!' },
  { id: 'bahceA', gerek: 'bahce', ad: 'Masa', fiyat: 2000, soz: 'Bahçede ilk masa!' },
  { id: 'bahceB', gerek: 'bahce', ad: 'Masa', fiyat: 2000, soz: 'Ağaç gölgesi, tost, ayran!' },
  { id: 'bahceC', gerek: 'bahce', ad: 'Masa', fiyat: 2000, soz: 'Bahçe kalabalıklaşıyor!' },
  { id: 'bahceD', gerek: 'bahce', ad: 'Masa', fiyat: 2000, soz: 'Bahçe mahallenin gözdesi oldu!' },
  { id: 'garson4', ad: 'Garson al', fiyat: 4000, x: 2.2, z: 0.6, soz: 'Dördüncü garson, kadro tamam!' },
  { id: 'paket', ad: 'Paket servis', seviye: 10, fiyat: 4800, x: -3.4, z: 13.4, soz: 'Kurye geldi! Telefon susmayacak.' },
  { id: 'buyuk', gerek: 'salon', ad: 'Büyük salon', fiyat: 10000, x: 13, z: -3.7, soz: 'Büyük salon açıldı, düğün bile yaparız!' },
  { id: 'buyukA', gerek: 'buyuk', ad: 'Masa', fiyat: 8000, soz: 'Büyük salona ilk masa!' },
  { id: 'buyukB', gerek: 'buyuk', ad: 'Masa', fiyat: 8000, soz: 'Büyük salon canlandı!' },
  { id: 'garson6', gerek: 'buyuk', ad: 'Garson al', fiyat: 12000, x: 2.2, z: 0.6, soz: 'Altıncı garson da koşuyor!' },
  { id: 'yuvarlak', gerek: ['buyuk', 'arka'], ad: 'Yuvarlak tezgâh', fiyat: 20000, x: 6.1, z: -6.6, soz: 'Yuvarlak tezgâh dört salonun ortasında!' },
  { id: 'izgara', gerek: 'yuvarlak', ad: 'Sucuk ızgarası', fiyat: 25000, x: 7.1, z: -1.1, soz: 'Sucuk ızgarası yandı, koku mahalleyi sardı!' },
  { id: 'usta3', gerek: 'izgara', ad: 'Sucukçu al', fiyat: 30000, x: 7.1, z: -1.1, soz: 'Sucuk ekmek artık ustasında!' },
  { id: 'garson7', gerek: 'yuvarlak', ad: 'Garson al', fiyat: 35000, x: 2.2, z: 0.6, soz: 'Yedinci garson geldi, kimse beklemeyecek!' },
  { id: 'tezgah2', gerek: 'buyuk', ad: 'İkinci tost tezgâhı', fiyat: 13000, x: 10.6, z: -13.6, soz: 'Büyük salonun kendi ustası oldu!' },
  { id: 'buyukC', gerek: 'buyuk', ad: 'Masa', fiyat: 8000, soz: 'Düğün masası gibi!' },
  { id: 'buyukD', gerek: 'buyuk', ad: 'Masa', fiyat: 8000, soz: 'Yer yok diyen kalmadı!' },
  { id: 'ayran2', gerek: 'buyuk', ad: 'İkinci ayran tezgâhı', fiyat: 16000, x: 17.8, z: -13.6, soz: 'Büyük salonda da ayran köpürüyor!' },
  { id: 'buyukE', gerek: 'buyuk', ad: 'Masa', fiyat: 8000, soz: 'Bir masa daha!' },
  { id: 'buyukF', gerek: 'buyuk', ad: 'Masa', fiyat: 8000, soz: 'Büyük salon da doldu!' },
  { id: 'garson5', gerek: 'buyuk', ad: 'Garson al', fiyat: 23000, x: 2.2, z: 0.6, soz: 'Beşinci garson büyük salona bakar!' },
], 2: [
  { id: 'masa2', ad: 'Masa', fiyat: 800, x: -4.3, z: -.1, soz: 'Deniz gören masa!' },
  { id: 'masa3', ad: 'Masa', fiyat: 1000, x: 4.3, z: 3.7, soz: 'Sahil doluyor!' },
  { id: 'garson1', ad: 'Garson al', fiyat: 1400, x: 0, z: -1.2, soz: 'Sahilin garsonu geldi!' },
  { id: 'masa4', ad: 'Masa', fiyat: 1800, x: -4.3, z: 3.7, soz: 'Yer kalmadı neredeyse!' },
  { id: 'kasiyer', ad: 'Kasiyer al', fiyat: 2300, x: -2.4, z: 5, soz: 'Sahil kasası da emin ellerde!' },
  { id: 'usta1', ad: 'Balıkçı al', fiyat: 3000, x: 5, z: -2.4, soz: 'Balık ekmek ustaya emanet!' },
  { id: 'limon', ad: 'Limonata', fiyat: 3800, x: -2.2, z: -2.3, soz: 'Buz gibi limonata!' },
  { id: 'usta2', gerek: 'limon', ad: 'Limonatacı', fiyat: 4700, x: -5, z: -2.4, soz: 'Limonları o sıkıyor!' },
  { id: 'tuvalet', ad: 'Tuvalet', fiyat: 5800, x: -5.9, z: 1.8, soz: 'Sahil fiyatı: girişi 18 ₺' },
  { id: 'temizlikci', ad: 'Temizlikçi al', fiyat: 7000, x: 0, z: 1.4, soz: 'Sahilin kumunu o süpürecek!' },
  { id: 'arka', gerek: 'tuvalet', ad: 'Arka platform', fiyat: 8000, x: -6.1, z: -2, soz: 'Arka platform açıldı! Manzaralı masa %30 fazla öder' },
  { id: 'arkaA', gerek: 'arka', ad: 'Masa', fiyat: 6000, soz: 'Denizin üstünde ilk masa!' },
  { id: 'arkaB', gerek: 'arka', ad: 'Masa', fiyat: 6000, soz: 'Dalga sesiyle balık ekmek!' },
  { id: 'salon', ad: 'İskele', fiyat: 9000, x: 6.1, z: 1.8, soz: 'İskele açıldı, denizin üstündeyiz!' },
  { id: 'salonA', gerek: 'salon', ad: 'Masa', fiyat: 10000, soz: 'İskelede ilk masa!' },
  { id: 'garson2', ad: 'Garson al', fiyat: 13000, x: 0, z: -1.2, soz: 'İkinci garson da sahilde!' },
  { id: 'salonB', gerek: 'salon', ad: 'Masa', fiyat: 10000, soz: 'Ayaklar suda, balık elde!' },
  { id: 'arkaC', gerek: 'arka', ad: 'Masa', fiyat: 8000, soz: 'Köşedeki en sakin masa!' },
  { id: 'garson4', gerek: 'arka', ad: 'Garson al', fiyat: 17000, x: 0, z: -1.2, soz: 'Dördüncü garson platforma koşuyor!' },
  { id: 'arkaD', gerek: 'arka', ad: 'Masa', fiyat: 8000, soz: 'Platform doluyor!' },
  { id: 'garson3', ad: 'Garson al', fiyat: 15000, x: 0, z: -1.2, soz: 'Üçüncü garson, sahil uçuyor!' },
  { id: 'salonC', gerek: 'salon', ad: 'Masa', fiyat: 10000, soz: 'İskele doldu!' },
  { id: 'arkaE', gerek: 'arka', ad: 'Masa', fiyat: 8000, soz: 'Ufka karşı bir masa daha!' },
  { id: 'arkaF', gerek: 'arka', ad: 'Masa', fiyat: 8000, soz: 'Arka platform tamam!' },
  { id: 'uzun', gerek: ['arka', 'salon'], ad: 'Uzun iskele', fiyat: 18000, x: 5.7, z: -10.9, soz: 'Uzun iskele iki yanı bağladı, tur atabilirsin!' },
  { id: 'uzunA', gerek: 'uzun', ad: 'Masa', fiyat: 9000, soz: 'Olta atıp balık ekmek yiyorlar!' },
  { id: 'garson5', gerek: 'uzun', ad: 'Garson al', fiyat: 22000, x: 0, z: -1.2, soz: 'Beşinci garson! Bölgeler yeniden dağıtıldı' },
  { id: 'midye', gerek: 'uzun', ad: 'Midye kayığı', fiyat: 24000, x: 17.35, z: -2.5, soz: 'Midye kayığı yanaştı, limonlar hazır!' },
  { id: 'usta3', gerek: 'midye', ad: 'Midyeci al', fiyat: 26000, x: 17.35, z: -2.5, soz: 'Midyeleri artık midyeci dolduruyor!' },
  { id: 'uzunB', gerek: 'uzun', ad: 'Masa', fiyat: 9000, soz: 'Uzun iskele de doldu!' },
  { id: 'yuzen', gerek: 'uzun', ad: 'Yüzen salon', fiyat: 38000, x: 11.25, z: -9, soz: 'Yüzen salon yanaşıyor, herkes güverteye!' },
  { id: 'yuzenA', gerek: 'yuzen', ad: 'Masa', fiyat: 11000, soz: 'Güvertede ilk masa!' },
  { id: 'garson6', gerek: 'yuzen', ad: 'Garson al', fiyat: 28000, x: 0, z: -1.2, soz: 'Altıncı garson güverteye çıktı!' },
  { id: 'yuzenB', gerek: 'yuzen', ad: 'Masa', fiyat: 11000, soz: 'Yelkenin altı da doldu!' },
  { id: 'yuzenC', gerek: 'yuzen', ad: 'Masa', fiyat: 11000, soz: 'Kaptanın masası, güverte tamam!' },
  { id: 'bahce', ad: 'Kumsal', fiyat: 16000, x: 0, z: 4.9, soz: 'Kumsal açıldı. Martılar balığı kokladı!' },
  { id: 'bahceA', gerek: 'bahce', ad: 'Masa', fiyat: 12000, soz: 'Kumda ilk masa!' },
  { id: 'bahceB', gerek: 'bahce', ad: 'Masa', fiyat: 12000, soz: 'Ayakkabıları çıkarın!' },
  { id: 'paket', ad: 'Paket servis', fiyat: 20000, x: -3.4, z: 13.4, soz: 'Kurye denizden gidiyor!' },
  { id: 'bahceC', gerek: 'bahce', ad: 'Masa', fiyat: 12000, soz: 'Şezlong kapmaca başladı!' },
  { id: 'bahceD', gerek: 'bahce', ad: 'Masa', fiyat: 12000, soz: 'Kumsal tıklım tıklım!' },
  { id: 'fener', gerek: ['yuzen', 'midye'], ad: 'Fener meydanı', fiyat: 55000, x: 13.7, z: -8.7, soz: 'Fener yandı, meydan açıldı!' },
  { id: 'fenerA', gerek: 'fener', ad: 'Masa', fiyat: 14000, soz: 'Fenerin dibinde ilk masa!' },
  { id: 'balik2', gerek: 'fener', ad: 'Balık tezgâhı', fiyat: 40000, x: 27.2, z: -5.2, soz: 'Meydanın kendi balıkçısı geldi!' },
  { id: 'garson7', gerek: 'fener', ad: 'Garson al', fiyat: 34000, x: 0, z: -1.2, soz: 'Yedinci garson meydana koşuyor!' },
  { id: 'fenerB', gerek: 'fener', ad: 'Masa', fiyat: 14000, soz: 'Meydan şenlendi!' },
  { id: 'fenerC', gerek: 'fener', ad: 'Masa', fiyat: 14000, soz: 'Fener meydanı tamam!' },
], 3: [
  { id: 'masa2', ad: 'Masa', fiyat: 8000, soz: 'Köşe masa, priz de var!' },
  { id: 'masa3', ad: 'Masa', fiyat: 9000, soz: 'Kafe doluyor!' },
  { id: 'garson1', ad: 'Garson al', fiyat: 12000, x: -2.2, z: 0.7, soz: 'Garson bardakları taşıyor!' },
  { id: 'kasiyer', ad: 'Kasiyer al', fiyat: 14000, x: -2.4, z: 5, soz: 'Siparişleri artık kasiyer alıyor!' },
  { id: 'masa4', ad: 'Masa', fiyat: 13000, soz: 'Laptopçular geldi!' },
  { id: 'usta1', ad: 'Barista al', fiyat: 18000, x: -3.6, z: -2.4, soz: 'Barista kalp bile çiziyor!' },
  { id: 'kek', ad: 'Pasta vitrini', fiyat: 22000, x: 1.3, z: -1.4, soz: 'Kahvenin yanına pasta!' },
  { id: 'usta2', gerek: 'kek', ad: 'Pastacı al', fiyat: 26000, x: 3.6, z: -2.4, soz: 'Pastalar taze taze!' },
  { id: 'tuvalet', ad: 'Tuvalet', fiyat: 30000, x: -5.9, z: 1.8, soz: 'Kafede tuvalet 30 ₺' },
  { id: 'temizlikci', ad: 'Temizlikçi al', fiyat: 34000, x: -2.2, z: 2.9, soz: 'Nuri Coffee pırıl pırıl!' },
  { id: 'salon', ad: 'Kitap salonu', fiyat: 38000, x: 6.1, z: 1.8, soz: 'Sessiz olun, çalışan var!' },
  { id: 'salonA', gerek: 'salon', ad: 'Masa', fiyat: 18000, soz: 'Çalışma masası!' },
  { id: 'garson2', ad: 'Garson al', fiyat: 42000, x: -2.2, z: 0.7, soz: 'İkinci garson da geldi!' },
  { id: 'salonB', gerek: 'salon', ad: 'Masa', fiyat: 18000, soz: 'Bir laptop daha!' },
  { id: 'salonC', gerek: 'salon', ad: 'Masa', fiyat: 18000, soz: 'Kitap salonu doldu!' },
  { id: 'bahce', ad: 'Teras', fiyat: 48000, x: 0, z: 4.9, soz: 'Teras açıldı, manzara sokak!' },
  { id: 'bahceA', gerek: 'bahce', ad: 'Masa', fiyat: 20000, soz: 'Terasta ilk masa!' },
  { id: 'bahceB', gerek: 'bahce', ad: 'Masa', fiyat: 20000, soz: 'Güneşte kahve keyfi!' },
  { id: 'garson3', ad: 'Garson al', fiyat: 55000, x: -2.2, z: 0.7, soz: 'Üçüncü garson, kafe uçuyor!' },
  { id: 'bahceC', gerek: 'bahce', ad: 'Masa', fiyat: 20000, soz: 'Teras kalabalık!' },
  { id: 'bahceD', gerek: 'bahce', ad: 'Masa', fiyat: 20000, soz: 'Teras da doldu!' },
  // arka taraf: bitkili cam salon, camın önünde uzun bar
  { id: 'cam', ad: 'Cam salon', fiyat: 70000, x: 5, z: -3.3, soz: 'Cam salon açıldı, her yer yeşil!' },
  { id: 'camA', gerek: 'cam', ad: 'Uzun bar', fiyat: 30000, soz: 'Cam kenarında ilk tabureler!' },
  { id: 'camB', gerek: 'cam', ad: 'Uzun bar', fiyat: 30000, soz: 'Bar uzuyor!' },
  { id: 'garson4', gerek: 'cam', ad: 'Garson al', fiyat: 60000, x: -2.2, z: 0.7, soz: 'Cam salona da garson yetişiyor!' },
  { id: 'camC', gerek: 'cam', ad: 'Uzun bar', fiyat: 30000, soz: 'Manzaraya karşı kahve!' },
  { id: 'camD', gerek: 'cam', ad: 'Uzun bar', fiyat: 30000, soz: 'Bar boydan boya tamam!' },
  { id: 'soguk', gerek: 'cam', ad: 'Soğuk bar', fiyat: 80000, x: 0, z: -6.7, soz: 'Milkshake zamanı!' },
  { id: 'usta3', gerek: 'soguk', ad: 'Soğuk barcı al', fiyat: 65000, x: 0, z: -6.7, soz: 'Blender hiç susmayacak!' },
  // sağ arka: basamakla çıkılan yüksek teras
  { id: 'teras', gerek: 'cam', ad: 'Üst teras', fiyat: 110000, x: 5.5, z: -9.2, soz: 'Üst teras açıldı, ışıklar yandı!' },
  { id: 'terasA', gerek: 'teras', ad: 'Koltuk takımı', fiyat: 38000, soz: 'Yayılın, burası keyif yeri!' },
  { id: 'terasB', gerek: 'teras', ad: 'Koltuk takımı', fiyat: 38000, soz: 'Teras şenleniyor!' },
  { id: 'garson5', gerek: 'teras', ad: 'Garson al', fiyat: 70000, x: -2.2, z: 0.7, soz: 'Merdivenleri koşarak çıkıyor!' },
  { id: 'terasC', gerek: 'teras', ad: 'Koltuk takımı', fiyat: 38000, soz: 'En güzel köşe kapıldı!' },
  { id: 'garson6', gerek: ['teras', 'garson5'], ad: 'Garson al', fiyat: 75000, x: -2.2, z: 0.7, soz: 'Altıncı garson, tepsiler havada!' },
  { id: 'terasD', gerek: 'teras', ad: 'Koltuk takımı', fiyat: 38000, soz: 'Üst teras doldu!' },
  // sol arka: kahvenin kavrulduğu oda, dört kişilik tadım masaları
  { id: 'kavurma', gerek: 'cam', ad: 'Kavurma odası', fiyat: 140000, x: -5.5, z: -9.2, soz: 'Mis gibi kahve kokusu!' },
  { id: 'tadimA', gerek: 'kavurma', ad: 'Tadım masası', fiyat: 45000, soz: 'Bu kahvede çikolata tadı var!' },
  { id: 'garson7', gerek: ['kavurma', 'garson6'], ad: 'Garson al', fiyat: 80000, x: -2.2, z: 0.7, soz: 'Yedinci garson geldi, kahveler soğumayacak!' },
  { id: 'tadimB', gerek: 'kavurma', ad: 'Tadım masası', fiyat: 45000, soz: 'Tadım odası tamam!' },
], 4: [
  { id: 'masa2', ad: 'Masa', fiyat: 8000, soz: 'Bir okey masası daha!' },
  { id: 'garson1', ad: 'Çaycı al', fiyat: 12000, x: 0, z: -1.2, soz: 'Çaycı askıyı kaptı!' },
  { id: 'masa3', ad: 'Masa', fiyat: 11000, soz: 'Dayılar toplanıyor!' },
  { id: 'usta1', ad: 'Ocakçı al', fiyat: 16000, x: 0.3, z: -3.5, soz: 'Çay demlendi, tavşan kanı!' },
  { id: 'masa4', ad: 'Masa', fiyat: 14000, soz: 'Taşlar şıkır şıkır!' },
  { id: 'kasiyer', ad: 'Kasiyer al', fiyat: 18000, x: -2.4, z: 5, soz: 'Kaybeden hesabı ona öder!' },
  { id: 'turk', ad: 'Kahve ocağı', fiyat: 22000, x: 5.2, z: -3, soz: 'Bol köpüklü Türk kahvesi!' },
  { id: 'usta2', gerek: 'turk', ad: 'Kahveci al', fiyat: 26000, x: 0.3, z: -3.5, soz: 'Köpüğü kaçırmaz!' },
  { id: 'garson2', ad: 'Çaycı al', fiyat: 30000, x: 0, z: -1.2, soz: 'İkinci çaycı da koşuyor!' },
  { id: 'tuvalet', ad: 'Tuvalet', fiyat: 33000, x: -5.9, z: 1.8, soz: 'Kahvede tuvalet 15 ₺' },
  { id: 'temizlikci', ad: 'Temizlikçi al', fiyat: 36000, x: -2.6, z: -2.6, soz: 'Kahve hiç bu kadar temiz olmamıştı!' },
  { id: 'salon', ad: 'Arka oda', fiyat: 40000, x: 6.1, z: 1.8, soz: 'Turnuva odası açıldı!' },
  { id: 'salonA', gerek: 'salon', ad: 'Masa', fiyat: 20000, soz: 'Turnuva başlasın!' },
  { id: 'garson3', ad: 'Çaycı al', fiyat: 46000, x: 0, z: -1.2, soz: 'Üçüncü çaycı, bardak boş kalmaz!' },
  { id: 'salonB', gerek: 'salon', ad: 'Masa', fiyat: 20000, soz: 'Dayılar iddialı!' },
  { id: 'salonC', gerek: 'salon', ad: 'Masa', fiyat: 20000, soz: 'Arka oda doldu!' },
  { id: 'bahce', ad: 'Asma altı', fiyat: 50000, x: 0, z: 4.9, soz: 'Asma altında okey!' },
  { id: 'bahceA', gerek: 'bahce', ad: 'Masa', fiyat: 24000, soz: 'Gölgede ilk masa!' },
  { id: 'bahceB', gerek: 'bahce', ad: 'Masa', fiyat: 24000, soz: 'Bütün dayılar burada!' },
  // arka taraf: çınar altı avlu, iki kişilik tavla masaları
  { id: 'avlu', ad: 'Çınarlı avlu', fiyat: 60000, x: -1.5, z: -3.4, soz: 'Arkada koca bir çınar varmış!' },
  { id: 'avluA', gerek: 'avlu', ad: 'Tavla masası', fiyat: 26000, soz: 'At zarı!' },
  { id: 'avluB', gerek: 'avlu', ad: 'Tavla masası', fiyat: 26000, soz: 'Şeş beş!' },
  { id: 'garson4', gerek: 'avlu', ad: 'Çaycı al', fiyat: 55000, x: 0, z: -1.2, soz: 'Avlunun da çaycısı oldu!' },
  { id: 'avluC', gerek: 'avlu', ad: 'Tavla masası', fiyat: 26000, soz: 'Dü şeş!' },
  { id: 'avluD', gerek: 'avlu', ad: 'Tavla masası', fiyat: 26000, soz: 'Kapıyı aldım!' },
  { id: 'avluE', gerek: 'avlu', ad: 'Tavla masası', fiyat: 26000, soz: 'Avlu doldu taştı!' },
  { id: 'gozleme', gerek: 'avlu', ad: 'Gözleme sacı', fiyat: 70000, x: 4.3, z: -12.9, soz: 'Sac kızdı, gözleme başladı!' },
  { id: 'usta3', gerek: 'gozleme', ad: 'Gözlemeci al', fiyat: 60000, x: 4.3, z: -12.9, soz: 'Gözlemeleri artık gözlemeci açıyor!' },
  { id: 'cardak', gerek: 'avlu', ad: 'Çardak', fiyat: 90000, x: -9.7, z: -9, soz: 'Çardak kuruldu, minderler serildi!' },
  { id: 'cardakA', gerek: 'cardak', ad: 'Yer sofrası', fiyat: 32000, soz: 'Ayakkabılar kapıda kalsın!' },
  { id: 'garson5', gerek: 'cardak', ad: 'Çaycı al', fiyat: 65000, x: 0, z: -1.2, soz: 'Çardağa da çaycı yetişti!' },
  { id: 'cardakB', gerek: 'cardak', ad: 'Yer sofrası', fiyat: 32000, soz: 'Bağdaş kurup oturdular!' },
  { id: 'cardakC', gerek: 'cardak', ad: 'Yer sofrası', fiyat: 32000, soz: 'Çardakta yer kalmadı!' },
  { id: 'turnuva', gerek: ['avlu', 'salon'], ad: 'Turnuva odası', fiyat: 120000, x: 5.9, z: -9.6, soz: 'Büyük okey turnuvası başlıyor!' },
  { id: 'turnuvaA', gerek: 'turnuva', ad: 'Turnuva masası', fiyat: 40000, soz: 'Yarı final masası hazır!' },
  { id: 'turnuvaB', gerek: 'turnuva', ad: 'Turnuva masası', fiyat: 40000, soz: 'Final masası kuruldu!' },
], 5: [
  { id: 'koltuk2', ad: 'Koltuk', fiyat: 12000, x: 0.3, z: -1.6, soz: 'İkinci koltuk da doldu!' },
  { id: 'usta1', ad: 'Usta al', fiyat: 18000, x: -1.9, z: 1.3, soz: 'Usta makası kaptı!' },
  { id: 'koltuk3', ad: 'Koltuk', fiyat: 21000, x: 3, z: -1.6, soz: 'Bir koltuk daha!' },
  { id: 'kasiyer', ad: 'Kasiyer al', fiyat: 26000, x: -1.6, z: 3.9, soz: 'Hesabı artık kasiyer alıyor!' },
  { id: 'usta2', ad: 'Usta al', fiyat: 33000, x: -1.9, z: 1.3, soz: 'Fön ustası geldi!' },
  { id: 'koltuk4', ad: 'Koltuk', fiyat: 38000, x: 5.7, z: -1.6, soz: 'Dört koltuk birden!' },
  { id: 'usta3', ad: 'Usta al', fiyat: 48000, x: -1.9, z: 1.3, soz: 'Boya ustası geldi, kadro tamam!' },
  { id: 'cirak', ad: 'Çırak al', fiyat: 54000, x: -5.4, z: -1.3, soz: 'Çırak ikramları dağıtıyor!' },
  { id: 'temizlikci', ad: 'Temizlikçi al', fiyat: 63000, x: -1.9, z: 1.3, soz: 'Yerde tek tel saç kalmaz!' },
  { id: 'cilt', ad: 'Cilt bakımı odası', fiyat: 90000, x: -5.9, z: 0.6, soz: 'Maskeler hazır, salatalıklar taze!' },
  { id: 'masaj', ad: 'Masaj odası', fiyat: 120000, x: 5.9, z: 3.2, soz: 'Kulunçlar gitsin!' },
  { id: 'gelin', ad: 'Gelin odası', fiyat: 165000, x: 5.9, z: -1.8, soz: 'İlk gelinin yolda!' },
  { id: 'bekle', gerek: 'cilt', ad: 'Bekleme köşesi', fiyat: 60000, x: -5.2, z: 0.9, soz: 'Balıklara bakarken zaman uçar!' },
  { id: 'cirak2', gerek: 'cirak', ad: 'Çırak al', fiyat: 70000, x: -4.6, z: -1.2, soz: 'İkinci çırak da tepsiyi kaptı!' },
  { id: 'cilt2', gerek: 'cilt', ad: 'Cilt bakımı yatağı', fiyat: 70000, x: -8.1, z: 0.8, soz: 'Oda büyüdü, ikinci yatak hazır!' },
  // arka: buharlı bakım koltukları
  { id: 'bakim', gerek: 'gelin', ad: 'Saç bakım salonu', fiyat: 90000, x: 1.6, z: 0.6, soz: 'Arka salon açıldı!' },
  { id: 'bakimA', gerek: 'bakim', ad: 'Bakım koltuğu', fiyat: 35000, x: -4, z: -10.6, soz: 'Saçlar buhar banyosunda!' },
  { id: 'usta4', gerek: 'bakim', ad: 'Bakım ustası al', fiyat: 60000, x: -2.6, z: -7.2, soz: 'Maskeyi o sürer, buharı o açar!' },
  { id: 'bakimB', gerek: 'bakim', ad: 'Bakım koltuğu', fiyat: 35000, x: 0, z: -10.6, soz: 'İpek gibi saçlar!' },
  { id: 'bakimC', gerek: 'bakim', ad: 'Bakım koltuğu', fiyat: 35000, x: 4, z: -10.6, soz: 'Üç buhar birden!' },
  // sağ arka: uzun masada manikür
  { id: 'tirnak', gerek: 'bakim', ad: 'Tırnak stüdyosu', fiyat: 110000, x: 5.6, z: -8.6, soz: 'Ojeler rafa dizildi!' },
  { id: 'tirnakA', gerek: 'tirnak', ad: 'Manikür yeri', fiyat: 30000, x: 8.85, z: -8.6, soz: 'Hangi renk olsun?' },
  { id: 'usta5', gerek: 'tirnak', ad: 'Manikürcü al', fiyat: 65000, x: 8.4, z: -6.6, soz: 'Törpü elinde, hazır!' },
  { id: 'tirnakB', gerek: 'tirnak', ad: 'Manikür yeri', fiyat: 30000, x: 10.6, z: -8.6, soz: 'Bir masa daha!' },
  { id: 'tirnakC', gerek: 'tirnak', ad: 'Manikür yeri', fiyat: 30000, x: 12.35, z: -8.6, soz: 'Dedikodu koyulaşıyor!' },
  { id: 'tirnakD', gerek: 'tirnak', ad: 'Manikür yeri', fiyat: 30000, x: 14.1, z: -8.6, soz: 'Masa boydan boya dolu!' },
  // sol arka: göbek taşı
  { id: 'hamam', gerek: 'bakim', ad: 'Hamam', fiyat: 160000, x: -5.6, z: -8.6, soz: 'Hamam kızdı, buyurun!' },
  { id: 'hamamA', gerek: 'hamam', ad: 'Kese yeri', fiyat: 50000, x: -11.6, z: -6.6, soz: 'Keseci köpüğü hazırladı!' },
  { id: 'hamamB', gerek: 'hamam', ad: 'Kese yeri', fiyat: 50000, x: -9.4, z: -6.6, soz: 'Göbek taşı doldu!' },
] };
// Bu işletmeleri oyuncu seçerek açar. Kuaför ilk seçimde çıkmaz.
const ISLETME = { seviye: [25, 35, 45], fiyat: [40000, 100000, 200000], kuafor: [0, 150000, 250000], no: [3, 4, 5] };
const ARKA5 = { z: -14, kapi: [-10.4, -8] }, TIRNAK_X = { A: 9.6, B: 11.1, C: 12.6, D: 14.1 };   // kuaförün arka bölümleri ve yan odalara geçiş
const KUAFOR = { sabir: 45, ikram: 10, usta: 1.5, gelin: [34, 52], ara: 55 };   // bekleme sabrı, her ikramın eklediği saniye, usta Nuri'den kaç kat yavaş, gelinin süresi, gelinler arası
const HIZMET = { sac: 9, sakal: 6, fon: 7, boya: 13, cilt: 15, bakim: 14, tirnak: 7, hamam: 24, masaj: 18, gelin: 40 };   // Nuri tek başına kaç saniyede bitirir
const KAFE = { sabir: 35, laptop: .3, uzun: 28, kat: { cam: 1.3, teras: 1.5, tadim: 3 } };   // kasada kaç saniye bekler, laptopçu oranı, laptopçu kaç saniye oturur
const OKEY = { oyun: 80, ara: [10, 24], tavla: 55, sofra: 70, avlu: 1.6, cardak: 2, turnuva: 2.5 };        // bir el okey ve tavla kaç saniye, dayı kaç saniyede bir çay ister, çınar altında, çardakta ve turnuvada fiyat katı
// Her şubenin görünüşü ve ürünleri
const TEMALAR = {
  1: { ad: 'Tostçu Nuri', ana: 'tost', yan: 'ayran', anaX: -2.6, yanX: 0, bufe: true, fiyatArt: .4, ayna: 1, konuk: 'penguen', duvar: '#f0d9ae', ahsap: '#a5663c', tente: '#d23a30', yer: ['#f1ddb4', '#e3c48e'], salon: ['#dcb98a', '#cfa673'], bahce: '#c9b08a', gok: '#a9c98d' },
  2: { ad: 'Balık Ekmek Nuri', ana: 'balik', yan: 'limon', anaX: 2.2, yanX: -2.2, sahil: true, ayna: -1, konuk: 'marti', duvar: '#e6f3f1', ahsap: '#3f8fa0', tente: '#2f9fb0', yer: ['#e2bd88', '#d6ac74'], salon: ['#c99a63', '#b98852'], bahce: '#f3e0ac', gok: '#52b7cc' },
  3: { ad: 'Nuri Coffee', kafe: true, ana: 'kahve', yan: 'kek', anaX: -1.3, yanX: 1.3, adaZ: -2.2, ayna: 1, duvar: '#eadfce', ahsap: '#4d3a2e', tente: '#b0583a', yer: ['#dcc8a8', '#c9b08a'], salon: ['#b98f68', '#a87d57'], bahce: '#b9a78e', gok: '#a9c98d', onluk: '#4d3a2e' },
  4: { ad: 'Kahveci Nuri', okey: true, ana: 'cay', yan: 'turk', anaX: 2.6, yanX: 5.2, ayna: 1, duvar: '#dfe0c0', ahsap: '#6b4f30', tente: '#2e6b4a', yer: ['#d3bb92', '#c0a577'], salon: ['#b88f62', '#a67d52'], bahce: '#a9b887', gok: '#a9c98d', onluk: '#2e6b4a' },
  5: { ad: 'Kuaför Nuri', kuafor: true, ana: 'sac', yan: '', anaX: -2.4, yanX: 0, ayna: 1, duvar: '#f3dbe4', ahsap: '#6b3f5f', tente: '#8a3f7a', yer: ['#f6efec', '#dcc6cf'], salon: ['#cfa98a', '#c09876'], bahce: '#b9a78e', gok: '#a9c98d' },
};
// Nuri'nin kendi geliştirmeleri her yerde geçer, dükkânınkiler yalnız o dükkânda
const NURI_YUK = [
  { id: 'hiz', ad: 'Spor ayakkabı', ac: 'Nuri daha hızlı koşar' },
  { id: 'tepsi', ad: 'Büyük tepsi', ac: 'Bir seferde 2 ürün daha taşır' },
];
const HIZLANIR = 'Bütün çalışanlar hızlanır', KAZANIR = 'Her sipariş %20 fazla kazandırır', TASIR = 'Garsonlar bir seferde 2 ürün daha taşır';
const yukler = (a, b, c, tasir = TASIR, kazanir = KAZANIR) => [{ id: 'gtepsi', ad: a, ac: tasir }, { id: 'fiyat', ad: b, ac: kazanir }, { id: 'ekip', ad: c, ac: HIZLANIR }];
const DUKKAN_YUK = {
  1: yukler('Garson tepsisi', 'Bol kaşar', 'Çaylı mola', TASIR, 'Her sipariş %40 fazla kazandırır'), 2: yukler('Garson tepsisi', 'Taze balık', 'Deniz molası'), 3: yukler('Garson tepsisi', 'Özel çekirdek', 'Kahve molası'),
  4: yukler('Çaycı tepsisi', 'Demli çay', 'Okey molası', 'Çaycılar bir seferde 2 ürün daha taşır'), 5: yukler('İkram tepsisi', 'Marka şampuan', 'Usta eğitimi', 'Çırak bir seferde 2 ikram daha taşır', 'Her müşteri %20 fazla kazandırır'),
};
const YUK_KAT = { 1: 1, 2: 3, 3: 6, 4: 6, 5: 10 }, yukFiyat = (s, kat = 1) => [100, 500, 2000, 7000][s] * kat || 0;

/* ---------- KAYIT ---------- */
const NOLAR = [1, 2, 3, 4, 5];
const BOS_SUBE = () => ({ acik: [], odenen: {}, kazanc: 0, gezildi: false, yuk: { gtepsi: 0, fiyat: 0, ekip: 0 } });
const BOS_GUN = no => ({ no, saat: GUN.ac, ciro: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, musteri: 0, kizan: 0, odul: 0 });
const BOS_KAYIT = () => ({ surum: 13, isletme: [], gun: BOS_GUN(1), rekor: 0, para: 0, sube: 1, subeler: { 1: BOS_SUBE(), 2: BOS_SUBE(), 3: BOS_SUBE(), 4: BOS_SUBE(), 5: BOS_SUBE() }, yuk: { hiz: 0, tepsi: 0 }, giysi: { ...ILK_GIYSI, al: [] }, ders: 0, servis: 0, paket: 0, seviye: 1 });
let K = BOS_KAYIT();
try {
  const e = JSON.parse(localStorage.nuriDukkan || '{}'); K = { ...K, ...e, surum: e.surum || (e.yuk ? 0 : 13), seviye: e.seviye || 0, yuk: { ...K.yuk, ...e.yuk }, giysi: { ...K.giysi, ...e.giysi }, subeler: { ...K.subeler, ...e.subeler } }; K.gun.ciro = { ...BOS_GUN(1).ciro, ...K.gun.ciro };
  if (e.acik) { K.subeler[1].acik = e.acik; K.subeler[1].odenen = e.odenen || {}; delete K.acik; delete K.odenen; }   // tek şubeli eski kayıt
} catch { }
for (const [no, f] of [[1, 320], [2, 1300]]) { const s = K.subeler[no], n = (s.acik.includes('masa5') ? f : 0) + (s.odenen.masa5 || 0); s.acik = s.acik.filter(a => a !== 'masa5'); delete s.odenen.masa5; K.para += n; if (n) K.iade = (K.iade || 0) + n; }   // orta masanın yerine kasa geldi, parası iade
// ikinci usta eskiden tezgâhından önce alınabiliyor, kayıt açılmıyordu: tezgâhı varsa sırası düzelir, yoksa parası iade
for (const no of [1, 2, 3, 4]) {
  const s = K.subeler[no], u = s.acik.indexOf('usta2'), y = s.acik.indexOf(TEMALAR[no].yan); if (u < 0 || (y >= 0 && y < u)) continue;
  s.acik = s.acik.filter(a => a !== 'usta2'); if (y >= 0) s.acik.splice(s.acik.indexOf(TEMALAR[no].yan) + 1, 0, 'usta2'); else { const f = ACILIMLAR[no].find(a => a.id === 'usta2').fiyat; K.para += f; K.iadeUsta = (K.iadeUsta || 0) + f; }
}
// v13'ten önce masalar bölümle birlikte geliyordu: alınmış masalar yerinde kalır, yarım ödenen paketler iade edilir
if (K.surum !== 13) {
  for (const no of [1, 2]) { const s = K.subeler[no]; for (const [a, l] of [['salon', 'AB'], ['salon2', 'C'], ['bahce', 'AB'], ['bahce2', 'CD'], ['buyuk', 'ABC'], ['buyuk2', 'DEF']]) if (s.acik.includes(a)) s.acik.push(...[...l].map(h => a.replace('2', '') + h)); s.acik = s.acik.filter(a => !/^(salon|bahce|buyuk)2$/.test(a)); for (const a of ['salon2', 'bahce2', 'buyuk2']) { K.para += s.odenen[a] || 0; delete s.odenen[a]; } }
  K.surum = 13;
}
const subeAcik = no => no === 1 || (no === 2 ? K.subeler[1].acik.includes('sube') : K.isletme.includes(no)), ikiSube = () => subeAcik(2);
// v17'den önce geliştirmeler ortaktı: alınanlar açık olan bütün dükkânlara aynen geçer
const ESKI_YUK = 'gtepsi' in K.yuk;
for (const no of NOLAR) { const s = K.subeler[no], { gtepsi = 0, fiyat = 0, ekip = 0 } = ESKI_YUK && subeAcik(no) ? K.yuk : s.yuk || {}; s.yuk = { gtepsi, fiyat, ekip }; }
if (ESKI_YUK) { K.yuk = { hiz: K.yuk.hiz || 0, tepsi: K.yuk.tepsi || 0 }; K.profilYeni = 1; }
const digerleri = () => NOLAR.filter(no => no !== K.sube && subeAcik(no)), digeri = () => digerleri()[0];
const S = () => K.subeler[K.sube], T = () => TEMALAR[K.sube];
// masada bekleyen para ve öbür şubenin saati de kayda girer
const kaydet = () => { if (O.arka || R.silindi) return; for (const no of NOLAR) { const o = no === K.sube ? O : DUNYA[no] && DUNYA[no].O; if (o) K.subeler[no].masada = masadaki(o); } try { localStorage.nuriDukkan = JSON.stringify(K); } catch { } };
const puan = () => K.servis + 4 * (K.paket || 0), kilitli = a => (a.seviye || 1) > K.seviye;
function seviyeBul() { let s = 1; while (puan() >= SEVIYE_PUAN(s + 1)) s++; return s; }
if (!K.seviye) K.seviye = seviyeBul();             // eski kayıtta yapılan servisler de sayılır
const acik = id => S().acik.includes(id);

/* ---------- SAHNE ---------- */
const $ = id => document.getElementById(id), V3 = THREE.Vector3, rs = a => a[Math.random() * a.length | 0];
const cizer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true });
cizer.shadowMap.enabled = true; cizer.toneMapping = THREE.NeutralToneMapping; cizer.toneMappingExposure = 1.05;
const sahne = new THREE.Scene(); sahne.background = new THREE.Color('#a9c98d');
const kam = new THREE.PerspectiveCamera(34, 1, 1, 80), kamHedef = new V3(0, 0, 0);
const gokIsik = new THREE.HemisphereLight('#fff4e0', '#b08a68', 1.9); sahne.add(gokIsik);
const gunes = new THREE.DirectionalLight('#ffe2b4', 2.6); gunes.castShadow = true; gunes.shadow.mapSize.setScalar(matchMedia('(pointer:coarse)').matches ? 1024 : 2048); cizer.shadowMap.autoUpdate = false; gunes.shadow.bias = -.0006; gunes.shadow.normalBias = .03;
Object.assign(gunes.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 50 }); sahne.add(gunes, gunes.target);
const G = { acik: !!K.goz, yon: Math.PI, egim: -.12, ic: null };   // Nuri'nin gözünden görünüm
// Telefon dik tutulsa da oyun yan çizilir: #oyun 90° döner, dokunuşlar oyunun kendi eksenine çevrilir
let yan = false, EN = innerWidth, BOY = innerHeight;
const NET = [2, 1.6, 1.3, 1]; let netlik = 0;      // telefon zorlanınca çözünürlük kademe kademe düşer
const nokta = e => yan ? { x: e.clientY, y: innerWidth - e.clientX } : { x: e.clientX, y: e.clientY };
function yonAyar() {
  yan = innerWidth < innerHeight && matchMedia('(pointer:coarse)').matches; EN = yan ? innerHeight : innerWidth; BOY = yan ? innerWidth : innerHeight;
  const s = $('oyun').style; s.width = EN + 'px'; s.height = BOY + 'px'; s.transform = yan ? `translateX(${BOY}px) rotate(90deg)` : 'none';
  document.documentElement.classList.toggle('yan', yan); document.documentElement.classList.toggle('basik', BOY < 500);

}
// Android'de tam ekran + yatay kilit; iPhone Safari buna izin vermez, orada çizim döndürülür
async function yatayKilit() { if (!matchMedia('(pointer:coarse)').matches) return; try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen(); await screen.orientation.lock('landscape'); } catch { } }
function boyut() { yonAyar(); cizer.setPixelRatio(Math.min(NET[netlik], devicePixelRatio || 1)); cizer.setSize(EN, BOY, false); kam.aspect = EN / BOY; kam.fov = !G.acik ? 34 : kam.aspect < 1 ? 82 : 66; kam.near = G.acik ? .08 : 1; kam.updateProjectionMatrix(); }
addEventListener('resize', () => { birakKol(); boyut(); }); boyut();

/* ---------- SES ---------- */
const SES_VAR = false;                              // ses şimdilik kapalı; true yapınca düğmesiyle birlikte geri gelir
let sessiz = !SES_VAR, basladi = false, dur = true;
// Sesler baştan çözülüp bellekten çalınır. Her efekte ayrı <audio> açmak iPhone'da oyunu takıltıyordu.
const SESLER = { pop: .4, slide: .35, sizzle: .3, ding: .35, kasa: .4, whoosh: .3, thud: .4, fanfare: .55, coins: .45 }, SES = {}, sonSes = {};
const sesYolu = s => `ses/${s}.mp3`;
try { if (SES_VAR && navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { }   // iPhone sessiz tuşundayken de çalsın
const sesci = SES_VAR ? new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'balanced' }) : null, muzikSes = sesci && sesci.createGain(); if (sesci) { muzikSes.gain.value = 0; muzikSes.connect(sesci.destination); }
let calan = 0;                                     // aynı anda çalan efekt sayısı
async function sesYukle(s) { const c = await fetch(sesYolu(s)); if (!c.ok) throw s; const v = await c.arrayBuffer(); SES[s] = await new Promise((t, h) => sesci.decodeAudioData(v, t, h)); }
if (SES_VAR) for (const s in SESLER) sesYukle(s).catch(() => { });
if (SES_VAR) sesYukle('muzik').then(() => { const k = sesci.createBufferSource(); k.buffer = SES.muzik; k.loop = true; k.connect(muzikSes); k.start(); }).catch(() => { });
function cal(s) {
  const n = performance.now(); if (sessiz || !basladi || O.hizli || O.arka || !SES[s] || calan > 3 || sesci.state !== 'running' || n - (sonSes[s] || 0) < 90) return; sonSes[s] = n;
  const k = sesci.createBufferSource(), g = sesci.createGain(); k.buffer = SES[s]; g.gain.value = SESLER[s]; k.connect(g); g.connect(sesci.destination); calan++; k.onended = () => { calan--; g.disconnect(); }; k.start();
}
function sesUyandir() { if (!sesci) return; const ac = !sessiz && basladi && !document.hidden; if (ac && sesci.state !== 'running') sesci.resume().catch(() => { }); else if (!ac && sesci.state === 'running') sesci.suspend().catch(() => { }); }
function muzikAyar() { if (!sesci) return; sesUyandir(); muzikSes.gain.setTargetAtTime(dur ? 0 : .18, sesci.currentTime, .08); }
addEventListener('pointerup', sesUyandir);         // telefon araması gibi kesintiden sonra ses geri gelsin

/* ---------- DÜKKÂN ---------- */
const yeniO = () => ({ t: 0, hizli: false, arka: false, koltuk: [], masa: [], yer: [], gelinT: 12, sn: 0, tezgah: {}, musteri: [], garson: [], usta: [], ucan: [], buyuyen: [], sonraki: 1, sonAd: [], tuvalet: null, tuvalet2: null, kasa: null, kasiyer: null, temizlikci: null, durak: null, paket: null, hayran: 0, pano: null, cop: [], kare: [], sallanan: [], arkaDeniz: [], yanasan: [], sayan: [], tente: null, toplanan: 0, olcT: 0 });
let O = yeniO();                                   // bulunduğun şubede olan biten her şey
const DUNYA = {};                                  // öbür şube burada bekler ve arka planda çalışmaya devam eder
let engel = [], duvarlar = null, dunya = new THREE.Group();
const MASA = { masa1: [-4.3, -.1], masa2: [4.3, -.1], masa3: [-4.3, 3.7], masa4: [4.3, 3.7], salonA: [9.6, -2.4], salonB: [12.4, 1], salonC: [9.6, 4.2], bahceA: [-3.5, 9.2], bahceB: [3.5, 9.2], bahceC: [-7.4, 9.2], bahceD: [7.4, 9.2],
  arkaA: [-3.4, -8.2], arkaB: [-8.4, -8.2], arkaC: [-3.4, -12.5], arkaD: [-8.4, -12.5], arkaE: [1.8, -12.5], arkaF: [0, -12.5], uzunA: [9.3, -10.3], uzunB: [13.2, -10.3], yuzenA: [10.3, -14.5], yuzenB: [13.2, -14.5], yuzenC: [16.1, -14.5], fenerA: [21.7, -6.1], fenerB: [23.2, -2.9], fenerC: [26.7, -3.4],
  buyukA: [9.6, -11.3], buyukB: [18.9, -11.3], buyukC: [18.9, -7.4], buyukD: [9.6, -7.4], buyukE: [14.2, -11.3], buyukF: [14.2, -8], avluA: [-7.4, -7.8], avluB: [3.7, -8], avluC: [-8.6, -11.4], avluD: [-5.4, -14.2], avluE: [4.6, -11.2], cardakA: [-16.9, -7.6], cardakB: [-16.9, -11.2], cardakC: [-13.7, -11.6], turnuvaA: [10.5, -10.4], turnuvaB: [15.8, -10.4], camA: [-1.7, -12.4], camB: [1.7, -12.4], camC: [-5.1, -12.4], camD: [5.1, -12.4],
  terasA: [11.3, -12.6], terasB: [15.1, -12.6], terasC: [15.1, -9.1], terasD: [11.3, -9.1], tadimA: [-11.5, -7.5], tadimB: [-9.5, -11.4] };
const ISKELE = { salonA: [9.9, -.1], salonB: [15.7, -1.9], salonC: [15.7, 3.6] };
const PLATFORM = { arkaA: [-2.9, -8.9], arkaB: [2.5, -8.9], arkaC: [-9.2, -4.3], arkaD: [-8.6, -8.7], arkaE: [-5.6, -12.2], arkaF: [-.1, -12.2], uzunA: [9.3, -10.3], uzunB: [13.2, -10.3], yuzenA: [10.3, -14.5], yuzenB: [13.2, -14.5], yuzenC: [16.1, -14.5], fenerA: [21.7, -6.1], fenerB: [23.2, -2.9], fenerC: [26.7, -3.4] };   // Balık Ekmek'in arkadaki ahşap platformu
const YERLESIM = { 1: { masa2: [4.6, -3] }, 2: { ...ISKELE, ...PLATFORM }, 3: { masa1: [-5, -.1], masa2: [5, -.1] } };   // dükkânın kendine özel masa yerleri
// Yuvarlak mutfak: dört salonun kesiştiği yer. Açılar öne (+z) göre, tezgâhların önü dışarı bakar.
// Çardak: yerden yüksek ahşap köşk. Üstüne çıkan herkes ve her şey y kadar yükselir, girişte basamaktan kademeli çıkılır.
const CARDAK = { x0: -18.8, x1: -12, z0: -13.2, z1: -5.6, kapi: [-10.2, -7.8], y: .45 };
const yukseklik = (x, z) => O.terasM ? x < 7.2 || z > TERAS.z1 ? 0 : TERAS.y * Math.min(1, (x - 7.2) / (TERAS.x0 - 7.2)) : !O.cardakM || x > -11.1 || z < CARDAK.z0 || z > CARDAK.z1 ? 0 : CARDAK.y * Math.min(1, (-11.1 - x) / (-11.1 - CARDAK.x1));
const TERAS = { x0: 8.6, x1: 17, z0: -14.6, z1: -7.2, kapi: [-10.5, -8], y: .8 };   // üst teras: basamaklar cam salonun sağından çıkar
const KAVURMA = { x0: -14.2, z0: -13, kapi: [-10.2, -7.6] };
const CAM = { x: 7, z: -13, kapi: 3.9 };             // cam salon: yarı genişlik, arka cam, geçişler ortadaki alçak duvarın iki yanında
const TURNUVA = { x1: 19, kapi: [-10.7, -8.5], arka: [12.3, 14.6] };   // turnuva odası: avludan ve arka odadan girilir
const AVLU = { x: -1.5, z: -10.3, r: 1.5, kapi: [-2.95, -.05] };   // çınarın yeri, bankın yarıçapı, dükkândan avluya geçiş
const YUV = { kare: { tezgah2: 'tost2', ayran2: 'ayran2', izgara: 'sucuk', usta3: 'sucuk' }, x: 7.1, z: -5.1, r: 2.8, masa: { masa2: [1.2, -2.7], salonA: [13.1, -2.4], salonB: [10, 1], salonC: [13.1, 4.2],
  buyukA: [12, -12.5], buyukE: [15.6, -12.5], buyukB: [19.2, -12.5], buyukD: [12, -8.2], buyukF: [15.6, -8.2], buyukC: [19.2, -8.2] }, aci: { sucuk: 0, tost: -72, ayran: 72, tost2: 144, ayran2: -144 } };
const yuvAcik = () => K.subeler[1].acik.includes('yuvarlak'), yuvNokta = (ad, r) => { const a = YUV.aci[ad] * Math.PI / 180; return [YUV.x + Math.sin(a) * r, YUV.z + Math.cos(a) * r, a]; };
const kareYeri = a => K.sube !== 1 || !yuvAcik() ? a : YUV.masa[a.id] ? { ...a, x: YUV.masa[a.id][0], z: YUV.masa[a.id][1] } : YUV.kare[a.id] ? (([x, z]) => ({ ...a, x, z }))(yuvNokta(YUV.kare[a.id], 4)) : a.x === 2.3 && a.z === -3.4 ? { ...a, x: -2.4 } : a;
const masaYeri = (no, ad) => { if (no === 1 && yuvAcik() && YUV.masa[ad]) return YUV.masa[ad]; const [x, z] = YERLESIM[no] && YERLESIM[no][ad] || MASA[ad]; return [ad.startsWith('masa') ? x * TEMALAR[no].ayna : x, z]; };
for (const no in ACILIMLAR) for (const a of ACILIMLAR[no]) if (a.x === undefined) [a.x, a.z] = masaYeri(+no, a.id);

function ekle(m, x, z, canli) { m.position.set(x, 0, z); dunya.add(m); if (canli) { m.scale.setScalar(.01); O.buyuyen.push({ m, t: 0 }); } return m; }
function zemin(renk, x0, x1, z0, z1, y = 0, kal = .1) { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, kal, z1 - z0), new THREE.MeshStandardMaterial({ color: renk, roughness: .9 })); m.position.set((x0 + x1) / 2, y - kal / 2, (z0 + z1) / 2); m.receiveShadow = true; dunya.add(m); return m; }
// Yerdeki bir sürü çizgi tek model olur
function seritler(a) { dunya.add(birlestir(a.map(([r, x0, x1, z0, z1, y]) => kut(r, [(x0 + x1) / 2, y - .05, (z0 + z1) / 2], [x1 - x0, .1, z1 - z0], 0)), false)); }
function karolu(a, b, x0, x1, z0, z1, y, kare = 1) {
  const w = (x1 - x0) / kare, h = (z1 - z0) / kare, m = zemin('#ffffff', x0, x1, z0, z1, y);
  const t = tuval(128, 128, x => { x.fillStyle = a; x.fillRect(0, 0, 128, 128); x.fillStyle = b; x.fillRect(0, 0, 64, 64); x.fillRect(64, 64, 64, 64); });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 2, h / 2); m.material.map = t; return m;
}
function duvarKur() {
  if (duvarlar) { dunya.remove(duvarlar); duvarlar.geometry.dispose(); }
  if (acik('cam')) camCam();
  engel = []; const l = [], ust = [], yuksek = [], D = T().duvar, A = T().ahsap, B = T().bufe, E = T().okey, C = T().kafe, P = T().kuafor, yk = B || E || C || P ? 2.3 : 1, H = T().sahil;   // yk: dış yan duvarların yüksekliği
  const duvar = (x0, x1, z0, z1, h) => { if (H && x1 > -7.2) { engel.push([x0, x1, z0, z1]); if (z1 > -2.9) halatKur(l, x0, x1, Math.max(z0, -2.9), z1); return; } l.push(kut(D, [(x0 + x1) / 2, h / 2, (z0 + z1) / 2], [x1 - x0, h, z1 - z0], B || E || C || P ? 0 : .03), kut(A, [(x0 + x1) / 2, h, (z0 + z1) / 2], [x1 - x0 + .06, .1, z1 - z0 + .06], B || E || C || P ? 0 : .03)); engel.push([x0, x1, z0, z1]); if (h > 1.2) yuksek.push([x0, x1, z0, z1]);
    if (B && h >= 1) { const f = [(x0 + x1) / 2, (z0 + z1) / 2, x1 - x0 + .05, z1 - z0 + .05], y = Math.min(h - .1, 1.05); l.push(kut('#fbf6ea', [f[0], y / 2, f[1]], [f[2], y, f[3]], .02), kut('#c4302a', [f[0], y, f[1]], [f[2] + .03, .09, f[3] + .03], .02)); }   // beyaz fayans, kırmızı bordür
    if (E && x1 > -7.2) lambri(l, x0, x1, z0, z1, h);
    if (h < 2.5) {                                 // içeriden bakınca pencere direkleri ve üst kiriş
      const w = x1 - x0, b = z1 - z0, u = Math.max(w, b), n = Math.max(1, Math.round(u / 2)), t = .14; ust.push(kut(D, [(x0 + x1) / 2, 2.68, (z0 + z1) / 2], [w, .36, b], .02));
      for (let i = 0; i <= n; i++) { const q = t / 2 + (u - t) * i / n; ust.push(kut(A, w > b ? [x0 + q, (h + 2.6) / 2, (z0 + z1) / 2] : [(x0 + x1) / 2, (h + 2.6) / 2, z0 + q], [t, 2.6 - h, t], .02)); }
    } };
  const salon = acik('salon') && K.sube !== 2, buyuk = salon && acik('buyuk'), iskele = acik('salon') && K.sube === 2, cilt = acik('cilt'), masaj = acik('masaj'), gelin = acik('gelin'), arka = acik('arka'), wc = B && acik('tuvalet'), yuv = B && acik('yuvarlak');
  if (H && arka) engel.push([-4.65, 7.2, -5.85, -3], [-40, -11, -30, -1.7], [-40, 7.2, -30, -14], ...(acik('uzun') ? [[7, 7.2, -14, -11.2], [7, 7.2, -7.8, -3]] : [[7, 7.2, -14, -3]]), [-7.18, -7.02, -2.98, -2.82], [-10.9, -9.7, -13.9, -12.9], [5.7, 6.9, -13.9, -13]);   // tekne ve platformun kenarları
  else if (arka) {                                 // arka salon: aradaki duvar alçalır, iki yanından geçilir
    duvar(-7.2, -5.65, -5.2, -5, 1); if (yuv) duvar(-4.1, -.3, -5.2, -5, 1); else { duvar(-4.1, 5.3, -5.2, -5, 1); duvar(6.9, 7.2, -5.2, -5, 1); } if (!wc) duvar(-11.2, -7.2, -5.2, -5, 1);
    duvar(-11.2, 7.2, -16.2, -16, 2.7); duvar(-11.2, -11, -16, -5.2, yk); if (buyuk) { duvar(7, 7.2, -16.2, yuv ? -12.5 : -10.6, yk); if (!yuv) duvar(7, 7.2, -8.2, -5.2, 1); } else duvar(7, 7.2, -16.2, -5.2, yk);
  } else if (E && acik('avlu')) {                  // dükkânın arkası avluya açılır: duvar alçalır, avlunun taş duvarı gelir
    duvar(-7.2, AVLU.kapi[0], -5.2, -5, 1); duvar(AVLU.kapi[1], 7.2, -5.2, -5, 1); avluDuvar(l); yuksek.push([-11.2, 7.2, -16.2, -16]);
    for (const [a, b, c, e] of [[-11.2, -7.2, -5.2, -5], ...(acik('cardak') ? [[-12.2, -11, -16, CARDAK.kapi[0]], [-12.2, -11, CARDAK.kapi[1], -5], [-40, -11, -30, CARDAK.z0], [-40, CARDAK.x0, -30, 40], [-19, -11, CARDAK.z1, -5]] : [[-11.2, -11, -16, -5]]), ...(acik('turnuva') ? [[7, 7.2, -16, TURNUVA.kapi[0]], [7, 7.2, TURNUVA.kapi[1], -5.2]] : [[7, 7.2, -16, -5.2]]), [-11.2, 7.2, -16.2, -16]]) engel.push([a, b, c, e]);
    for (let i = 0; i < 6; i++) { const a = (i * 15 + 7.5) * Math.PI / 180, x = Math.cos(a) * AVLU.r, z = Math.sin(a) * AVLU.r; engel.push([AVLU.x - x, AVLU.x + x, AVLU.z - z, AVLU.z + z]); }
    for (const x of [-10.5, 6.5]) engel.push([x - .3, x + .3, -15.8, -15.2]); engel.push([-10.95, -10, -7.5, -5.6]);
  } else if (C && acik('cam')) {                   // cam salon: aradaki duvar alçalır, iki yanından geçilir
    duvar(-CAM.kapi, CAM.kapi, -5.2, -5, 1); camDuvar(l);
    const te = acik('teras'), ka = acik('kavurma'), kapi = (a, b, k) => k ? [[a, b, CAM.z, k[0]], [a, b, k[1], -5]] : [[a, b, CAM.z, -5]];
    engel.push([-7.2, 7.2, CAM.z - .2, CAM.z], ...kapi(-7.2, -7, ka && KAVURMA.kapi), ...kapi(7, 7.2, te && TERAS.kapi)); if (!ka) engel.push([-7, -6.1, -10.7, -6.8]); if (!te) engel.push([6.1, 7, -10.7, -6.8]);
    if (O.camOrta) engel.push([-1.5, 1.5, -9.5, -8.1], [-1.05, 1.05, -9.95, -7.65]); if (O.tezgah.soguk) engel.push([-2.6, -1.6, -8.9, -8.3], [1.75, 2.45, -8.85, -8.15]);
    if (te) { const c = TERAS; engel.push([7.2, c.x0, -20, c.kapi[0]], [7.2, c.x0, c.kapi[1], -5.2], [c.x0, 40, -20, c.z0], [c.x0, 40, c.z1, -5.2], [c.x1, 40, -20, -5.2]); }
    if (ka) { const c = KAVURMA; duvar(c.x0 - .2, -7.2, c.z0 - .2, c.z0, 2.7); duvar(c.x0 - .2, c.x0, c.z0, -5, yk); duvar(c.x0, -7.2, -5.2, -5, 1); l.push(...kavurmaDuvar(c)); engel.push([-14.2, -11.1, -13, -10.9], [-14.2, -13.3, -9.6, -6.2], [-8.1, -7.2, -13, -12.3]); }
  } else if (P && acik('bakim')) {                 // kuaförün arkası: aynalar alçak duvarda kalır, solundan geçilir
    const Z = ARKA5.z, [k0, k1] = ARKA5.kapi, ti = acik('tirnak'), ha = acik('hamam'), yan = (a, b, k) => { if (k) { duvar(a, b, Z, k0, 1); duvar(a, b, k1, -5, 1); } else duvar(a, b, Z, -5, yk); };
    duvar(-3.5, 7.2, -5.2, -5, 1); duvar(-7.2, 7.2, Z - .2, Z, 2.7); yan(-7.2, -7, ha); yan(7, 7.2, ti); engel.push([-6.9, 6.9, Z, Z + .45], [-.95, .95, -9.35, -7.45], [-6.9, -6.1, Z, Z + .9], [6.1, 6.9, Z, Z + .9]);
    if (ti) { duvar(7.2, 15.2, Z - .2, Z, 2.7); duvar(15, 15.2, Z, -5.2, yk); engel.push([8.9, 15, -11, -10.2], [7.2, 15, Z, Z + .4], [14.1, 14.9, -6.1, -5.3]); }
    if (ha) { duvar(-14.4, -7.2, Z - .2, Z, 2.7); duvar(-14.4, -14.2, Z, -5, yk); duvar(-14.4, -7.2, -5.2, -5, 1); engel.push([-14.2, -7.2, Z, Z + .75], [-12.7, -8.7, -10.4, -8.8], [-11.5, -9.9, -11.6, -7.6], [-14.2, -13.5, -7.6, -5.6]); }
  } else duvar(-7.2, 7.2, -5.2, -5, 2.7);
  if (wc) {                                        // tuvalet dükkânın sol kenarını baştan sona kaplar
    duvar(-11.2, -7.2, -5.2, -5, arka ? 1.5 : 2.7); duvar(-11.2, -11, -5, 6.2, yk); duvar(-11, -7.2, 6, 6.2, .7); duvar(-7.2, -7, -5, -1.8, yk); duvar(-7.2, -7, -1.8, -.2, 1); duvar(-7.2, -7, 1.4, 6.2, 1);
    engel.push([-10.4, -9.6, -5, -3.95], [-8.4, -7.6, -5, -3.95], [-9.07, -8.93, -5, -3.2], [-11, -10.35, .2, 3.6], [-10.9, -10.2, 5.2, 5.9], [-7.9, -7.2, 5.2, 5.9]);
  } else if (P && cilt) {
    const b2 = acik('bekle'), c2 = acik('cilt2');
    duvar(-7.2, -7, -5, -1.8, yk); duvar(-7.2, -7, -1.8, -.2, 1); duvar(-7.2, -7, 1.4, 2.2, 1); duvar(-11, -7.2, 2, 2.2, .7); duvar(-11.2, -11, c2 ? -5 : -1.6, 2.2, 1);
    if (!c2) duvar(-11.2, -7.2, -1.8, -1.6, 1.9); else if (!acik('hamam')) duvar(-11.2, -7.2, -5.2, -5, 1.9);
    if (b2) { duvar(-11.2, -11, 2.2, 6.2, 1); duvar(-11.2, -7, 6, 6.2, .7); } else duvar(-7.2, -7, 2.2, 6.2, yk);
  } else if (acik('tuvalet') || cilt) { if (!(H && arka)) duvar(-7.2, -7, -5, -1.8, yk); duvar(-7.2, -7, -1.8, -.2, 1); duvar(-7.2, -7, 1.4, 2.2, 1); duvar(-7.2, -7, 2.2, 6.2, yk); duvar(-11.2, -7.2, -1.8, -1.6, 1.9); duvar(-11.2, -11, -1.6, 2.2, 1); duvar(-11, -7.2, 2, 2.2, .7); }
  else duvar(-7.2, -7, -5, 6.2, yk);
  if (masaj || gelin) {                            // kuaförün sağdaki iki odası
    let z = -5; for (const [a, b] of [...(gelin ? [[-2.6, -1]] : []), ...(masaj ? [[2.4, 4]] : [])]) { duvar(7, 7.2, z, a, 1); z = b; } duvar(7, 7.2, z, 6.2, 1); duvar(7.2, 15, .8, 1, 1);
    if (gelin) { duvar(7.2, 15.2, -5.2, -5, 2.7); duvar(15, 15.2, -5, 1, 1); } if (masaj) { duvar(15, 15.2, 1, 6.2, 1); duvar(7.2, 15, 6, 6.2, .7); }
  } else if (salon || iskele) { if (!yuv) duvar(7, 7.2, -5, -1.2, 1); duvar(7, 7.2, 2.4, 6.2, 1); } else duvar(7, 7.2, -5, 6.2, yk);
  if (yuv) { for (const [x, z] of [[-.15, -5.1], [7.1, 2.25], [7.1, -12.35], [14.25, -5.1]]) { l.push(kut('#fbf6ea', [x, .62, z], [.44, 1.24, .44], .03), kut('#c4302a', [x, 1.05, z], [.47, .1, .47], .02), kut(A, [x, 1.29, z], [.56, .12, .56], .03), top_('#fff3b0', [x, 1.5, z], .16), sil('#4b2d1c', [x, 1.38, z], .09, .08)); engel.push([x - .24, x + .24, z - .24, z + .24]); }
    for (let i = 0; i < 9; i++) { const a = (i * 10 + 5) * Math.PI / 180, x = Math.cos(a) * YUV.r, z = Math.sin(a) * YUV.r; engel.push([YUV.x - x, YUV.x + x, YUV.z - z, YUV.z + z]); } }
  if (buyuk) { if (!yuv) duvar(7.2, 11.6, -5.2, -5, 1); duvar(14.4, 21.2, -5.2, -5, 1); if (!arka) duvar(7, 7.2, -16.2, -5.2, yk); duvar(21, 21.2, -16, -5.2, yk); duvar(7.2, 21.2, -16.2, -16, 2.7); }
  if (salon && acik('turnuva')) {                  // turnuva odası: arka odanın duvarı alçalır, ortasından geçilir
    const X = TURNUVA.x1; duvar(7.2, TURNUVA.arka[0], -5.2, -5, 1); duvar(TURNUVA.arka[1], X + .2, -5.2, -5, 1); duvar(7.2, X + .2, -16.2, -16, 2.7); duvar(X, X + .2, -16, -5.2, yk); l.push(...turnuvaDuvar());
    engel.push([11.5, 14.8, -16, -15.2], [16.5, 18.9, -16, -14.7], [7.3, 8, -15.9, -12.4]);
  }
  if (salon) { if (!buyuk && !acik('turnuva')) duvar(7.2, 15.2, -5.2, -5, 2.7); duvar(15, 15.2, -5, 6.2, yk); duvar(7.2, 15, 6, 6.2, .7); }
  duvar(-7, -1.3, 6, 6.2, .7); duvar(1.3, 7, 6, 6.2, .7);
  if (O.disEngel) engel.push(...O.disEngel);
  if (acik('bahce')) for (const [a, b] of [[-9.6, -1.4], [1.4, 9.6]]) { engel.push([a, b, 12, 12.15]); if (B || H || E || C) { citKur(l, a, b); continue; } l.push(kut('#ffffff', [(a + b) / 2, .5, 12.07], [b - a, .1, .06], .02), kut('#ffffff', [(a + b) / 2, .25, 12.07], [b - a, .1, .06], .02)); for (let i = a; i <= b + .01; i += (b - a) / 11) l.push(kut('#ffffff', [i, .36, 12.07], [.12, .72, .09], .03)); }
  // kırmızı beyaz tente ve raflar
  const tente = B ? (a, b, z) => { for (let i = a, k = 0; i < b - .01; i += .5, k++) l.push(kut(k % 2 ? '#fff8ec' : T().tente, [i + .25, 2.5, z - .33], [.5, .34, .05], .01)); } : (a, b, z) => { for (let i = a, k = 0; i < b - .01; i += .625, k++) l.push(kut(k % 2 ? '#fff8ec' : T().tente, [Math.min(i + .3125, b - .3), 2.62, z], [.615, .07, 1.05], .02, [.42, 0, 0])); };
  if (H) { const n = l.length; tente(-3.75, 3.75, -4.7); tenteKur(l.splice(n)); if (!arka) engel.push([-40, 7.2, -30, -3]); engel.push([-10.7, -7.9, 4, 4.7], [-6.95, -6.1, 5.1, 5.95], [6.1, 6.95, 5.1, 5.95]); } else if (C) { kafeDuvar(l, salon); if (!acik('cam')) engel.push([-6.95, -3.75, -5, -4.5], [5.9, 6.95, -5, -4.1]); engel.push([-3.6, 3.6, -5, -4.4], [-6.95, -6.3, 5.2, 5.95], [6.3, 6.95, 5.2, 5.95], [-2.9, -2.6, -2.35, -2.05], [2.6, 2.9, -2.35, -2.05]); if (salon) engel.push([7.2, 14.9, -5, -4.5]); if (acik('bahce')) for (const [x, z] of [[-9.45, 6.75], [9.45, 6.75], [-9.45, 11.7], [9.45, 11.7], [-1.6, 11.7], [1.6, 11.7]]) engel.push([x - .1, x + .1, z - .1, z + .1]); } else if (E) { kahveDuvar(l, salon); engel.push([-6.95, -3.2, -5, -4.05], [-.85, .05, 1.15, 2.05], [-6.95, -6.3, 5.2, 5.95], [6.3, 6.95, 5.2, 5.95]); if (acik('bahce')) for (const x of [-9, -5.3, -1.7, 1.7, 5.3, 9]) engel.push([x - .1, x + .1, 6.9, 7.1], [x - .1, x + .1, 11.4, 11.6]); } else if (P) { salonDuvar(l, cilt, masaj, gelin); engel.push([5.35, 6.95, -.55, 1.95], [-6.95, -6.3, .85, 1.75], [6.2, 6.95, 5.25, 5.95]); if (masaj) engel.push([14.1, 14.9, 1.2, 2]); } else if (arka) { tente(-11, 7, -15.55); if (salon && !buyuk) tente(7, 15, -4.55); } else tente(-7, salon && !buyuk || gelin ? 15 : 7, -4.55); if (buyuk) tente(7.2, 21, -15.55);
  if (B) bufeDuvar(l, salon, buyuk, arka, wc); if (wc) for (const z of [1.1, 2.7]) l.push(kut('#a5663c', [-10.96, 1.65, z], [.05, .86, .96], .02), kut('#bfe3ee', [-10.93, 1.65, z], [.05, .74, .84], .01));
  if (!T().kuafor && !B && !H && !E && !C) l.push(kut(A, [0, 1.72, -4.86], [2.6, .07, .3], .02)); if (!T().kuafor && !B && !H && !E && !C) ['#c8423a', '#e0a92e', '#5f9a4a', '#c8423a', '#e0a92e', '#5f9a4a', '#c8423a'].forEach((r, i) => l.push(sil(r, [-1.05 + i * .35, 1.9, -4.86], .1, .26), sil('#f4efe4', [-1.05 + i * .35, 2.05, -4.86], .105, .05)));
  if (B || E || C || P) { duvarYonu(l, yuksek); duvarlar = birlestir(l); duvarlar.material = DUVAR_MAT; } else duvarlar = birlestir(l); dunya.add(duvarlar);
  if (G.ic) { dunya.remove(G.ic); G.ic.geometry.dispose(); }
  const tavan = (x0, x1, z0, z1) => ust.push(kut('#fbf3e2', [(x0 + x1) / 2, 2.92, (z0 + z1) / 2], [x1 - x0, .1, z1 - z0], .02)), lamba = (x, z) => ust.push(sil('#4b2d1c', [x, 2.6, z], .015, .6), parca(KONI, T().tente, [x, 2.28, z], [.26, .22, .26]), top_('#fff3b0', [x, 2.17, z], .1));
  if (H) ust.push(kut(A, [0, 2.5, -5.3], [7.4, .1, .1], .01)); else { tavan(-7.2, 7.2, -5.2, 6.2); ust.push(kut(D, [0, 2.68, 6.1], [2.6, .36, .2], .02)); for (const z of [-3, 1.8, 5]) ust.push(kut(A, [0, 2.82, z], [14.4, .14, .16], .02)); for (const [x, z] of [[-4.3, -.1], [4.3, -.1], [-4.3, 3.7], [4.3, 3.7], [0, 1.8]]) lamba(x, z); }
  if (salon) { tavan(7.2, 15.2, -5.2, 6.2); for (const a of ['salonA', 'salonB', 'salonC']) lamba(...masaYeri(K.sube, a)); } if (salon && acik('turnuva')) { tavan(7.2, 19.2, -16.2, -5.2); for (const a of 'AB') lamba(...MASA['turnuva' + a]); } if (buyuk) { tavan(7.2, 21.2, -16.2, -5.2); for (const a of 'ABCDEF') lamba(...masaYeri(K.sube, 'buyuk' + a)); } if (wc) tavan(-11.2, -7.2, -5.2, 6.2); else if (acik('tuvalet') || cilt) tavan(-11.2, -7.2, -1.8, 2.2); if (arka && !H) { tavan(-11.2, 7.2, -16.2, -5.2); for (const a of 'ABCDE') lamba(...MASA['arka' + a]); } if (P && acik('bakim')) { tavan(-7.2, 7.2, -14.2, -5.2); if (acik('tirnak')) tavan(7.2, 15.2, -14.2, -5.2); if (acik('hamam')) tavan(-14.4, -7.2, -14.2, -5.2); } if (gelin) { tavan(7.2, 15.2, -5.2, .9); lamba(11.2, -1); } if (masaj) { tavan(7.2, 15.2, .9, 6.2); lamba(11.5, 3.5); }
  G.ic = birlestir(ust, false); G.ic.visible = G.acik; dunya.add(G.ic);
  for (const k of O.koltuk) if (k.bar) engel.push([k.mx - 1.72, k.mx + 1.72, -13, k.mz + .4]); else if (k.yon < 0) { const g = .5 * (k.gen || 1); engel.push([k.mx - g, k.mx + g, k.mz - g, k.mz + g]); }
  if (!acik('cardak')) engel.push([-40, -14.3, -40, 40]); else engel.push([-40, -14.3, -5.4, 40]);   // yürüme ağı çardak için sola uzadı, başka yerde kapalı
  if (O.tezgah.gozleme) engel.push([2.75, 6.9, -16, -14.7]);
  for (const t of Object.values(O.tezgah)) if (!t.ikram && !t.yuv) engel.push([t.x - 1.26, t.x + 1.26, t.z - .52, t.z + .52]);
  engel.push([KASA.x - .32, KASA.x + .32, KASA.z - .62, KASA.z + .62]);
  const meydan = K.sube === 2 && acik('fener') && !yanasiyor('fener');
  if (K.sube === 2) engel.push([10.2, 40, 6.2, 12.3], ...(iskele && acik('uzun') ? [[7.2, 12.6, -7.8, -1.4], [14.6, 19, -7.8, -3.8], ...(acik('yuzen') && !yanasiyor('yuzen') ? [[7.2, 10.5, -12.1, -11.1], [12, 40, -12.1, -11.1], [7.2, 8.6, -30, -12.1], [17.5, 40, -30, -12.1], [7.2, 40, -30, -16]] : [[7.2, 40, -30, -11.1]]), ...(meydan ? fenerEngel() : [[14.95, 40, -11.2, -7.8], [19, 40, -30, 12.3]]), [7.2, 12.5, 2.6, 6.2], [12.5, 19, 5.6, 6.2], [18, 19, -3.8, -2.7], [14.1, 14.9, -11.1, -10.7]] : iskele ? [[7.2, 12.5, -30, -1.4], [7.2, 12.5, 2.6, 6.2], [12.5, 19, -30, -3.8], [12.5, 19, 5.6, 6.2], [19, 40, -30, 12.3], [18, 19, -3.8, -2.7]] : [[7.2, 40, -30, 6.2]]));   // deniz
  if (T().kuafor) { engel.push(acik('bakim') ? [-6.95, -5.86, -4.6, -2] : [-6.66, -4.14, -4.12, -3.08], ...(acik('bekle') ? [[-10.95, -9.95, 2.2, 6], [-9.75, -6.9, 2.25, 3.15], [-9.75, -6.9, 5.1, 6], [-6.8, -5.8, 5.25, 5.95]] : [[-6.95, -5.95, 1.8, 5.5]]), [-3.95, -3.05, 2.1, 4.9]); for (const y of O.yer) engel.push(...y.engel); if (masaj) engel.push([7.5, 8.3, 4.9, 5.7]); if (gelin) engel.push([9.2, 13, -5, -3.9], [7.4, 8.4, -4, -3.1], [13.6, 14.7, -4, -3.1]); }
  if (B) engel.push([-6.95, -5.75, -5, -4.05], [-6.95, -6.2, 5.2, 5.95], [6.2, 6.95, 5.2, 5.95]);   // dolap ve saksılar
  if (O.tuvalet && !wc) engel.push([-10.4, -9.6, -1.6, -.7], [-8.7, -7.9, -1.6, -1.05]);
  izgaraKur();
}
// Teknenin tentesi ayrı durur: Nuri arkasına geçince saydamlaşır
function tenteKur(l) {
  if (O.tente) { dunya.remove(O.tente); O.tente.geometry.dispose(); O.tente.material.dispose(); } O.tente = birlestir(l); O.tente.material = MAT.clone(); dunya.add(O.tente);
}
// Kamerayla Nuri'nin arasında kalan tente, yelken, kulübe ve fener kulesi saydamlaşır
const saydamOl = (m, ek) => { m.material = MAT.clone(); O.sayan.push({ m, ek }); };
function onunde(m) {                               // Nuri'den kameraya giden çizgi modelin içinden geçiyor mu
  const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, s = Math.sin(DON_.a), c = Math.cos(DON_.a);
  for (let t = Math.max(.2, (b.min.y - 2) * 1.1), u = (b.max.y - .3) * 1.1; t < u; t += .3) { const x = N.x + s * t, z = N.z + c * t; if (x > b.min.x - .3 && x < b.max.x + .3 && z > b.min.z - .15 && z < b.max.z + .15) return true; }
  return false;
}
function tenteAyar(d) {
  for (const { m: t, ek } of O.tente ? [{ m: O.tente }, ...O.sayan] : O.sayan) {
    const m = t.material, h = !G.acik && (onunde(t) || ek && ek()) ? .2 : 1; if (h === 1 && m.opacity === 1) continue;
    m.opacity += (h - m.opacity) * Math.min(1, d * 7); if (h === 1 && m.opacity > .985) m.opacity = 1; const s = m.opacity < .98; if (m.transparent !== s) { m.transparent = s; m.needsUpdate = true; } t.castShadow = !s;
  }
}
// Mahalle büfesinin duvarları: raf, pencere, resim, çiçek
function bufeDuvar(l, salon, buyuk, arka, wc) {
  const ax = arka ? -1.5 : 0, az = arka ? -11 : 0; l.push(kut('#a5663c', [-1.3 + ax, 1.78, -4.86 + az], [4.6, .07, .3], .02)); ['#c8423a', '#e0a92e', '#5f9a4a', '#f4efe4', '#c8423a', '#e0a92e', '#5f9a4a', '#c8423a', '#e0a92e'].forEach((r, i) => l.push(sil(r, [-3.3 + ax + i * .5, 1.96, -4.86 + az], .12, .3), sil('#6d4025', [-3.3 + ax + i * .5, 2.13, -4.86 + az], .125, .05)));
  l.push(kut('#c3c9cf', [-3.2 + ax, 1.35, -4.95 + az], [1.5, .6, .06], .01));
  const pencere = (x, z, w, y = x < 0 ? 1 : -1) => { l.push(kut('#fffaf0', [x, 1.66, z], [.1, .92, w], .01), kut('#9fd3e6', [x + y * .03, 1.66, z], [.08, .76, w - .16], .01), kut('#fffaf0', [x + y * .05, 1.66, z], [.07, .8, .06], .01), kut('#fffaf0', [x + y * .05, 1.66, z], [.07, .06, w - .1], .01), kut('#c4302a', [x + y * .1, 1.24, z], [.2, .14, w - .2], .02)); for (let i = 0; i < 5; i++) l.push(parca(ELMAS, ['#f0c23c', '#e06a86', '#ffffff'][i % 3], [x + y * .1, 1.38, z - w / 2 + .3 + i * (w - .6) / 4], [.1, .1, .1])); };
  const resimler = (x, z, r) => { const y = x < 0 ? 1 : -1; l.push(kut('#6d4025', [x, 1.65, z], [.08, .62, .8], .01), kut('#fff6e2', [x + y * .02, 1.65, z], [.07, .5, .68], .01), kut(r, [x + y * .035, 1.6, z], [.06, .26, .5], .01)); };
  if (wc) { pencere(-10.98, 4.4, 1.6); pencere(-10.98, -2.4, 1.6); } else { pencere(-6.98, 4, 2.2); } resimler(-6.98, -3, '#5aa7d6'); if (arka) for (const z of [-13.4, -10.4, -7.4]) pencere(-10.98, z, 2); if (!salon) { pencere(6.98, 3.6, 2.2); pencere(6.98, -.6, 2.2); resimler(6.98, -3.2, '#e0a92e'); } else { pencere(14.98, 3.4, 2.2); pencere(14.98, -.8, 2.2); if (!buyuk) { resimler(14.98, -3.6, '#5f9a4a'); } }
  if (buyuk) for (const z of [-13.4, -10.4, -7.4]) { if (!arka) pencere(7.22, z, 2, 1); pencere(20.98, z, 2); }
  for (const [x, r] of [[4.1, '#e8a72c'], [5.1, '#5aa7d6']]) l.push(kut('#6d4025', [x, 1.75, -4.97 + az], [.8, .62, .07], .01), kut('#fff6e2', [x, 1.75, -4.95 + az], [.68, .5, .07], .01), kut(r, [x, 1.7, -4.935 + az], [.5, .26, .06], .01));
  l.push(sil('#c4302a', [6.15, 1.8, -4.95 + az], .34, .08, [Math.PI / 2, 0, 0]), sil('#fffaf0', [6.15, 1.8, -4.93 + az], .28, .08, [Math.PI / 2, 0, 0]), kut('#26262b', [6.15, 1.88, -4.88 + az], [.03, .17, .02], .002), kut('#26262b', [6.21, 1.8, -4.88 + az], [.13, .03, .02], .002));
  // ön duvarın üstünde çiçekler, kapıda fenerler
  for (const [a, b] of [...(wc ? [[-10.6, -7.6]] : []), [-6.4, -2], [2, 6.4]]) { l.push(kut('#a5663c', [(a + b) / 2, .84, 6.1], [b - a, .2, .3], .02)); for (let i = 0; i <= 10; i++) { const x = a + .2 + i * (b - a - .4) / 10; l.push(parca(TOPLAR[0], '#5f9a4a', [x, 1, 6.1], [.18, .14, .16]), parca(ELMAS, ['#e06a86', '#f0c23c', '#ffffff', '#d23a30'][i % 4], [x, 1.13, 6.12 + (i % 2) * .05], [.075, .075, .075])); } }
  for (const x of [-1.42, 1.42]) l.push(kut('#7a4526', [x, .85, 6.1], [.2, 1.7, .24], .02), top_('#fff0a8', [x, 1.86, 6.1], .18), kut('#c4302a', [x, 1.71, 6.1], [.3, .06, .3], .01));
}
function fayans(x0, x1, z) {                       // arka duvardaki beyaz tuğla fayans
  const t = tuval(64, 64, x => { x.fillStyle = '#d9d2c2'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#fffdf6'; x.fillRect(2, 2, 60, 28); x.fillRect(-30, 34, 60, 28); x.fillRect(34, 34, 60, 28); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set((x1 - x0) * 2, 5);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 1.25), new THREE.MeshStandardMaterial({ map: t, roughness: .4 })); f.position.set((x0 + x1) / 2, 1.72, z); f.receiveShadow = true; dunya.add(f); return f;
}
function yaziTahtasi(yazi = ['Kaşarlı tost', 'Karışık tost', 'Köpüklü ayran'], im = ['tost', 'tost', 'ayran']) {                           // büfenin elle yazılmış menüsü
  const doku = tuval(512, 352, x => { x.fillStyle = '#2f4a3f'; x.fillRect(0, 0, 512, 352); x.fillStyle = '#ffd97a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = YAZI(62); x.fillText('MENÜ', 256, 50); x.fillStyle = '#fffaf0'; x.textAlign = 'left'; x.font = YAZI(44); yazi.forEach((t, i) => { x.fillText(t, 118, 130 + i * 78); im[i] && ikon(x, im[i], 62, 130 + i * 78, .95); }); });
  const g = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.3), new THREE.MeshBasicMaterial({ map: doku })); m.position.z = .05; g.add(birlestir([kut('#a5663c', [0, 0, 0], [2.06, 1.46, .08], .02)], false), m); return g;
}
function bufeKur() {                               // karo siman zemin, fayanslı arka duvar, içecek dolabı
  const z = karolu('#fff', '#fff', -7, 7, -5, 6.2, .01, 1); z.material.map = tuval(128, 128, x => { x.fillStyle = '#f3e3c3'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#dcc194'; x.lineWidth = 3; x.strokeRect(0, 0, 128, 128); x.fillStyle = '#b8523a'; for (const a of [0, 128]) for (const b of [0, 128]) { x.beginPath(); x.moveTo(a - 30, b); x.lineTo(a, b - 30); x.lineTo(a + 30, b); x.lineTo(a, b + 30); x.fill(); } x.fillStyle = '#e6cd9f'; x.beginPath(); x.moveTo(50, 64); x.lineTo(64, 50); x.lineTo(78, 64); x.lineTo(64, 78); x.fill(); });
  z.material.map.wrapS = z.material.map.wrapT = THREE.RepeatWrapping; z.material.map.repeat.set(14, 11.2);
  O.fayans = fayans(-7, 7, -4.985);
  const m = O.menu = yaziTahtasi(); m.position.set(2.35, 1.72, -4.9); dunya.add(m); ekle(dolapYap(), -6.35, -4.52); for (const x of [-6.55, 6.55]) ekle(saksiYap(), x, 5.55);
}
// Sahil: duvar yerine kazıklar ve aralarında sarkan halat
function halatKur(l, x0, x1, z0, z1) {
  const yatay = x1 - x0 > z1 - z0, a = yatay ? x0 : z0, u = (yatay ? x1 - x0 : z1 - z0) - .2, n = Math.max(1, Math.round(u / 1.9)), c = yatay ? (z0 + z1) / 2 : (x0 + x1) / 2, at = (q, y) => yatay ? [a + .1 + q, y, c] : [c, y, a + .1 + q];
  for (let i = 0; i <= n; i++) l.push(sil('#7a5233', at(u * i / n, .5), .1, 1), sil('#f3ead6', at(u * i / n, .84), .108, .12), sil('#9a7148', at(u * i / n, 1.02), .115, .05));
  for (let i = 0; i < n; i++) for (const y of [.78, .44]) for (let k = 0; k < 4; k++) {
    const w = u / n, f = q => y - Math.sin(q * Math.PI) * .12, p = f(k / 4), r = f((k + 1) / 4), e = Math.atan2(r - p, w / 4), b = w / 4 + .02; l.push(kut('#ecd9a8', at(w * (i + (k + .5) / 4), (p + r) / 2), yatay ? [b, .045, .045] : [.045, .045, b], 0, yatay ? [0, 0, e] : [-e, 0, 0]));
  }
}
function sahilKur() {                              // tahta güverte, kıyıya bağlı kayık, ağlar, ampuller
  const g = karolu('#fff', '#fff', -7.2, 7.2, -3, 6.2, .01, 1), t = tuval(512, 512, x => {
    const R = ['#c99a63', '#bd8d57', '#d3a670', '#b98852', '#caa06b']; for (let i = 0; i < 8; i++) { x.fillStyle = R[i * 3 % 5]; x.fillRect(0, i * 64, 512, 64); x.fillStyle = '#8a6238'; x.fillRect(0, i * 64, 512, 4); const b = i * 197 % 512; x.fillRect(b, i * 64, 4, 64); x.fillStyle = '#7a5530'; for (const q of [b - 14, b + 14]) for (const e of [18, 46]) x.fillRect(q, i * 64 + e, 5, 5); x.strokeStyle = '#a97c4a'; x.lineWidth = 2; x.beginPath(); x.moveTo(b + 60, i * 64 + 30); x.quadraticCurveTo(b + 150, i * 64 + 18, b + 260, i * 64 + 34); x.stroke(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3.6, 2.3); g.material.map = t;
  O.kayikM = ekle(balikciKayigi(acik('arka')), 0, 0); ekle(sahilSus(), 0, 0);
  const ag = tuval(256, 256, x => { x.clearRect(0, 0, 256, 256); x.strokeStyle = '#2f7f86'; x.lineWidth = 5; for (let i = -256; i < 512; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 256, 256); x.moveTo(i + 256, 0); x.lineTo(i, 256); x.stroke(); } }), M_ = new THREE.MeshStandardMaterial({ map: ag, alphaTest: .4, side: THREE.DoubleSide, roughness: 1 });
  for (const [x, y, z, w, h, r] of [[-9.3, .98, 4.35, 2.4, 1.3, [-.25, 0, 0]], [-4.2, .5, 6.24, 2.2, .75, [0, 0, 0]]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M_); m.position.set(x, y, z); m.rotation.set(...r); dunya.add(m); }
  // direkler arasında ampuller
  const tel = [], amp = [], D_ = [[-7.1, 3, 6.1], [-7.1, 3, -2.9], [0, 5.4, -5.35], [7.1, 3, -2.9], [7.1, 3, 6.1]];
  for (let i = 1; i < D_.length; i++) { const [a, b] = [D_[i - 1], D_[i]], f = q => a.map((v, k) => v + (b[k] - v) * q - (k === 1 ? Math.sin(q * Math.PI) * (a[0] === b[0] ? .55 : .25) : 0)); for (let k = 0; k < 9; k++) { const p = f(k / 9), r = f((k + 1) / 9), dx = r[0] - p[0], dy = r[1] - p[1], dz = r[2] - p[2], yt = Math.hypot(dx, dz); tel.push(parca(KUTU, '#3b2a20', p.map((v, n) => (v + r[n]) / 2), [Math.hypot(yt, dy) + .02, .022, .022], [0, -Math.atan2(dz, dx), Math.atan2(dy, yt)])); if (k) amp.push(parca(TOPLAR[0], '#ffffff', [p[0], p[1] - .09, p[2]], [.085, .1, .085])); } }
  for (const [x, , z] of D_) if (x) tel.push(sil('#7a5233', [x, 1.5, z], .07, 3)); dunya.add(birlestir(tel, false)); dunya.add(new THREE.Mesh(THREE.mergeGeometries(amp), new THREE.MeshBasicMaterial({ color: '#ffe39a' })));
  const m = yaziTahtasi(['Balık ekmek', 'Bol limonlu', 'Limonata'], ['balik', 'balik', 'limon']); m.scale.setScalar(.72); m.position.set(0, 1.02, -3.35); m.rotation.x = -.16; dunya.add(m);
  for (const [x, z, y] of [[-6.9, -7.4, .4], [4, -8.6, -.3]]) { const k = kayikYap(); k.position.set(x, -.62, z); k.rotation.y = y; dunya.add(k); O.arkaDeniz.push(k); O.sallanan.push({ m: k, y: -.62 }); }
  for (const [x, z] of [[-2.6, -7.6], [1.2, -9.4], [8.6, -5.6]]) { const k = samandiraYap(); k.position.set(x, -.62, z); dunya.add(k); O.arkaDeniz.push(k); O.sallanan.push({ m: k, y: -.62 }); }
}
/* Dükkânların önü: yol, kaldırım, bahçe zemini, çit ve sokak eşyaları */
const DOKU = {
  terazo: x => { x.fillStyle = '#fbeff2'; x.fillRect(0, 0, 256, 256); const R = ['#e79ab4', '#d9b25a', '#a5548f', '#f3c5d2', '#c9d8d2']; for (let i = 0; i < 90; i++) { x.fillStyle = R[i % 5]; x.save(); x.translate(8 + i * 97 % 240, 8 + i * 61 % 240); x.rotate(i * 1.7); x.beginPath(); x.moveTo(-5 - i % 3, -2); x.lineTo(3, -5); x.lineTo(6 + i % 2, 2); x.lineTo(-2, 5); x.fill(); x.restore(); } },
  hamam: x => { x.fillStyle = '#cfdedb'; x.fillRect(0, 0, 256, 256); const R = ['#f2f6f4', '#e8efed', '#edf3f1', '#e2ebe9']; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { x.fillStyle = R[i + j * 2]; x.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); } for (const [a, b] of [[0, 0], [256, 0], [0, 256], [256, 256], [128, 128], [128, 0], [128, 256], [0, 128], [256, 128]]) { x.fillStyle = '#1f8f96'; x.beginPath(); x.moveTo(a, b - 26); x.lineTo(a + 26, b); x.lineTo(a, b + 26); x.lineTo(a - 26, b); x.fill(); x.fillStyle = '#d9b25a'; x.beginPath(); x.arc(a, b, 7, 0, 7); x.fill(); } },
  platform: x => { const R = ['#d8bd92', '#cdb084', '#e0c79e', '#c6a87b', '#d3b88e', '#8fb9b4', '#dcc297', '#c9ac80']; for (let i = 0; i < 8; i++) { x.fillStyle = R[i]; x.fillRect(i * 64, 0, 64, 512); x.fillStyle = '#94754c'; x.fillRect(i * 64, 0, 4, 512); const b = i * 197 % 512; x.fillRect(i * 64, b, 64, 5); x.fillStyle = '#7d6240'; for (const q of [b - 14, b + 18]) for (const e of [16, 46]) x.fillRect(i * 64 + e, (q + 512) % 512, 5, 5); x.strokeStyle = '#b3956a'; x.lineWidth = 2; x.beginPath(); x.moveTo(i * 64 + 30, (b + 70) % 400); x.quadraticCurveTo(i * 64 + 20, (b + 70) % 400 + 50, i * 64 + 34, (b + 70) % 400 + 104); x.stroke(); } },
  tugla: x => { x.fillStyle = '#8f4a34'; x.fillRect(0, 0, 256, 256); const R = ['#c06a4a', '#b45f42', '#cb7a58', '#a95539']; for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { x.fillStyle = R[(i * 3 + j * 5 + 9) % 4]; x.fillRect(i * 64 + (j % 2) * 32 + 2, j * 32 + 2, 60, 28); } },
  kilit: x => { x.fillStyle = '#a89c88'; x.fillRect(0, 0, 256, 256); const R = ['#d3c9b6', '#c8bda8', '#dcd3c2', '#cbb9a2']; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.fillStyle = R[(i * 3 + j * 5) % 4]; (i + j) % 2 ? (x.fillRect(i * 64 + 2, j * 64 + 2, 60, 28), x.fillRect(i * 64 + 2, j * 64 + 34, 60, 28)) : (x.fillRect(i * 64 + 2, j * 64 + 2, 28, 60), x.fillRect(i * 64 + 34, j * 64 + 2, 28, 60)); } },
  karo: x => { x.fillStyle = '#ecd9b6'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#d99a78'; for (const [a, b] of [[0, 0], [128, 128]]) x.fillRect(a, b, 128, 128); x.strokeStyle = '#b98a68'; x.lineWidth = 4; for (const q of [0, 128, 256]) { x.beginPath(); x.moveTo(q, 0); x.lineTo(q, 256); x.moveTo(0, q); x.lineTo(256, q); x.stroke(); } x.fillStyle = '#f6ead0'; for (const [a, b] of [[64, 64], [192, 192]]) { x.beginPath(); x.moveTo(a - 30, b); x.lineTo(a, b - 30); x.lineTo(a + 30, b); x.lineTo(a, b + 30); x.fill(); } },
  tahta: x => { const R = ['#c99a63', '#bd8d57', '#d3a670', '#b98852']; for (let i = 0; i < 8; i++) { x.fillStyle = R[i * 3 % 4]; x.fillRect(0, i * 32, 256, 32); x.fillStyle = '#86603a'; x.fillRect(0, i * 32, 256, 4); for (const q of [14, 236]) x.fillRect(q, i * 32 + 15, 5, 5); } },
  kum: x => { x.fillStyle = '#f3dfab'; x.fillRect(0, 0, 256, 256); x.lineWidth = 5; for (let i = 0; i < 8; i++) { x.strokeStyle = i % 2 ? '#ead39a' : '#f9eac2'; x.beginPath(); x.moveTo(0, i * 32 + 12); x.bezierCurveTo(80, i * 32 - 8, 170, i * 32 + 34, 256, i * 32 + 12); x.stroke(); } x.fillStyle = '#d9bf86'; for (let i = 0; i < 60; i++) x.fillRect(i * 73 % 252, i * 151 % 252, 4, 3); },
  arnavut: x => { x.fillStyle = '#77705f'; x.fillRect(0, 0, 256, 256); const R = ['#a89f8b', '#9a917d', '#b5ad99', '#8f8874']; for (let j = 0; j < 8; j++) for (let i = -1; i < 8; i++) { x.fillStyle = R[(i * 3 + j * 7 + 9) % 4]; x.beginPath(); x.roundRect(i * 32 + (j % 2) * 16 + 2, j * 32 + 2, 28, 28, 9); x.fill(); } },
  avluTugla: x => { x.fillStyle = '#8d6a50'; x.fillRect(0, 0, 256, 256); const R = ['#c98f68', '#bd8059', '#d19d76', '#b97a55']; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 2; k++) { x.fillStyle = R[(i * 3 + j * 5 + k * 2) % 4]; (i + j) % 2 ? x.fillRect(i * 64 + 2, j * 64 + k * 32 + 2, 60, 28) : x.fillRect(i * 64 + k * 32 + 2, j * 64 + 2, 28, 60); } },
  tas: x => { x.fillStyle = '#7f9a5c'; x.fillRect(0, 0, 256, 256); const R = ['#c9bfa4', '#bcb196', '#d3cab2']; [[6, 6, 118, 74], [132, 6, 118, 50], [6, 88, 74, 78], [88, 88, 76, 78], [172, 64, 78, 102], [6, 174, 118, 76], [132, 174, 118, 76]].forEach(([a, b, w, h], i) => { x.fillStyle = R[i % 3]; x.beginPath(); x.roundRect(a, b, w, h, 14); x.fill(); }); },
  parke: x => cavus(x, ['#dcb98a', '#d2ac7a', '#e4c598', '#cba26f'], '#b48a58'),
  koyuParke: x => cavus(x, ['#a87a50', '#9a6c44', '#b3865b', '#8f623c'], '#754d2c'),
  teras: x => { const R = ['#8f6a4a', '#84603f', '#9a7553', '#7c5939']; for (let i = 0; i < 8; i++) { x.fillStyle = R[i * 3 % 4]; x.fillRect(0, i * 32, 256, 32); x.fillStyle = '#543a26'; x.fillRect(0, i * 32, 256, 3); } },
  beton: x => { x.fillStyle = '#a7a59f'; x.fillRect(0, 0, 256, 256); const R = ['#cfccc4', '#c6c3bb', '#d6d3cb']; [[2, 2, 124, 60], [130, 2, 124, 60], [2, 66, 60, 60], [66, 66, 124, 60], [194, 66, 60, 60], [2, 130, 124, 60], [130, 130, 124, 60], [2, 194, 60, 60], [66, 194, 124, 60], [194, 194, 60, 60]].forEach(([a, b, w, h], i) => { x.fillStyle = R[i % 3]; x.fillRect(a, b, w, h); }); },
  limonluk: x => { x.fillStyle = '#f1ead9'; x.fillRect(0, 0, 256, 256); for (const [a, b] of [[0, 0], [128, 0], [0, 128], [128, 128]]) { const t = (a + b) / 128 % 2, r = t ? '#8fb096' : '#5f8a72'; x.save(); x.beginPath(); x.rect(a, b, 128, 128); x.clip(); for (const [c, e] of t ? [[a, b], [a + 128, b + 128]] : [[a + 128, b], [a, b + 128]]) { x.fillStyle = r; x.beginPath(); x.arc(c, e, 74, 0, 7); x.fill(); x.fillStyle = '#f1ead9'; x.beginPath(); x.arc(c, e, 52, 0, 7); x.fill(); x.fillStyle = '#d9a86a'; x.beginPath(); x.arc(c, e, 26, 0, 7); x.fill(); } x.restore(); x.strokeStyle = '#d8ceb8'; x.lineWidth = 3; x.strokeRect(a, b, 128, 128); } },
  altigen: x => { x.fillStyle = '#e9cfa0'; x.fillRect(0, 0, 256, 256); const s6 = (a, b, r, c) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 6; i++) x.lineTo(a + Math.cos(i * Math.PI / 3) * r, b + Math.sin(i * Math.PI / 3) * r); x.fill(); }; for (const [a, b, k] of [[0, 0, 0], [256, 0, 0], [0, 256, 0], [256, 256, 0], [128, 128, 0], [0, 128, 1], [256, 128, 1], [128, 0, 1], [128, 256, 1]]) { s6(a, b, 70, k ? '#f7ead0' : '#dc9c7e'); s6(a, b, 40, k ? '#f0d29a' : '#e8b89c'); s6(a, b, 18, '#f7ead0'); } },
  yildiz: x => { x.fillStyle = '#f3e4c2'; x.fillRect(0, 0, 256, 256); const yl = (a, b, r, c) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 16; i++) { const q = i * Math.PI / 8, u = i % 2 ? r * .62 : r; x.lineTo(a + Math.cos(q) * u, b + Math.sin(q) * u); } x.fill(); }; for (const [a, b] of [[0, 0], [256, 0], [0, 256], [256, 256]]) { yl(a, b, 66, '#a9c0a0'); yl(a, b, 34, '#f3e4c2'); } yl(128, 128, 104, '#e9c98c'); yl(128, 128, 66, '#f3e4c2'); yl(128, 128, 36, '#dc9c7e'); x.strokeStyle = '#dcc79a'; x.lineWidth = 3; x.strokeRect(0, 0, 256, 256); },
  eskiTahta: x => { const R = ['#8f6238', '#83582f', '#9b6d42', '#775029']; for (let i = 0; i < 6; i++) { const y = i * 43; x.fillStyle = R[i * 3 % 4]; x.fillRect(0, y, 256, 43); x.fillStyle = R[(i * 3 + 1) % 4]; x.fillRect((i * 97) % 256, y, 90, 43); x.fillStyle = '#4f331a'; x.fillRect(0, y, 256, 4); x.fillRect((i * 97) % 256, y, 4, 43); x.fillStyle = 'rgba(70,42,18,.35)'; x.fillRect((i * 61) % 200, y + 16, 50, 3); x.fillRect((i * 143) % 200, y + 29, 38, 3); } },
  dama: x => { x.fillStyle = '#f6ead0'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#d9705a'; x.save(); x.translate(128, 128); for (const [a, b] of [[0, 0], [128, 128], [-128, 128], [128, -128], [-128, -128]]) { x.beginPath(); x.moveTo(a, b - 50); x.lineTo(a + 50, b); x.lineTo(a, b + 50); x.lineTo(a - 50, b); x.fill(); } x.fillStyle = '#e8b04a'; for (const [a, b] of [[128, 0], [-128, 0], [0, 128], [0, -128]]) { x.beginPath(); x.moveTo(a, b - 22); x.lineTo(a + 22, b); x.lineTo(a, b + 22); x.lineTo(a - 22, b); x.fill(); } x.restore(); x.strokeStyle = '#e3cda0'; x.lineWidth = 3; for (const q of [0, 128, 256]) { x.beginPath(); x.moveTo(q, 0); x.lineTo(q, 256); x.moveTo(0, q); x.lineTo(256, q); x.stroke(); } },
  mermer: x => { x.fillStyle = '#fbf5f2'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#f5e8e6'; x.fillRect(0, 0, 128, 128); x.fillRect(128, 128, 128, 128); x.lineWidth = 3; for (const [c, a] of [['#e6d3d2', 0], ['#eddfdc', 90], ['#e2cdd0', 170]]) { x.strokeStyle = c; x.beginPath(); x.moveTo(a, 0); x.bezierCurveTo(a + 60, 70, a - 20, 150, a + 50, 256); x.stroke(); } x.strokeStyle = '#d9b77a'; x.lineWidth = 3; for (const q of [0, 128, 256]) { x.beginPath(); x.moveTo(q, 0); x.lineTo(q, 256); x.moveTo(0, q); x.lineTo(256, q); x.stroke(); } x.fillStyle = '#c98aa4'; for (const a of [0, 128, 256]) for (const b of [0, 128, 256]) { x.beginPath(); x.moveTo(a - 17, b); x.lineTo(a, b - 17); x.lineTo(a + 17, b); x.lineTo(a, b + 17); x.fill(); } },
  cakil: x => { x.fillStyle = '#a9cdb6'; x.fillRect(0, 0, 256, 256); const R = ['#e6f3e6', '#d3e8d8', '#f4f8ee', '#c3dccb']; for (let j = 0; j < 6; j++) for (let i = -1; i < 6; i++) { x.fillStyle = R[(i * 3 + j * 5 + 6) % 4]; x.beginPath(); x.ellipse(i * 43 + (j % 2) * 21 + 21, j * 43 + 21, 19, 15, (i + j) % 3 * .4, 0, 7); x.fill(); } },
  gulTas: x => { x.fillStyle = '#d8bcb8'; x.fillRect(0, 0, 256, 256); const R = ['#f3e2dd', '#ecd6d2', '#f8ebe6']; for (let j = 0; j < 4; j++) for (let i = -1; i < 2; i++) { x.fillStyle = R[(i + j * 2 + 3) % 3]; x.fillRect(i * 128 + (j % 2) * 64 + 3, j * 64 + 3, 122, 58); } },
  wc1: x => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.fillStyle = (i + j) % 2 ? '#fbf4e4' : '#d9705a'; x.fillRect(i * 64, j * 64, 64, 64); } x.strokeStyle = '#e8d3b4'; x.lineWidth = 3; for (let q = 0; q <= 256; q += 64) { x.beginPath(); x.moveTo(q, 0); x.lineTo(q, 256); x.moveTo(0, q); x.lineTo(256, q); x.stroke(); } },
  wc2: x => { x.fillStyle = '#3f9fb4'; x.fillRect(0, 0, 256, 256); const R = ['#5fb8c8', '#8fd3da', '#d9f0ee']; for (let j = -1; j < 9; j++) for (let i = -1; i < 5; i++) { const a = i * 64 + (j & 1) * 32 + 32, b = j * 32; x.fillStyle = R[(j + 9) % 2 ? 0 : 1]; x.beginPath(); x.arc(a, b, 31, 0, Math.PI); x.fill(); x.fillStyle = R[2]; x.beginPath(); x.arc(a, b, 11, 0, Math.PI); x.fill(); } },
  wc3: x => { x.fillStyle = '#c9c3b8'; x.fillRect(0, 0, 256, 256); for (let j = -1; j < 5; j++) for (let i = -1; i < 5; i++) { x.fillStyle = !(i & 1) && !(j & 1) ? '#33363c' : '#f6f2ea'; x.beginPath(); const a = i * 64 + 32, b = j * 64 + 32; for (let k = 0; k < 8; k++) x.lineTo(a + Math.cos(k * Math.PI / 4 + .3927) * 33, b + Math.sin(k * Math.PI / 4 + .3927) * 33); x.fill(); } },
  wc4: x => { x.fillStyle = '#eaf1ea'; x.fillRect(0, 0, 256, 256); for (const [a, b] of [[64, 64], [192, 64], [64, 192], [192, 192]]) { x.fillStyle = '#2f7f8f'; x.fillRect(a - 40, b - 40, 80, 80); x.save(); x.translate(a, b); x.rotate(Math.PI / 4); x.fillRect(-40, -40, 80, 80); x.fillStyle = '#eaf1ea'; x.fillRect(-22, -22, 44, 44); x.restore(); x.fillStyle = '#c4573f'; x.beginPath(); x.arc(a, b, 12, 0, 7); x.fill(); } x.strokeStyle = '#b9cfc8'; x.lineWidth = 3; for (const q of [0, 128, 256]) { x.beginPath(); x.moveTo(q, 0); x.lineTo(q, 256); x.moveTo(0, q); x.lineTo(256, q); x.stroke(); } },
  hamTugla: x => { x.fillStyle = '#d8cbbb'; x.fillRect(0, 0, 256, 256); const R = ['#a65a44', '#96503c', '#b3674f', '#8a4836', '#b87a62']; for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { x.fillStyle = R[(i * 3 + j * 7 + 10) % 5]; x.fillRect(i * 64 + (j % 2) * 32 + 2, j * 32 + 2, 60, 28); } },
};
function cavus(x, R, ara) { x.fillStyle = ara; x.fillRect(0, 0, 256, 256); for (let k = 0; k < 4; k++) for (let j = -2; j < 9; j++) { const y = j * 32, a = k % 2 ? 0 : 40, b = 40 - a; x.fillStyle = R[(k * 3 + j * 5 + 20) % 4]; x.beginPath(); x.moveTo(k * 64 + 1, y + a); x.lineTo(k * 64 + 63, y + b); x.lineTo(k * 64 + 63, y + b + 29); x.lineTo(k * 64 + 1, y + a + 29); x.fill(); } }   // balıksırtı parke
// Direkler arasında ampul dizisi; direk: hangi noktalara direk dikileceği
function isikTeli(D_, direk) {
  const tel = [], amp = []; for (let i = 1; i < D_.length; i++) { const [a, b] = [D_[i - 1], D_[i]], f = q => a.map((v, k) => v + (b[k] - v) * q - (k === 1 ? Math.sin(q * Math.PI) * .4 : 0)); for (let k = 0; k < 8; k++) { const p = f(k / 8), r = f((k + 1) / 8), dx = r[0] - p[0], dy = r[1] - p[1], dz = r[2] - p[2], yt = Math.hypot(dx, dz); tel.push(parca(KUTU, '#26262b', p.map((v, n) => (v + r[n]) / 2), [Math.hypot(yt, dy) + .02, .02, .02], [0, -Math.atan2(dz, dx), Math.atan2(dy, yt)])); if (k) amp.push(parca(TOPLAR[0], '#ffffff', [p[0], p[1] - .09, p[2]], [.08, .1, .08])); } }
  for (const i of direk) tel.push(sil('#26262b', [D_[i][0], D_[i][1] / 2, D_[i][2]], .045, D_[i][1])); dunya.add(birlestir(tel, false), new THREE.Mesh(THREE.mergeGeometries(amp), new THREE.MeshBasicMaterial({ color: '#ffe39a' })));
}
function kafeDuvar(l, salon) {
  const K_ = '#26262b', pencere = (x, z, w) => { const y = x < 0 ? 1 : -1; l.push(kut(K_, [x, 1.35, z], [.1, 1.6, w], 0), kut('#bfe0ea', [x + y * .03, 1.35, z], [.08, 1.48, w - .12], 0)); for (const q of [-w / 6, w / 6]) l.push(kut(K_, [x + y * .05, 1.35, z + q], [.06, 1.5, .05], 0)); l.push(kut(K_, [x + y * .05, 1.75, z], [.06, .05, w - .1], 0)); };
  pencere(-6.98, 4.1, 3); pencere(-6.98, -3.2, 2); if (!salon) { pencere(6.98, 4, 3); pencere(6.98, .2, 3); } else { pencere(14.98, 4, 3); pencere(14.98, .2, 3); }
  // tezgâh arkasındaki bar: değirmen, bardaklar, çuvallar
  l.push(kut('#3a2d25', [0, .43, -4.72], [7, .86, .52], 0), kut('#f4f1ea', [0, .89, -4.7], [7.1, .07, .58], 0)); for (let i = -3; i < 4; i++) l.push(kut('#54423a', [i, .43, -4.45], [.9, .7, .03], 0), sil('#d9a65a', [i + .32, .5, -4.42], .025, .04, [Math.PI / 2, 0, 0]));
  for (const x of [-3, -2.6]) l.push(sil('#26262b', [x, 1.06, -4.72], .11, .28), parca(KONI, '#c9a27a', [x, 1.34, -4.72], [.14, .3, .14], [Math.PI, 0, 0])); for (let i = 0; i < 6; i++) l.push(parca(SILLER[0], i % 2 ? '#fffaf0' : '#b0583a', [2.2 + (i % 3) * .3, 1 + (i / 3 | 0) * .16, -4.72], [.1, .15, .1]));
  if (!acik('cam')) for (const [x, r] of [[4.1, '#c9a878'], [4.75, '#b8935f']]) l.push(parca(TOPLAR[1], r, [x, .34, -4.6], [.34, .38, .28]), parca(TOPLAR[0], '#4a2a18', [x, .66, -4.55], [.2, .08, .16]));
  if (!acik('cam')) for (const [x, a, b] of [[4.2, '#b0583a', '#f0c23c'], [5.1, '#2f5f5f', '#f4efe4']]) l.push(kut(K_, [x, 1.8, -4.96], [.72, .95, .06], 0), kut('#f4efe4', [x, 1.8, -4.935], [.64, .87, .05], 0), kut(a, [x, 1.7, -4.92], [.4, .4, .05], 0, [0, 0, .785]), kut(b, [x, 1.98, -4.915], [.2, .2, .05], 0));
  // vitrin çerçevesi ve kapı
  for (const [a, b] of [[-7, -1.35], [1.35, 7]]) { l.push(kut(K_, [(a + b) / 2, 1.72, 6.1], [b - a, .06, .08], 0)); for (let i = 0; i <= 4; i++) l.push(kut(K_, [a + (b - a) * i / 4, 1.22, 6.1], [.06, 1.04, .08], 0)); }
  for (const x of [-1.42, 1.42]) l.push(kut(K_, [x, 1.05, 6.1], [.14, 2.1, .2], 0), top_('#ffe9a8', [x, 2.2, 6.1], .15));
}
function salonDuvar(l, cilt, masaj, gelin) {
  const Y = '#d9b25a', cam = (x, z, w) => { const y = x < 0 ? 1 : -1; l.push(kut(Y, [x, 1.4, z], [.1, 1.5, w], 0), kut('#cfe8f0', [x + y * .03, 1.4, z], [.08, 1.38, w - .12], 0), kut(Y, [x + y * .05, 1.4, z], [.06, 1.4, .05], 0)); for (const q of [-1, 1]) l.push(kut('#e79ab4', [x + y * .1, 1.42, z + q * (w / 2 - .12)], [.09, 1.6, .34], 0)); };
  if (!acik('bekle')) cam(-6.98, 4.1, 2.6); if (!masaj && !gelin) { cam(6.98, 4, 2.6); cam(6.98, -3, 2.6); }
  // arka duvar: beyaz çıtalı paneller, altın bordür, aplikler ve çiçek dizisi
  const ark = acik('bakim'), Z = ark ? ARKA5.z : -5, pan = (z, a, b, n) => { l.push(kut('#fff6f3', [(a + b) / 2, .5, z + .02], [b - a, .96, .05], 0), kut(Y, [(a + b) / 2, .94, z + .03], [b - a, .06, .07], 0)); for (let i = 0; i < n; i++) l.push(kut('#f3d5dd', [a + (b - a) * (i + .5) / n, .48, z + .05], [(b - a) / n - .3, .62, .03], 0)); };
  pan(Z, -7, 7, 10); if (ark) pan(-5, -3.5, 7, 7); l.push(kut(Y, [0, 2.62, Z + .04], [14, .07, .09], 0));
  if (!ark) for (const x of [-1.05, 1.65, 4.35]) l.push(kut(Y, [x, 1.75, -4.93], [.09, .5, .08], 0), top_('#fff0b8', [x, 2.05, -4.86], .11), top_('#fff0b8', [x, 1.45, -4.86], .08)); else bakimRaf(l, Z);
  for (let i = 0; i < 34; i++) { const x = -6.8 + i * .412; l.push(parca(TOPLAR[0], i % 2 ? '#6aa653' : '#558f42', [x, 2.5 + Math.sin(i * 1.1) * .06, Z + .14], [.2, .1, .11])); if (i % 2) l.push(parca(ELMAS, ['#f3a6b4', '#ffffff', '#e06a86'][(i >> 1) % 3], [x, 2.48 + Math.sin(i * 1.1) * .07, Z + .24], [.1, .1, .08])); }
  if (acik('tirnak')) ojeRafi(l, Z); if (acik('hamam')) hamamDuvar(l, Z);
  // vitrin çerçevesi
  for (const [a, b] of [[-7, -1.35], [1.35, 7]]) { l.push(kut(Y, [(a + b) / 2, 1.62, 6.1], [b - a, .06, .08], 0)); for (let i = 0; i <= 3; i++) l.push(kut(Y, [a + (b - a) * i / 3, 1.18, 6.1], [.06, .94, .08], 0)); }
  if (masaj) { for (let i = 0; i < 20; i++) l.push(sil(i % 3 ? '#b8944f' : '#a5823f', [7.45 + i * .39, .5, 1.05], .06, 1)); for (const x of [8.7, 11.5, 14.3]) l.push(sil('#fff3d0', [x, 1.13, .9], .06, .18), top_('#ffb43a', [x, 1.26, .9], [.03, .06, .03])); }
  if (cilt && !acik('hamam')) { const q = acik('cilt2') ? -3.4 : 0; for (let i = 0; i < 9; i++) l.push(parca(TOPLAR[0], i % 2 ? '#6aa653' : '#8fc27a', [-10.8 + i * .42, 1.62 - (i % 3) * .1, q - 1.55], [.24, .22, .1])); for (const x of [-10.6, -9, -7.6]) l.push(parca(ELMAS, '#ffffff', [x, 1.6, q - 1.44], [.1, .1, .06])); }
  if (gelin) { l.push(kut('#fff6f3', [11.1, .5, -4.98], [7.7, 1, .05], 0), kut(Y, [11.1, 1.02, -4.97], [7.7, .06, .07], 0)); for (let i = 0; i < 20; i++) l.push(parca(TOPLAR[0], ['#ffffff', '#f3a6b4', '#6aa653'][i % 3], [7.4 + i * .39, 2.5 + Math.sin(i * .9) * .06, -4.86], [.2, .13, .12])); }
}
function guzellikKur() {                           // kuaför: altın çizgili mermer, saç yıkama yeri, çiçekler, vitrin
  yerDoku(-7, 7, -5, 6.2, .012, 'mermer', 2); ekle(yikamaYap(), 6.2, .7); ekle(cicekVazosu(), -6.6, 1.3); ekle(cicekVazosu(), 6.55, 5.6);
  const cam = new THREE.MeshStandardMaterial({ color: '#f4dfe8', transparent: true, opacity: .16, roughness: .1, depthWrite: false }); for (const x of [-4.17, 4.17]) { const c = new THREE.Mesh(new THREE.PlaneGeometry(5.65, .9), cam); c.position.set(x, 1.18, 6.1); dunya.add(c); }
}
function kafeKur() {                               // parke zemin, tuğla duvar, kitaplık, sarkan lambalar, cam vitrin
  yerDoku(-7, 7, -5, 6.2, .012, 'parke', 2.4); const t = tuval(256, 256, DOKU.hamTugla), m = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.6), new THREE.MeshStandardMaterial({ map: t, roughness: 1 })); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 1.7); m.position.set(0, 1.3, -4.985); m.receiveShadow = true; dunya.add(m);
  O.kafeArka = [m, ekle(kitaplikYap(3.1), -5.35, -4.75), ekle(buyukBitki(), 6.4, -4.5)]; for (const x of [-6.6, 6.6]) ekle(saksiYap(), x, 5.55); ekle(adaLambasi(), 0, -2.2);
  const isik_ = []; for (const x of [-2.55, 0, 2.55]) isik_.push(parca(TOPLAR[0], '#ffffff', [x, 2.13, -2.2], [.11, .11, .11])); dunya.add(new THREE.Mesh(THREE.mergeGeometries(isik_), new THREE.MeshBasicMaterial({ color: '#ffe39a' })));
  const y = yaziTahtasi(['Sütlü kahve', 'Buzlu kahve', 'Günün pastası'], ['kahve', 'kahve', 'kek']); y.position.set(0, 1.92, -4.92); dunya.add(y); O.menu = y;
  const cam = new THREE.MeshStandardMaterial({ color: '#cfeaf2', transparent: true, opacity: .16, roughness: .1, depthWrite: false }); for (const x of [-4.17, 4.17]) { const c = new THREE.Mesh(new THREE.PlaneGeometry(5.65, 1), cam); c.position.set(x, 1.22, 6.1); dunya.add(c); }
}
// Cam salon: siyah çerçeveli limonluk. Çerçeve duvarla, camlar ve çatı kirişleri ayrı durur.
function camDuvar(l) {
  const S_ = '#26262b', X = CAM.x + .1, Z = CAM.z - .1, dik = (x, z, h) => l.push(kut(S_, [x, h / 2, z], [.12, h, .12], 0));
  l.push(kut('#5b6f5c', [0, .2, Z], [2 * X + .1, .4, .2], 0)); for (const y of [.42, 1.5, 2.5]) l.push(kut(S_, [0, y, Z], [2 * X + .1, .07, .1], 0)); for (let i = 0; i <= 8; i++) dik(-X + 2 * X * i / 8, Z, 2.54);
  for (const q of [-X, X]) {
    const k = q < 0 ? acik('kavurma') && KAVURMA.kapi : acik('teras') && TERAS.kapi, p = k ? [[Z, k[0]], [k[1], -5.1]] : [[Z, -5.1]];
    for (const [a, b] of p) { l.push(kut('#5b6f5c', [q, .2, (a + b) / 2], [.2, .4, b - a], 0)); for (const y of [.42, 1.5]) l.push(kut(S_, [q, y, (a + b) / 2], [.1, .07, b - a], 0)); } l.push(kut(S_, [q, 2.5, (Z - 5.1) / 2], [.1, .07, -5.1 - Z], 0));
    for (const z of k ? [k[0], k[1], -5.1] : [1, 2, 3, 4, 5].map(i => Z + (-5.1 - Z) * i / 5)) dik(q, z, 2.54);
  }
  for (const q of [-1, 1]) { dik(q * CAM.kapi, -5.1, 2.5); l.push(kut(S_, [q * (CAM.kapi + X) / 2, 2.46, -5.1], [X - CAM.kapi, .09, .12], 0)); }
}
function camCam() {                               // cam yüzeyler; oda açılınca kapının yeri boşalır
  if (O.camM) { dunya.remove(O.camM); O.camM.geometry.dispose(); }
  const g = [], Z = CAM.z - .1, p = (w, x, z, r) => { const q = new THREE.PlaneGeometry(w, 2.06); q.rotateY(r); q.translate(x, 1.46, z); g.push(q); }; p(14.2, 0, Z, 0);
  for (const y of [-1, 1]) { const k = y < 0 ? acik('kavurma') && KAVURMA.kapi : acik('teras') && TERAS.kapi; for (const [a, b] of k ? [[Z, k[0]], [k[1], -5.1]] : [[Z, -5.1]]) p(b - a, y * (CAM.x + .1), (a + b) / 2, Math.PI / 2); }
  O.camM = new THREE.Mesh(THREE.mergeGeometries(g), new THREE.MeshStandardMaterial({ color: '#cfeaf2', transparent: true, opacity: .17, roughness: .1, depthWrite: false, side: THREE.DoubleSide })); dunya.add(O.camM);
}
const camYanKalk = i => { if (O.camYan[i]) { dunya.remove(O.camYan[i]); O.camYan[i].geometry.dispose(); O.camYan[i] = null; } };
function sogukKur(canli) {                         // bitki adasının yerine soğuk içecek tezgâhı
  if (O.camOrta) { dunya.remove(O.camOrta); O.camOrta.geometry.dispose(); O.camOrta = null; } tezgahKur('soguk', 0, canli, -8.6);
  const y = yaziTahtasi(['Çilekli shake', 'Buzlu latte', 'Oreolu shake'], ['soguk', 'soguk', 'soguk']); y.scale.setScalar(.6); y.position.set(-2.1, 1.05, -8.6); dunya.add(y); O.menu2 = y; ekle(sogukSusYap(), 0, -8.6, canli);
}
function terasKur() {
  const c = TERAS; camYanKalk(1); O.terasM = ekle(terasYap(c), 0, 0); yerDoku(c.x0, c.x1, c.z0, c.z1, c.y + .012, 'teras', 2.4); const y = c.y + 2.5; isikTeli([[c.x0, y, c.z1], [c.x0, y, c.z0], [c.x1, y, c.z0], [c.x1, y, c.z1]], []); isikTeli([[c.x0, y, c.z0], [c.x1, y, c.z1]], []); isikTeli([[c.x1, y, c.z0], [c.x0, y, c.z1]], []);
  dunya.add(new THREE.Mesh(terasCam(c), new THREE.MeshStandardMaterial({ color: '#cfeaf2', transparent: true, opacity: .22, roughness: .1, depthWrite: false, side: THREE.DoubleSide })));
}
function kavurmaKur() {
  const c = KAVURMA; camYanKalk(0); for (const a of O.kavAgac || []) dunya.remove(a); O.kavAgac = [];
  yerDoku(c.x0, -6.98, c.z0, -5, .013, 'koyuParke', 2.4); ekle(kavurmaYap(), 0, 0); O.kavKol = ekle(kavurmaKolu(), -12.1, -11.35); O.kavKol.position.y = .82;
}
function camKur(canli) {
  for (const m of O.kafeArka) { dunya.remove(m); m.geometry.dispose(); } O.kafeArka = []; O.menu.scale.setScalar(.72); O.menu.position.set(0, 1.5, -4.95); if (O.tabela) O.tabela.position.set(0, 0, CAM.z - .1);
  yerDoku(-CAM.x, CAM.x, CAM.z, -5, .012, 'limonluk', 1.8); O.camYan = [-1, 1].map(y => ekle(camBahceYap(y), 0, 0, canli)); O.camOrta = ekle(camOrtaYap(), 0, -8.8, canli);
  const c = camCati(CAM); dunya.add(c); saydamOl(c); isikTeli([[-7, 2.5, -12.9], [-2.4, 2.5, -12.9], [2.4, 2.5, -12.9], [7, 2.5, -12.9]], []);
}
function yerDoku(x0, x1, z0, z1, y, ad, kare = 2) {
  const t = tuval(256, 256, DOKU[ad]), m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), new THREE.MeshStandardMaterial({ map: t, roughness: .95 })); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set((x1 - x0) / kare, (z1 - z0) / kare); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = true; dunya.add(m); return m;
}
function citKur(l, a, b) {
  if (T().sahil) return halatKur(l, a, b, 12, 12.15);
  const n = 7, u = (b - a) / n;
  if (T().kafe) { for (let i = 0; i < 4; i++) { const w = (b - a) / 4, x = a + w * (i + .5); l.push(kut('#33363c', [x, .24, 12.07], [w - .25, .48, .4], 0), kut('#4a3526', [x, .485, 12.07], [w - .33, .02, .32], 0)); for (let k = 0; k < 4; k++) l.push(k % 2 ? parca(TOPLAR[1], '#5f8f4a', [x + (k - 1.5) * .46, .66, 12.07], [.23, .23, .2]) : parca(KONI5, '#8a74b8', [x + (k - 1.5) * .46, .74, 12.07], [.17, .5, .16])); } return; }
  if (T().bufe) { l.push(kut('#f4ecdc', [(a + b) / 2, .12, 12.07], [b - a, .24, .42], 0)); for (let i = 0; i < n; i++) { const x = a + u * (i + .5); l.push(kut(i % 2 ? '#5f9a4a' : '#558f42', [x, .42, 12.07], [u - .02, .42, .36], .08)); for (const [q, e] of [[-.3, .1], [.2, -.06]]) l.push(parca(ELMAS, i % 2 ? '#ffffff' : '#d23a30', [x + q, .66, 12.07 + e], [.075, .075, .075])); } return; }
  for (let i = 0; i < n * 2; i++) for (const [y, k] of [[.14, 0], [.4, .5]]) l.push(kut(['#a89f8b', '#958c78', '#b5ad99'][(i * 2 + (k ? 1 : 0)) % 3], [Math.min(b - u / 4, a + u / 2 * (i + .5 + k * .5)), y, 12.07], [u / 2 - .03, .25, .34], .04)); l.push(kut('#c9c0ab', [(a + b) / 2, .57, 12.07], [b - a, .08, .42], 0));
  for (let i = 1; i < n; i += 2) { const x = a + u * i; l.push(parca(SILLER[1], '#c9724a', [x, .75, 12.07], [.15, .28, .15]), parca(TOPLAR[0], '#4f8f45', [x, .98, 12.07], [.22, .17, .2]), parca(ELMAS, '#d23a30', [x + .08, 1.12, 12.12], [.08, .08, .08]), parca(ELMAS, '#e8637a', [x - .1, 1.09, 12.1], [.08, .08, .08])); }
}
function disKur() {
  if (!acik('bahce') && !T().sahil && !T().kuafor) { O.cimen = cimenYap(); dunya.add(O.cimen); }   // bahçe açılınca kalkar
  const e = O.disEngel, koy = (m, x, z, yon = 0, kx = 0, kz = 0) => { ekle(m, x, z).rotation.y = yon; if (kx) e.push([x - kx, x + kx, z - kz, z + kz]); };
  if (T().bufe) {
    yerDoku(-1.3, 1.3, 6.2, 12.4, .014, 'tugla', 1.3); yerDoku(-40, 40, 12.4, 14.4, .008, 'kilit', 1.6); seritler([...Array(5).keys()].map(i => ['#f6f1e4', -1.7 + i * .85, -1.25 + i * .85, 14.6, 21.5, -.028]).concat([...Array(20).keys()].map(i => [i % 2 ? '#f4c93c' : '#4a4a50', i * 4 - 40, i * 4 - 36, 14.4, 14.56, .03])));
    koy(dondurmaDolabi(), -3.2, 6.85, 0, .75, .4); koy(gazeteLik(), 3.6, 6.7, 0, .7, .3); koy(bisikletYap('#2f7fa8'), -10.7, 10.4, .5, .5, .6); koy(bankYap('#a5663c'), 9.6, 14, Math.PI, .8, .25); koy(bankYap('#a5663c'), -10.2, 14, Math.PI, .8, .25); for (const x of [-11.9, 11.6]) koy(lambaYap('#2f4a3f'), x, 12.2, 0, .15, .15); koy(copKutusu(), 7.9, 14.05, 0, .25, .25); koy(kediYap(), -1.95, 6.8, .4); koy(durakTabela(), 5, 14.1, 0, .1, .1);
  } else if (T().sahil) {
    yerDoku(-1.3, 1.3, 6.2, 12.4, .014, 'tahta', 2.6); koy(tersKayik(), -11.4, 10.6, .5, 1.1, .7); koy(cankurtaran(), -12.2, 5.6, .35, .7, .6); koy(sezlong(), -10.9, 7.9, .2, .5, .9); koy(sorfler(), -8.8, 6.65, 0, .7, .2); koy(kumKale(), 9.3, 6.95, 0, .5, .4); koy(fenerYap(), 8.8, 13.95, 0, .2, .2); koy(fenerYap(), -8.8, 13.95, 0, .2, .2); koy(kabuklar(), 0, 0);
  } else if (T().kuafor) {
    yerDoku(-1.3, 1.3, 6.2, 12.4, .014, 'mermer', 1.3); yerDoku(-40, 40, 12.4, 14.4, .008, 'gulTas', 2.4);
    for (const y of [-1, 1]) { koy(gulBahcesi(y), y * 5.8, 9.3); e.push([y * 5.8 - 3.8, y * 5.8 + 3.8, 7.3, 11.3]); koy(topAgac(1.1), y * 10.6, 7, 0, .3, .3); koy(lambaYap('#c9a24a'), y * 11.6, 12.2, 0, .15, .15); }
    koy(gulKemeri(), 0, 6.75); e.push([-1.7, -1.4, 6.55, 6.95], [1.4, 1.7, 6.55, 6.95]);
    const t = tuval(64, 128, x => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, 64, 128); for (let i = -1; i < 3; i++) { x.fillStyle = i & 1 ? '#c4303c' : '#2f5fa8'; x.beginPath(); x.moveTo(0, i * 64 + 32); x.lineTo(64, i * 64 - 32); x.lineTo(64, i * 64); x.lineTo(0, i * 64 + 64); x.fill(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; O.direk = t;
    for (const x of [-2.35, 2.35]) { koy(berberDiregi(), x, 6.75, 0, .22, .22); const c = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, 1.1, 14, 1, true), new THREE.MeshStandardMaterial({ map: t, roughness: .4 })); c.position.set(x, 1.2, 6.75); dunya.add(c); }
    koy(bankYap('#e79ab4'), 9.8, 14, Math.PI, .8, .25); koy(bankYap('#e79ab4'), -11, 14, Math.PI, .8, .25); koy(bisikletYap('#e06a86'), 11.4, 9.4, .4, .8, .4); koy(durakTabela(), 5, 14.1, 0, .1, .1); koy(copKutusu(), 7.9, 14.05, 0, .25, .25);
  } else if (T().kafe) {
    yerDoku(-1.3, 1.3, 6.2, 12.4, .014, 'beton', 2.6); yerDoku(-40, 40, 12.4, 14.4, .008, 'beton', 3.2); const y = ekle(ayakliTahta(), -2.1, 6.85); y.rotation.y = .25; e.push([-2.5, -1.7, 6.6, 7.1]);
    for (const x of [-6.6, 6.6]) koy(topAgac(.72), x, 6.7, 0, .3, .3); for (const x of [-10.9, 10.9]) koy(topAgac(1.35), x, 11.6, 0, .3, .3); koy(skuterYap('#2f9f8a'), 9.6, 13.95, 0, .6, .2); koy(skuterYap('#26262b'), 10.9, 13.95, 0, .6, .2); koy(bankYap('#c99a6a'), -10.2, 14, Math.PI, .8, .25); for (const x of [-12.4, 12.4]) koy(lambaYap('#26262b'), x, 12.2, 0, .15, .15); koy(bisikletYap('#e8a72c'), -11, 7.6, .3, .8, .4); koy(durakTabela(), 5, 14.1, 0, .1, .1); koy(copKutusu(), -8.3, 14.05, 0, .25, .25);
  } else {
    yerDoku(-1.3, 1.3, 6.2, 12.4, .014, 'arnavut', 1.3); yerDoku(-40, 40, 12.4, 14.4, .008, 'arnavut', 1.8); koy(cesmeYap(), -11, 11, 0, .85, .5); koy(tavlaKosesi(), 11, 11.1, 0, 1.1, .5); for (const x of [-9.4, 9.4]) koy(eskiFener(), x, 14.05, 0, .15, .15); koy(bisikletYap('#7a2f28'), 11.2, 7.1, 1.4, .8, .35); koy(bankYap('#5f3a1e'), -11.4, 14, Math.PI, .8, .25); koy(cinarYap(), -12.2, 8);
  }
}
// Mahalle kahvesi: altı ahşap lambri, üstü badana
function lambri(l, x0, x1, z0, z1, h) {
  const y = Math.min(h - .08, 1.05), w = x1 - x0, b = z1 - z0, u = Math.max(w, b), c = [(x0 + x1) / 2, (z0 + z1) / 2], n = Math.round(u / .5); l.push(kut('#7d5230', [c[0], y / 2, c[1]], [w + .05, y, b + .05], 0)); if (h > 1) l.push(kut('#55361f', [c[0], y, c[1]], [w + .09, .08, b + .09], 0));
  for (let i = 1; i < n; i++) { const q = -u / 2 + u * i / n; l.push(kut('#65411f', w > b ? [c[0] + q, y / 2, c[1]] : [c[0], y / 2, c[1] + q], w > b ? [.035, y, b + .07] : [w + .07, y, .035], 0)); }
}
function kahveDuvar(l, salon) {
  const avlu = acik('avlu');
  const pencere = (x, z, w) => { const y = x < 0 ? 1 : -1; l.push(kut('#55361f', [x, 1.66, z], [.1, .96, w], 0), kut('#a9cfd6', [x + y * .03, 1.66, z], [.08, .8, w - .16], 0), kut('#55361f', [x + y * .05, 1.66, z], [.07, .84, .06], 0), kut('#fffaf0', [x + y * .07, 1.47, z], [.05, .38, w - .14], 0), kut('#55361f', [x + y * .08, 1.67, z], [.05, .035, w - .08], 0)); for (const a of [-1, 1]) l.push(kut('#a83a2c', [x + y * .09, 1.66, z + a * (w / 2 - .1)], [.07, .96, .26], 0)); };
  const resim_ = (x, y, z, r1, r2, yon) => { const w = yon ? [.06, .62, .5] : [.5, .62, .06], q = (k, e) => yon ? [x + yon * k, y + e, z] : [x, y + e, z + k], b = (a, h) => yon ? [.05, h, a] : [a, h, .05]; l.push(kut('#8a6a2f', [x, y, z], w, 0), kut(r1, q(.02, 0), b(.38, .5), 0), kut(r2, q(.035, -.12), b(.38, .24), 0)); };
  pencere(-6.98, 4.1, 2.1); resim_(-6.98, 1.7, -3, '#d8c79a', '#7a8f5a', 1); if (!salon) { pencere(6.98, 3.6, 2.1); pencere(6.98, -.4, 2.1); resim_(6.98, 1.7, -3, '#b9cdd6', '#5f7f8a', -1); } else { pencere(14.98, 3.4, 2.1); pencere(14.98, -.6, 2.1); resim_(14.98, 1.7, -3.4, '#d8c79a', '#8a5a3a', -1); if (!acik('turnuva')) { for (const [x, a, b] of [[8.6, '#b9cdd6', '#5f7f8a'], [9.5, '#d8c79a', '#7a8f5a'], [13.4, '#e3c7a0', '#8a5a3a']]) resim_(x, 1.75, -4.96, a, b, 0); for (let i = 0; i < 3; i++) l.push(kut('#55361f', [11.45, 1.5 + i * .4, -4.86], [2, .05, .28], 0)); for (let i = 0; i < 4; i++) l.push(sil('#e0b23a', [10.75 + i * .47, 1.62 + (i % 2) * .4, -4.86], .08, .18), top_('#f0cb5a', [10.75 + i * .47, 1.76 + (i % 2) * .4, -4.86], [.12, .09, .1])); } }
  if (avlu) for (const x of [-5.1, -4.1]) l.push(kut('#55361f', [x, 1.2, -4.95], [.1, .5, .3], 0)); else { resim_(-2.55, 1.85, -4.96, '#d8c79a', '#7a8f5a', 0); resim_(-.9 + 1.95, 1.85, -4.96, '#b9cdd6', '#5f7f8a', 0);
  // sarkaçlı saat, bardak rafı
  l.push(kut('#5f3a1e', [-1.75, 1.75, -4.93], [.44, 1.05, .16], 0), parca(KONI, '#5f3a1e', [-1.75, 2.36, -4.93], [.3, .2, .1]), sil('#fffaf0', [-1.75, 1.98, -4.86], .17, .05, [Math.PI / 2, 0, 0]), kut('#26262b', [-1.75, 2.03, -4.82], [.025, .12, .02], 0), kut('#26262b', [-1.71, 1.98, -4.82], [.09, .025, .02], 0), kut('#e0b23a', [-1.75, 1.58, -4.84], [.03, .3, .02], 0), sil('#e0b23a', [-1.75, 1.42, -4.83], .07, .03, [Math.PI / 2, 0, 0]));
  for (const y of [1.55, 2.02]) { l.push(kut('#7d5230', [4.1, y, -4.86], [5, .06, .28], 0)); for (let i = 0; i < 11; i++) { const x = 1.8 + i * .46; l.push(y < 2 ? parca(SILLER[0], '#c4481f', [x, y + .12, -4.86], [.06, .18, .06]) : parca(SILLER[0], i % 3 ? '#2f6f9f' : '#fffaf0', [x, y + .13, -4.86], [.1, .2, .1])); } } }
  if (avlu) { l.push(kut('#7d5230', [3.6, 1.06, -5.1], [6.2, .07, .42], 0)); for (let i = 0; i < 13; i++) l.push(parca(SILLER[0], i % 4 === 3 ? '#fffaf0' : '#c4481f', [.9 + i * .45, 1.18, -5.12 + (i % 2) * .1], [.06, .18, .06])); }   // alçak duvarın üstünde bardaklar
  // önde teneke kutularda sardunyalar, kapı direkleri
  for (const [a, b] of [[-6, -2.1], [2.1, 6]]) for (let i = 0; i < 5; i++) { const x = a + i * (b - a) / 4; l.push(parca(SILLER[1], ['#e0b23a', '#c4382c', '#3f7f9f'][i % 3], [x, .92, 6.1], [.15, .32, .15]), parca(SILLER[1], '#d9dde0', [x, 1.08, 6.1], [.155, .03, .155]), parca(TOPLAR[0], '#4f8f45', [x, 1.2, 6.1], [.24, .17, .2])); for (const [u, v] of [[-.12, .08], [.12, .1], [0, -.06]]) l.push(parca(ELMAS, i % 2 ? '#e8637a' : '#d23a30', [x + u, 1.34, 6.1 + v], [.085, .085, .085])); }
  for (const x of [-1.42, 1.42]) l.push(kut('#55361f', [x, .85, 6.1], [.2, 1.7, .24], 0), kut('#2e6b4a', [x, 1.74, 6.1], [.3, .1, .34], 0));
}
// Çınar altı avlu: tuğla zemin, taş duvar, ortada çınar ve çepeçevre bank
function avluDuvar(l) {
  const tas = (x0, x1, z0, z1, h) => { const w = x1 - x0, b = z1 - z0, u = Math.max(w, b), c = [(x0 + x1) / 2, (z0 + z1) / 2]; l.push(kut('#d8cdb2', [c[0], h / 2, c[1]], [w, h, b], 0), kut('#b5573a', [c[0], h + .05, c[1]], [w + .16, .12, b + .16], 0)); const n = Math.round(u * 1.1); for (let i = 0; i < n; i++) { const q = -u / 2 + u * (i + .5) / n, y = .25 + (i * 7 % 5) / 5 * (h - .5), r = ['#c4b797', '#e4dbc4', '#bfae8a'][i % 3]; l.push(kut(r, w > b ? [c[0] + q, y, c[1]] : [c[0], y, c[1] + q], w > b ? [.5, .22, b + .05] : [w + .05, .22, .5], 0)); } };
  tas(-11.2, 7.2, -16.2, -16, 2.6); if (acik('cardak')) { tas(-11.2, -11, -16, CARDAK.kapi[0], 1.05); tas(-11.2, -11, CARDAK.kapi[1], -5.2, 1.05); } else tas(-11.2, -11, -16, -5.2, 1.05); if (acik('turnuva')) { tas(7, 7.2, -16, TURNUVA.kapi[0], 1.05); tas(7, 7.2, TURNUVA.kapi[1], -5.2, 1.05); for (const z of TURNUVA.kapi) l.push(kut('#55361f', [7.1, .95, z], [.26, 1.9, .2], 0), kut('#a83a2c', [7.1, 1.95, z], [.36, .1, .3], 0)); } else tas(7, 7.2, -16, -5.2, 1.05); tas(-11.2, -7.2, -5.2, -5, 1.05);
  for (let i = 0; i < 9; i++) { const x = -9.2 + i * 1.75; if (Math.abs(x + 1.8) < 3.6) continue; l.push(kut('#8a5a34', [x, 1.5, -15.9], [.7, .2, .22], 0), parca(TOPLAR[0], '#4f8f45', [x, 1.68, -15.88], [.36, .16, .16]), parca(ELMAS, i % 2 ? '#e8637a' : '#d23a30', [x - .16, 1.79, -15.8], [.09, .09, .09]), parca(ELMAS, '#f3b0c0', [x + .16, 1.77, -15.8], [.09, .09, .09])); }
  for (const x of AVLU.kapi) { l.push(kut('#55361f', [x, .95, -5.1], [.2, 1.9, .26], 0), kut('#2e6b4a', [x, 1.95, -5.1], [.3, .1, .36], 0)); }
}
function avluKur(canli) {
  yerDoku(-11, 7, -16, -4.96, .012, 'avluTugla', 2.2); if (O.wcAgac) { dunya.remove(O.wcAgac); O.wcAgac = null; }
  O.menu.position.set(.95, 1.62, -4.92); if (O.tabela) O.tabela.position.set(AVLU.x - .5, 0, -16.1);
  ekle(avluYap(), 0, 0); ekle(cinarBank(AVLU.r), AVLU.x, AVLU.z, canli); const t = ekle(ulucinar(), AVLU.x, AVLU.z); t.geometry.translate(AVLU.x, 0, AVLU.z); t.position.set(0, 0, 0); saydamOl(t); O.cinar = t;
  isikTeli([[-10.8, 2.9, -15.7], [AVLU.x - .4, 3.1, AVLU.z], [-10.8, 2.9, -5.6]], [0, 2]); isikTeli([[6.8, 2.9, -15.7], [AVLU.x + .4, 3.1, AVLU.z], [6.8, 2.9, -5.6]], [0, 2]);
}
// Avlunun sağ üst köşesinde gözleme sacı, üstünde kiremitli sundurma
function gozlemeKur(canli) {
  tezgahKur('gozleme', 4.3, canli, -14.2); ekle(sundurmaYap(), 4.3, -15.2);
  const c = sundurmaCati(); c.geometry.translate(4.3, 0, -15.2); dunya.add(c); saydamOl(c);
  const y = yaziTahtasi(['Peynirli gözleme', 'Patatesli gözleme', 'Ispanaklı gözleme'], ['gozleme', 'gozleme', 'gozleme']); y.scale.setScalar(.62); y.position.set(2.1, 1.3, -15.86); dunya.add(y); O.menu3 = y;
}
function cardakKur() {
  const c = CARDAK; if (O.cardakAgac) { dunya.remove(O.cardakAgac); O.cardakAgac = null; }
  O.cardakM = ekle(cardakYap(c), 0, 0); yerDoku(c.x0, c.x1, c.z0, c.z1, c.y + .012, 'teras', 2.6); kilim(-15.4, -9.4, 5.6, 5.2).position.y = c.y + .024;
  const u = cardakUst(c); dunya.add(u); saydamOl(u, () => N.x < -11.2);
}
// Turnuva odası: bordo halı, kupa dolabı, kürsü, puan tahtası ve flamalar
function turnuvaKur() {
  yerDoku(6.98, 19, -16, -4.98, .013, 'koyuParke', 2.6); ekle(turnuvaYap(), 0, 0);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 1.65), new THREE.MeshStandardMaterial({ roughness: 1, map: tuval(512, 256, x => {   // solda afiş, sağda puan durumu
    x.fillStyle = '#7a1f2b'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#26352e'; x.fillRect(256, 0, 256, 256); x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeStyle = '#e8c04a'; x.lineWidth = 6; x.strokeRect(10, 10, 236, 236); x.strokeStyle = '#a5713f'; x.lineWidth = 10; x.strokeRect(261, 5, 246, 246);
    x.fillStyle = '#ffe9a8'; x.font = YAZI(40); x.fillText('BÜYÜK', 128, 56); x.font = YAZI(66); x.fillText('OKEY', 128, 116); x.font = YAZI(34); x.fillText('TURNUVASI', 128, 176); x.font = YAZI(26); x.fillText('Ödül: 1 kupa', 128, 216);
    x.fillStyle = '#ffd97a'; x.font = YAZI(32); x.fillText('PUANLAR', 384, 40); x.font = YAZI(28); [['Rıza', 4], ['Hasan', 3], ['Kel Ali', 2], ['Dede', 1]].forEach(([a, n], i) => { x.fillStyle = '#fffaf0'; x.textAlign = 'left'; x.fillText(a, 280, 88 + i * 42); x.textAlign = 'right'; x.fillText(n, 486, 88 + i * 42); });
  }) })); p.position.set(9.55, 1.6, -15.92); dunya.add(p); O.menu2 = p;
}
function kilim(x, z, w, h) {                       // dokuma kilim: iç içe baklava ve şeritler
  const t = tuval(256, 192, c => { c.fillStyle = '#9c2f28'; c.fillRect(0, 0, 256, 192); c.fillStyle = '#e8d5a8'; c.fillRect(10, 10, 236, 172); c.fillStyle = '#2d4a5f'; c.fillRect(16, 16, 224, 160); c.fillStyle = '#a8362c'; c.fillRect(28, 28, 200, 136); for (let i = 0; i < 15; i++) { c.fillStyle = i % 2 ? '#e8d5a8' : '#d9a23a'; for (const y of [22, 170]) { c.beginPath(); c.moveTo(24 + i * 15, y - 5); c.lineTo(31 + i * 15, y); c.lineTo(24 + i * 15, y + 5); c.lineTo(17 + i * 15, y); c.fill(); } } for (const a of [64, 128, 192]) [['#e8d5a8', 34], ['#2d4a5f', 27], ['#d9a23a', 18], ['#9c2f28', 9]].forEach(([r, q]) => { c.fillStyle = r; c.beginPath(); c.moveTo(a - q * .9, 96); c.lineTo(a, 96 - q * 1.7); c.lineTo(a + q * .9, 96); c.lineTo(a, 96 + q * 1.7); c.fill(); }); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 1 })); m.rotation.x = -Math.PI / 2; m.position.set(x, .024, z); m.receiveShadow = true; dunya.add(m); return m;
}
function kahveKur() {                              // mozaik zemin, soba, sedir, televizyon
  const g = karolu('#fff', '#fff', -7, 7, -5, 6.2, .01, 1), t = tuval(256, 256, x => { for (const [a, b, r] of [[0, 0, '#cdbb95'], [128, 0, '#b9a57c'], [0, 128, '#b9a57c'], [128, 128, '#cdbb95']]) { x.fillStyle = r; x.fillRect(a, b, 128, 128); } const R = ['#8a7350', '#efe3c6', '#9c6a4a', '#6f7a68']; for (let i = 0; i < 260; i++) { x.fillStyle = R[i % 4]; x.fillRect(i * 73 % 253, i * 151 % 251, 3 + i % 4, 3 + i % 3); } x.strokeStyle = '#96835d'; x.lineWidth = 2; for (const q of [0, 128, 256]) { x.beginPath(); x.moveTo(q, 0); x.lineTo(q, 256); x.moveTo(0, q); x.lineTo(256, q); x.stroke(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5.6, 4.5); g.material.map = t; kilim(-.4, 1.4, 3.4, 2.7); kilim(-5.05, -3.35, 3.4, 1.5);
  ekle(sobaYap(), -.4, 1.6); ekle(sedirYap(), -5.05, -4.5); for (const x of [-6.6, 6.6]) ekle(saksiYap(), x, 5.55);
  const kor = new THREE.Mesh(new THREE.PlaneGeometry(.34, .2), new THREE.MeshBasicMaterial({ color: '#ff8a2e' })); kor.position.set(-.4, .5, 2.005); dunya.add(kor);
  const m = yaziTahtasi(['Tavşan kanı çay', 'Köpüklü kahve', 'Veresiye yok!'], ['cay', 'turk', '']); m.scale.setScalar(.8); m.position.set(-.35, 1.75, -4.9); dunya.add(m); O.menu = m;
  const mac = tuval(256, 160, x => { x.fillStyle = '#3f9a4a'; x.fillRect(0, 0, 256, 160); x.fillStyle = '#48a854'; for (let i = 0; i < 256; i += 64) x.fillRect(i, 0, 32, 160); x.strokeStyle = '#eaf6e4'; x.lineWidth = 4; x.strokeRect(10, 24, 236, 126); x.beginPath(); x.moveTo(128, 24); x.lineTo(128, 150); x.moveTo(154, 87); x.arc(128, 87, 26, 0, 7); x.stroke(); [[60, 60], [92, 110], [150, 70], [190, 118], [206, 62], [112, 84]].forEach(([a, b], i) => { x.fillStyle = i % 2 ? '#fff' : '#c4382c'; x.fillRect(a, b, 9, 15); }); x.fillStyle = '#fff'; x.beginPath(); x.arc(136, 100, 5, 0, 7); x.fill(); x.fillStyle = '#1c2230'; x.fillRect(0, 0, 100, 20); x.fillStyle = '#fff'; x.font = YAZI(15); x.fillText('1 - 1   89\'', 12, 15); });
  const tv = new THREE.Mesh(new THREE.PlaneGeometry(1.24, .76), new THREE.MeshBasicMaterial({ map: mac, toneMapped: false })); tv.position.set(-4.6, 1.94, -4.53); tv.rotation.x = .12; dunya.add(tv);
}
// Uzun barın bir parçası: camın önünde yan yana iki yüksek tabure, oturan dışarı bakar
function barKur(ad, canli) {
  const [x, z] = MASA[ad], g = new THREE.Group(); g.add(barYap()); ekle(g, x, z, canli);
  for (const yon of [-1, 1]) { const q = x + yon * .82, kirli = esya(kirliGeo); kirli.position.set(q, 1.1, z + .05); kirli.visible = false; dunya.add(kirli); O.koltuk.push({ x: q, z: z + .78, mx: x, mz: z, gen: 1, yon, bahce: false, bar: true, tx: q, tz: z + .08, sx: q, sz: z + 1.7, don: Math.PI, dolu: null, kirli, kirliMi: false, temiz: 0, tut: null, ad, g, ty: 1.1, yuk: .34 }); }
}
function masaKur(ad, canli) {
  if (ad.startsWith('cam')) return barKur(ad, canli);
  const isk = K.sube === 2 && ISKELE[ad], [x, z] = masaYeri(K.sube, ad), bahce = ad.startsWith('bahce'), avlu = ad.startsWith('avlu'), sofra = ad.startsWith('cardak'), teras = ad.startsWith('teras'), tadim = ad.startsWith('tadim'), gen = ad.startsWith('turnuva') ? 1.3 : 1, alt = sofra ? CARDAK.y : teras ? TERAS.y : 0, ty = sofra ? alt + .33 : teras ? alt + .5 : .78, okey = T().okey, g = new THREE.Group(); g.add(masaYap(teras ? 13 : tadim ? 14 : sofra ? 11 : avlu ? 10 : gen > 1 ? 12 : okey ? 3 : bahce ? T().sahil ? 7 : T().kafe ? 9 : 1 : isk ? 2 : T().sahil ? 6 : T().kafe ? ad.startsWith('masa') ? 8 : 4 : T().bufe ? 5 : 0));
  if (bahce && !okey) { const s = new THREE.Mesh(new THREE.ConeGeometry(1.25, .5, 8), new THREE.MeshStandardMaterial({ color: T().sahil ? '#e3c078' : T().tente, transparent: true, opacity: T().sahil ? .5 : .32, flatShading: true })); s.position.y = 2; g.add(s); }
  ekle(g, x, z, canli); g.position.y = alt; const grup = { k: [], m: null, sure: 0 };
  for (const [yon, yz] of sofra || teras ? [[-1, 0], [1, 0], [0, -1]] : tadim || okey && !avlu ? [[-1, 0], [1, 0], [0, -1], [0, 1]] : [[-1, 0], [1, 0]]) {
    const kirli = esya(kirliGeo); kirli.position.set(x + yon * .3, ty, z - .08); kirli.visible = false; dunya.add(kirli);
    // tx, tz: tabağın yeri; sx, sz: servis yaparken durulan yer; don: oturanın baktığı yön
    const k = { x: x + yon * gen, z: z + yz * gen, mx: x, mz: z, gen, yon, bahce: bahce || teras, tx: x + yon * .35 * gen, tz: z + yz * .35 * gen, sx: yon ? x + yon * gen : x + .95 * gen, sz: yon ? z + .85 * gen : z + yz * gen, don: Math.atan2(-yon, -yz), dolu: null, kirli, kirliMi: false, temiz: 0, tut: null, ad, g, ty, yerde: sofra }; grup.k.push(k); O.koltuk.push(k);
  }
  if (okey) O.masa.push(grup);
}
// Balık Ekmek'te ve Kahveci'de masalar yer değiştirmez: her bölgenin masaları tek modelde toplanır
function masaTopla() {
  if (K.sube < 2 || K.sube > 4) return; for (const m of O.masaM || []) { dunya.remove(m); m.geometry.dispose(); } O.masaM = [];
  const b = {}; for (const g of new Set(O.koltuk.map(k => k.g))) { const ad = O.koltuk.find(k => k.g === g).ad; (b[ad.replace(/[A-F\d]$/, '')] ||= []).push(g); }
  for (const l of Object.values(b)) for (const n of [0, 1]) { const p = l.map(g => g.children[n]).filter(Boolean); if (!p.length) continue;
    l.forEach(g => { g.scale.setScalar(1); g.updateWorldMatrix(false, true); });
    let m; if (n) { m = new THREE.Mesh(THREE.mergeGeometries(p.map(o => o.geometry.clone().applyMatrix4(o.matrixWorld))), p[0].material); } else m = topla(p); dunya.add(m); O.masaM.push(m); }
  for (const l of Object.values(b)) for (const g of l) dunya.remove(g);
}
function tezgahKur(tur, x, canli, z = -3.6, ad = tur) {
  const m = ekle(tezgahYap(tur), x, z, canli), y = Array.from({ length: YIGIN }, (_, i) => { const e = esya(ESYA[tur].geo); e.position.set(x + .38 + (i % 2) * .44, 1.03 + (i >> 1) * ESYA[tur].h, z); if (tur === T().ana) e.scale.setScalar(.85); e.visible = false; dunya.add(e); return e; });
  O.tezgah[ad] = { tur, x, z, onZ: z + 1.15, m, y, adet: 0, ilerle: 0, usta: false, ym: yigin(y) }; if (K.sube === 1 && yuvAcik()) istasyonYap(ad); if (T().sahil && acik('arka') && tur !== 'midye' && ad !== 'balik2') arkaServis(O.tezgah[ad]);
}
// Tezgâhtaki yığın tek seferde çizilir. y yalnız yerleri tutar, sahnede O.yigin modelleri durur.
function yigin(l) {
  const m = new THREE.InstancedMesh(l[0].geometry, MAT, l.length); m.castShadow = l[0].castShadow; m.receiveShadow = l[0].receiveShadow; l.forEach((e, i) => { e.updateMatrix(); m.setMatrixAt(i, e.matrix); dunya.remove(e); });
  m.computeBoundingSphere(); m.count = 0; m.visible = false; dunya.add(m); return m;
}
const yiginGoster = (m, n) => { m.count = Math.min(n, m.instanceMatrix.count); m.visible = n > 0; };
const ustaKoy = t => { const u = kisiYap(t.tur === 'gozleme' ? gozlemeciYap() : ustaYap(), t.ux ?? t.x, t.uz ?? t.z - .9, 0); if (t.don) u.don = u.m.rotation.y = t.don; t.usta = true; t.ustaK = u; O.usta.push(u); };
// Tezgâhı yuvarlak mutfaktaki yerine koyar. Dolap gövdesi kalkar, yalnız makinesi kalır.
function istasyonYap(ad) {
  const t = O.tezgah[ad], o = .9, [x, z, a] = yuvNokta(ad, 2.27); dunya.remove(t.m); O.buyuyen = O.buyuyen.filter(b => b.m !== t.m); t.m.geometry.dispose(); t.m = ekle(tezgahYap(t.tur, true), x, z); t.m.rotation.y = a; t.m.scale.setScalar(o);
  t.y.forEach((e, i) => { const u = (.38 + (i % 2) * .44) * o; e.position.set(x + Math.cos(a) * u, .95 + (i >> 1) * ESYA[t.tur].h, z - Math.sin(a) * u); e.rotation.y = a; }); dunya.remove(t.ym); t.ym.dispose(); t.ym = yigin(t.y);
  [t.x, t.onZ] = yuvNokta(ad, 3.45); [t.gx, t.gz] = yuvNokta(ad, 3.35); [t.ux, t.uz] = yuvNokta(ad, 1.25); t.z = z; t.don = a; t.yuv = true;
  if (t.ustaK) { t.ustaK.x = t.ux; t.ustaK.z = t.uz; t.ustaK.don = a; }
}
function masaTasi() {                              // yuvarlak mutfağa yer açmak için kenardaki masalar kayar, oturan müşteri de onlarla gider
  for (const k of O.koltuk) if (YUV.masa[k.ad]) { const [x, z] = YUV.masa[k.ad], a = x - k.mx, b = z - k.mz, m = k.dolu; if (!a && !b) continue; for (const q of ['x', 'mx', 'tx', 'sx']) k[q] += a; for (const q of ['z', 'mz', 'tz', 'sz']) k[q] += b; k.kirli.position.x += a; k.kirli.position.z += b; k.g.position.set(x, 0, z);
    if (m) { if (m.hal === 'gel') git(m, k.x, k.z); else if (m.oturur && m.hal !== 'wcde') { m.x += a; m.z += b; if (m.tabak) m.tabak.forEach(e => { e.position.x += a; e.position.z += b; }); } } }
  for (const g of O.garson) { if (g.is && g.is.y && g.is.y.tut === g) g.is.y.tut = null; g.is = null; g.yol = []; }
}
function kisiYap(m, x, z, hiz) { m.position.set(x, 0, z); dunya.add(m); return { m, x, z, hiz, yol: [], elde: [], don: 0, adim: 0, elG: null }; }
function elVer(k) { k.elG = new THREE.Group(); k.elG.position.set(0, .82, .52); k.m.add(k.elG); return k; }
function elCiz(k) { k.elG.clear(); let y = 0; for (const t of k.elde) { const e = esya(ESYA[t].geo); e.position.y = y; k.elG.add(e); y += ESYA[t].h; } }

function yuvarlakAc(canli) {
  if (canli) { for (const ad of Object.keys(O.tezgah)) if (!O.tezgah[ad].yuv) istasyonYap(ad); masaTasi(); }
  yerDoku(7.2, 14.4, -5.2, -5, .013, 'altigen', 1.6);
  const h = new THREE.Mesh(new THREE.CircleGeometry(4.3, 48), new THREE.MeshStandardMaterial({ map: tuval(512, 512, halkaDoku), roughness: .9 })); h.rotation.x = -Math.PI / 2; h.position.set(YUV.x, .02, YUV.z); h.receiveShadow = true; dunya.add(h);
  ekle(yuvarlakYap(), YUV.x, YUV.z); if (!O.tezgah.sucuk) O.yuvOn = ekle(yuvOnYap(), YUV.x, YUV.z); O.yuvTabela = ekle(yuvTabelaYap(T().ad, T().tente, T().ana), YUV.x, YUV.z);
}
const kirGeo = () => birlestir([top_('#8a7440', [0, .02, 0], [.42, .015, .3]), top_('#8a7440', [.5, .02, .25], [.2, .014, .16]), kut('#fffdf6', [-.3, .05, .35], [.18, .05, .12], .02)]).geometry;
const wcler = () => O.tuvalet2 ? [O.tuvalet, O.tuvalet2] : O.tuvalet ? [O.tuvalet] : [], wcBos = () => wcler().find(w => !w.dolu && !w.kirliMi), wcKirli = () => wcler().find(w => w.kirliMi);
function ac(id, canli = true) {
  if (MASA[id]) masaKur(id, canli);
  if (id === 'salon') { if (K.sube === 2) iskeleKur(canli); else if (!T().kafe) yerDoku(7, 15, -5, 6, .012, T().okey ? 'eskiTahta' : 'altigen', T().okey ? 3 : 1.6); }
  if (id === 'salon' && T().okey) kilim(9.9, 1, 3, 4.4);
  if (id === 'arka' && T().sahil) platformKur(canli);
  else if (id === 'arka') {                        // fayans, menü ve tabela yeni arka duvara geçer
    yerDoku(-11.1, 7.21, -16, -5, .012, 'dama', 2.4); dunya.remove(O.fayans); O.fayans.geometry.dispose(); O.fayans = fayans(-11, 7, -15.985); O.menu.position.set(1.6, 1.72, -15.9); if (O.tabela) O.tabela.position.set(-2, 0, -16.1);
    for (const x of [-10.4, 6.4]) ekle(saksiYap(), x, -15.4, canli); O.disEngel.push([-10.8, -10, -15.8, -15], [6, 6.8, -15.8, -15]);
  }
  if (id === 'buyuk') { yerDoku(7.2, 21, -16, -5, .012, 'yildiz', 1.8); yerDoku(11.6, 14.4, -5.2, -5, .014, 'altigen', 1.6); if (T().bufe) { fayans(7.2, 21, -15.985); const m = yaziTahtasi(); m.position.set(14.2, 1.72, -15.9); dunya.add(m); O.menu2 = m; } }
  if (id === 'tezgah2' || id === 'ayran2') { const [tur, x] = id === 'tezgah2' ? ['tost', 10.6] : ['ayran', 17.8]; tezgahKur(tur, x, canli, -14.6, tur + '2'); ustaKoy(O.tezgah[tur + '2']); }
  if (id === 'cam') camKur(canli); if (id === 'soguk') sogukKur(canli); if (id === 'teras') terasKur(); if (id === 'kavurma') kavurmaKur();
  if (id === 'avlu') avluKur(canli);
  if (id === 'gozleme') gozlemeKur(canli);
  if (id === 'cardak') cardakKur();
  if (id === 'turnuva') turnuvaKur();
  if (id === 'uzun') uzunKur(canli);
  if (id === 'midye') midyeKur(canli);
  if (id === 'yuzen') yuzenKur(canli);
  if (id === 'fener') fenerKur(canli);
  if (id === 'balik2') { tezgahKur('balik', 27.2, canli, -6.6, 'balik2'); ustaKoy(O.tezgah.balik2); }
  if (id === 'yuvarlak') yuvarlakAc(canli);
  if (id === 'izgara') {                           // öndeki boş bölmeye ızgara gelir, menüye de yazılır
    if (O.yuvOn) { dunya.remove(O.yuvOn); O.yuvOn.geometry.dispose(); O.yuvOn = null; } tezgahKur('sucuk', 7.1, canli);
    const m = O.menu, y = O.menu = yaziTahtasi(['Kaşarlı tost', 'Sucuk ekmek', 'Köpüklü ayran'], ['tost', 'sucuk', 'ayran']); y.position.copy(m.position); dunya.remove(m); dunya.add(y);
  }
  if (id === 'bahce') { if (O.cimen) { dunya.remove(O.cimen); O.cimen.geometry.dispose(); O.cimen = null; } if (O.disEngel) { for (const [a, b] of [[-9.6, -1.3], [1.3, 9.6]]) yerDoku(a, b, 6.2, 12, .008, T().bufe ? 'karo' : T().sahil ? 'kum' : T().kafe ? 'teras' : 'tas', T().sahil ? 4 : T().kafe ? 2.6 : 2); } else zemin(T().bahce, -9.6, 9.6, 6.2, 12, .008); if (T().okey) ekle(asmaYap(), 0, 0, canli); if (T().kafe) for (const y of [-1, 1]) isikTeli([[y * 9.45, 2.7, 6.75], [y * 9.45, 2.7, 11.7], [y * 1.6, 2.7, 11.7]], [0, 1, 2]); }
  if (id === 'salon' && T().kafe) { yerDoku(7, 15, -5, 6, .016, 'koyuParke', 2.4); ekle(kitaplikYap(7.5), 11.05, -4.75); const h = new THREE.Mesh(new THREE.CircleGeometry(1.7, 24), new THREE.MeshStandardMaterial({ color: '#c9a878', roughness: 1 })); h.rotation.x = -Math.PI / 2; h.position.set(12.4, .024, 1); h.receiveShadow = true; dunya.add(h); }
  if (id === T().yan) tezgahKur(id, T().yanX, canli, T().adaZ);
  if (id === 'kasiyer') { O.kasiyer = kisiYap(kasiyerYap(), KASA.x + .85, KASA.z, 0); O.kasiyer.don = -Math.PI / 2; };
  if (id === 'temizlikci') O.temizlikci = paspasVer(kisiYap(temizlikciYap(), 0, T().adaZ ? -.9 : -1.6, 2.4));
  if (id === 'sube') durakKur(canli);
  if (id === 'paket') paketKur(canli);
  if (id === 'tuvalet' && T().bufe) {              // iki kabin, iki lavabo
    yerDoku(-11.1, -7, -5, 6, .012, 'wc1', 1.2); ekle(wcYap(), 0, 0); if (O.wcAgac) { dunya.remove(O.wcAgac); O.wcAgac = null; }
    const w = x => { const kir = esya(kirGeo()); kir.position.set(x + .05, .02, -2.7); kir.visible = false; dunya.add(kir); return { x, z: -3.82, dolu: null, kullanim: 0, kirliMi: false, kir, temiz: 0, tut: null }; }; O.tuvalet = w(-10); O.tuvalet2 = w(-8);
  } else if (id === 'tuvalet') {
    yerDoku(-11, -7, -1.6, 2, .012, 'wc' + K.sube, 1.2); ekle(klozetYap(), -10, -1.1, canli);
    const kir = esya(kirGeo()); kir.position.set(-9.7, .02, .2); kir.visible = false; dunya.add(kir);
    O.tuvalet = { x: -10, z: -.62, dolu: null, kullanim: 0, kirliMi: false, kir, temiz: 0, tut: null };
  }
  if (T().kuafor) kuaforAc(id, canli);
  else if (id.startsWith('usta')) { ustaKoy(O.tezgah[{ usta1: T().ana, usta2: T().yan, usta3: { 2: 'midye', 3: 'soguk', 4: 'gozleme' }[K.sube] || 'sucuk' }[id]]); }
  if (id.startsWith('garson')) O.garson.push(elVer(kisiYap(garsonYap(T().onluk), { garson1: -.6, garson2: .6, garson3: 0, garson4: 1.2, garson5: -1.2, garson6: 1.8, garson7: -1.8 }[id], T().adaZ ? -.9 : -1.4, 2.5)));
}

const SIS = new THREE.Fog('#a9d9ee', 26, 62);
function gokAyar() { gokIsik.groundColor.set(G.acik ? '#f3dfc2' : '#b08a68'); sahne.background.set(G.acik ? '#a9d9ee' : T().gok); sahne.fog = G.acik ? SIS : null; }
function sokakKur() {                              // yolun karşısındaki apartmanlar
  const l = []; ['#e8b48c', '#f0d9ae', '#b9cfb0', '#e3a3a0', '#cdbfe0', '#f2cf87', '#a9c8d6'].forEach((r, i) => {
    const x = -27 + i * 9, h = 6.5 + (i * 37 % 4) * 1.3; l.push(kut(r, [x, h / 2, 25], [8.4, h, 5], .05), kut('#a5563c', [x, h + .15, 25], [8.8, .3, 5.4], .05), kut('#6b4a35', [x, 1, 22.45], [1.3, 2, .1], .02));
    for (let k = 0; k < 3; k++) for (const u of [-2.7, 0, 2.7]) { const y = 1.5 + k * 2.1; if (y > h - .9 || (!k && !u)) continue; l.push(kut('#fffaf0', [x + u, y, 22.47], [1.4, 1.3, .08], .02), kut('#7fb0c4', [x + u, y, 22.42], [1.15, 1.05, .08], .02)); }
  }); const m = birlestir(l, false); m.position.z = 3; dunya.add(m); zemin('#d9cfbd', -40, 40, 22, 26, .02);
}
function denizKur() {                              // hareket eden su
  const t = tuval(256, 256, x => { x.fillStyle = '#48b0c8'; x.fillRect(0, 0, 256, 256); x.lineCap = 'round'; for (let i = 0; i < 16; i++) { const a = i * 97 % 256, b = i * 61 % 256; x.strokeStyle = i % 3 ? '#5cc0d4' : '#86d8e4'; x.lineWidth = i % 3 ? 7 : 4; for (const q of [0, -256]) { x.beginPath(); x.moveTo(a + q, b); x.quadraticCurveTo(a + q + 22, b - 12, a + q + 44, b); x.quadraticCurveTo(a + q + 60, b + 9, a + q + 78, b); x.stroke(); } } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(21, 20); const m = zemin('#ffffff', -40, 65, -50, 50, -.7); m.material.map = t; m.material.roughness = .35; O.deniz = t;
}
function iskeleKur(canli) {
  const m = O.iskeleM = iskeleYap(acik('uzun'), acik('midye'), acik('fener')); dunya.add(m); if (canli) { m.position.set(7.2, 0, 0); m.scale.set(.01, 1, 1); O.uzayan = { m, t: 0 }; }
  const k = kayikYap(); k.position.set(9.6, -.62, 4.3); k.rotation.y = .25; dunya.add(k); O.sallanan.push({ m: k, y: -.62 });
}
// Teknenin arkasında, denizin üstünde kazıklı ahşap platform. Tuvaletin arkasını da kaplar.
function platformKur(canli) {
  if (canli && O.kayikM) { dunya.remove(O.kayikM); O.kayikM.geometry.dispose(); O.kayikM = ekle(balikciKayigi(true), 0, 0); }
  const s = new THREE.Shape(); [[-11.2, 1.8], [-7.2, 1.8], [-7.2, 3], [-4.6, 3], [-4.6, 5.9], [7.2, 5.9], [7.2, 14.2], [-11.2, 14.2]].forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y));   // y burada -z
  const t = tuval(512, 512, DOKU.platform); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / 4, 1 / 4); t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshStandardMaterial({ map: t, roughness: .95 })); m.rotation.x = -Math.PI / 2; m.position.y = .014; m.receiveShadow = true; dunya.add(m);
  const p = O.platformM = platformYap(acik('uzun')); dunya.add(p); if (canli) { p.position.set(0, 0, -5.9); p.scale.set(1, 1, .01); O.uzayan = { m: p, t: 0, z: true }; }
  if (O.wcAgac) { dunya.remove(O.wcAgac); O.wcAgac = null; } O.arkaDeniz.forEach((k, i) => k.position.set(...[[-6, -.62, -16.4], [3.6, -.62, -16.2], [-1.4, -.62, -17.6], [1.2, -.62, -19], [8.8, -.62, -7.6]][i]));
  if (O.tabela) O.tabela.position.set(-2, 0, -14.1); for (const ad in O.tezgah) if (ad !== 'midye' && ad !== 'balik2') arkaServis(O.tezgah[ad]);
}
// Platformdan denize uzanır, ara köprüyle eski iskeleye iner: dükkânın çevresinde tur atılır
function uzunKur(canli) {
  const m = O.uzunM = uzunYap(acik('yuzen'), acik('fener')); dunya.add(m); O.arkaDeniz[4].position.set(9.8, -.62, -5.2);
  if (canli) {                                     // iki eski korkuluk, geçit açık hâliyle yenilenir
    for (const [ad, yap] of [['iskeleM', iskeleYap], ['platformM', platformYap]]) { dunya.remove(O[ad]); for (const c of O[ad].children) c.geometry.dispose(); dunya.add(O[ad] = yap(true)); }
    m.position.set(7.2, 0, 0); m.scale.set(.01, 1, 1); O.uzayan = { m, t: 0 };
  }
}
// Midye kayığı eski iskelenin kuzey kenarına yanaşır, tezgâhı kayığın içindedir
const yanasiyor = ad => O.yanasan.some(y => y.ad === ad);
// Yüzen salon uzun iskelenin arkasına bağlanır. Yanaşana kadar biniş kapalıdır.
function yuzenKur(canli) {
  const m = yuzenYap(); dunya.add(m); saydamOl(m.kulube); saydamOl(m.yelken, () => Math.cos(DON_.a) < -.2 && N.z < -12 && N.x > 7 && N.x < 19);
  if (canli) { dunya.remove(O.uzunM); for (const c of O.uzunM.children) c.geometry.dispose(); dunya.add(O.uzunM = uzunYap(true)); O.yanasan.push({ ad: 'yuzen', m, x: 0, u: 26, t: 0 }); m.position.x = 26; }
}
// Fener meydanı denizden yükselir, bir köprüyle uzun iskeleye, bir köprüyle eski iskeleye bağlanır
const FENER = { x: 24.2, z: -5.3, r: 5 };
function fenerKur(canli) {
  const m = denizFeneriYap(), t = tuval(1024, 1024, meydanDoku); t.anisotropy = 4;
  const y = new THREE.Mesh(new THREE.CircleGeometry(FENER.r - .02, 48), new THREE.MeshStandardMaterial({ map: t, roughness: .92 })); y.rotation.x = -Math.PI / 2; y.position.set(FENER.x, .012, FENER.z); y.receiveShadow = true; m.add(y); dunya.add(m); O.fenerM = m; saydamOl(m.kule);
  if (canli) {
    for (const [ad, yap] of [['iskeleM', () => iskeleYap(true, true, true)], ['uzunM', () => uzunYap(true, true)]]) { dunya.remove(O[ad]); for (const c of O[ad].children) c.geometry.dispose(); dunya.add(O[ad] = yap()); }
    O.yanasan.push({ ad: 'fener', m, dik: 8, t: 0 }); m.position.y = -8;
  }
}
// Yuvarlağın dışı denizdir: dar şeritlerle kapatılır, köprülerin hizası açık kalır
function fenerEngel() {
  const e = [[14.95, 40, -11.2, -10.1], [19, 40, -.5, 12.3], [23.1, 25.3, -9.8, -7.7]], R2 = (FENER.r - .3) ** 2;
  for (let i = 0; i < 24; i++) { const a = -10.1 + i * .4, b = a + .4, w = Math.sqrt(Math.max(0, R2 - Math.max((a - FENER.z) ** 2, (b - FENER.z) ** 2))), sol = i > 0 && i < 5 || i > 18 && i < 23 ? 0 : 1; if (sol) e.push([b < -7.7 ? 14.95 : 19, FENER.x - w, a, b]); e.push([FENER.x + w, 40, a, b]); }
  return e;
}
// Gece fenerin ışığı döner
function fenerIsik(g) { const f = O.fenerM; if (!f) return; const i = f.isin, v = R.kesinti ? 0 : g; i.visible = v > .02; if (i.visible) { i.rotation.y = O.t * .55; i.material.opacity = v; } f.cam.material.color.copy(f.koyu).lerp(f.parlak, v); }
function meydanDoku(x) {                             // halka halka tahta, ortada pusula gülü
  const C = 512, R = ['#d3b388', '#c9a677', '#dcc09a', '#bd9767', '#cfae82'], yay = (r, a, b, k) => { x.beginPath(); x.moveTo(C, C); x.arc(C, C, r, a, b); x.closePath(); x.fillStyle = k; x.fill(); };
  [[512, 40], [400, 32], [288, 24]].forEach(([r, n], h) => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; yay(r, a, b + .01, R[(i * 3 + h) % 5]); x.strokeStyle = '#94754c'; x.lineWidth = 3; x.beginPath(); x.moveTo(C, C); x.lineTo(C + Math.cos(a) * r, C + Math.sin(a) * r); x.stroke(); } x.lineWidth = 7; x.strokeStyle = h ? '#7d6240' : '#6f4a2d'; x.beginPath(); x.arc(C, C, r - 3, 0, 7); x.stroke(); });
  yay(176, 0, 7, '#f3ead6'); x.lineWidth = 16; x.strokeStyle = '#2f8fa8'; x.beginPath(); x.arc(C, C, 168, 0, 7); x.stroke();
  for (const [n0, u, e, k1, k2] of [[.7854, 104, 26, '#e0a92e', '#f3cf6a'], [0, 146, 32, '#1f3f63', '#4f86ad']]) for (let i = 0; i < 4; i++) { const a = n0 + i * 1.5708; for (const [y, k] of [[1, k1], [-1, k2]]) { x.beginPath(); x.moveTo(C, C); x.lineTo(C + Math.cos(a) * u, C + Math.sin(a) * u); x.lineTo(C + Math.cos(a + y * .7854) * e, C + Math.sin(a + y * .7854) * e); x.closePath(); x.fillStyle = k; x.fill(); } }
  yay(15, 0, 7, '#c4382c');
}
function midyeKur(canli) {
  tezgahKur('midye', 16.6, false, -4.55); const t = O.tezgah.midye, y = yaziTahtasi(['Midye dolma', 'Bol limonlu', 'Acılı, acısız'], ['midye', 'midye', 'midye']); t.onZ = -3.3; t.gx = 16.7; t.gz = -3.25;
  t.m.add(midyeKayigi()); y.scale.setScalar(.62); y.position.set(-1.2, 1.72, -1.16); t.m.add(y);
  if (canli) { dunya.remove(O.iskeleM); for (const c of O.iskeleM.children) c.geometry.dispose(); dunya.add(O.iskeleM = iskeleYap(true, true)); O.yanasan.push({ ad: 'midye', m: t.m, x: 16.6, u: 14, t: 0 }); t.m.position.x += 14; }
}
function arkaServis(t) {                           // tezgâhın teknenin arka küpeştesindeki servis tahtası
  if (t.ikram || t.arkaZ) return; t.arkaZ = -6.3; ekle(servisTahtasi(), t.x, -5.62);
  t.y2 = [0, 1, 2].map(i => { const e = esya(ESYA[t.tur].geo); e.position.set(t.x - .5 + i * .5, .84, -5.62); if (t.tur === T().ana) e.scale.setScalar(.85); e.visible = false; dunya.add(e); return e; }); t.ym2 = yigin(t.y2);
}
// K.sube'deki şubeyi baştan kurar (oyun açılınca ve şubeye ilk gidişte)
// Dükkân kurulunca yeri hiç değişmeyen eşyalar bölge bölge tek modele toplanır. O'nun içinde tutulanlara (sonradan kımıldayan, kalkan) dokunulmaz.
function sabitTopla() {
  const dur_ = new Set([duvarlar, G.ic]), gez = (v, k) => { if (!v || typeof v !== 'object' || k > 5) return; if (v.isObject3D) { dur_.add(v); return; } if (v.isMaterial || v.isTexture || v.isBufferGeometry) return; for (const a of v instanceof Map || v instanceof Set ? [...v.values()] : Object.values(v)) gez(a, k + 1); }; gez(O, 0);
  const b = {}; for (const m of dunya.children) { if (!m.isMesh || m.isInstancedMesh || m.material !== MAT || m.children.length || !m.visible || dur_.has(m)) continue; m.updateWorldMatrix(false, false); const k = new THREE.Box3().setFromObject(m).getCenter(new V3()); (b[[k.x < -11.5 ? 0 : k.x < 7 ? 1 : 2, k.z < -5 ? 0 : k.z < 6.5 ? 1 : 2, m.castShadow]] ||= []).push(m); }
  for (const l of Object.values(b)) { if (l.length < 2) continue; const g = topla(l); g.castShadow = l[0].castShadow; dunya.add(g); for (const m of l) dunya.remove(m); }
}
// Oturup kımıldamadan duran dayılar: aynı görünümde olanlar tek seferde çizilir, ekranın uzağında kalanlar hiç çizilmez
const DAYI_Y = { f: new THREE.Frustum(), m: new THREE.Matrix4(), k: new THREE.Sphere(new V3(), 2.6), n: 16 };
function dayiYigin() {
  if (!T().okey) return; const Y = O.dayiY ||= new Map(); for (const y of Y.values()) y.count = 0;
  kam.updateMatrixWorld(); DAYI_Y.f.setFromProjectionMatrix(DAYI_Y.m.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse));
  for (const m of O.musteri) {
    const g = m.m; if (!m.grup || g.pozu !== 'otur') { g.visible = true; continue; }
    g.visible = false; DAYI_Y.k.center.set(m.x, 1, m.z); if (!DAYI_Y.f.intersectsSphere(DAYI_Y.k)) continue;
    let y = Y.get(g.govdeM.geometry); if (!y) { y = new THREE.InstancedMesh(g.govdeM.geometry, MAT, DAYI_Y.n); y.castShadow = y.receiveShadow = true; y.frustumCulled = false; y.count = 0; Y.set(g.govdeM.geometry, y); dunya.add(y); }
    if (y.count >= DAYI_Y.n) { g.visible = true; continue; } g.updateMatrix(); y.setMatrixAt(y.count++, g.matrix); y.instanceMatrix.needsUpdate = true;
  }
  for (const y of Y.values()) y.visible = y.count > 0;
}
function subeKur() {
  dunya = new THREE.Group(); duvarlar = null; G.ic = null; O = yeniO();
  if (K.sube !== 2) {
    zemin('#a9c98d', -40, 40, -30, 12.4, -.03); zemin('#d9cfbd', -40, 40, 12.4, 14.4, .0); zemin('#6b6a6c', -40, 40, 14.4, 25, -.04);
    seritler([...Array(20).keys()].map(i => ['#f4ecd4', i * 3 - 30, i * 3 - 28.6, 17.6, 17.8, -.025])); sokakKur();
    for (const [x, z, s] of [...(T().okey ? [] : [[-12, 8, 1.1]]), [12.2, 9.6, 1.2], [-14, 3, 1.3], [-13.5, -4.2, 1.2], [19.4, -1.8, 1.2], [17.2, 4, 1], [-9.2, -4.6, 1.1]]) { const a = ekle(agacYap(), x, z); a.scale.setScalar(s); if ((T().bufe || T().okey) && x === -9.2) O.wcAgac = a; if (T().okey && x === -13.5) O.cardakAgac = a; if ((T().kafe || T().kuafor) && z < -4) (O.kavAgac ||= []).push(a); }
  } else {
    denizKur(); zemin('#f0dca6', -40, 7.2, -2.95, 12.4, -.03, 1.2); zemin('#f0dca6', -40, -8.2, -30, -2.95, -.03, 1.2); zemin('#f0dca6', 7.2, 10.2, 6.2, 12.4, -.03, 1.2); zemin('#c99a63', -40, 40, 12.4, 14.4, .0, 1.2);
    zemin('#e2c98c', 7.2, 7.9, -2.95, 6.9, -.5, .6); zemin('#e2c98c', -8.2, -7.4, -30, -2.95, -.5, .6); zemin('#e2c98c', 10.2, 10.9, 6.2, 12.4, -.5, .6);   // ıslak kum
    seritler([...Array(48).keys()].map(i => ['#b4844f', i - 24, i - 23.95, 12.4, 14.4, .006]));
    for (const [x, z, s] of [[-12, 8, 1.1], [-14, 3.5, 1.25], [-13.4, -4.2, 1.2], [-9.2, -4.8, 1]]) { const a = ekle(palmiyeYap(), x, z); a.scale.setScalar(s); if (x === -9.2) O.wcAgac = a; }
  }
  zemin(K.sube !== 2 ? '#d9cfbd' : '#d6ac74', -1.3, 1.3, 6.2, 12.4, .004); if (T().bufe || T().sahil || T().okey || T().kafe || T().kuafor) O.disEngel = []; if (T().bufe) bufeKur(); else if (T().sahil) sahilKur(); else if (T().okey) kahveKur(); else if (T().kafe) kafeKur(); else if (T().kuafor) guzellikKur(); else karolu(...T().yer, -7, 7, -5, 6.2, .01);
  ekle(kasaYap(T().ahsap), KASA.x, KASA.z); O.kasa = { sira: [], t: 0 }; if (T().kuafor) kuaforKur(); else { masaKur('masa1'); tezgahKur(T().ana, T().anaX, undefined, T().adaZ); } for (const id of S().acik) ac(id, false); if (K.sube !== 1) durakKur(false);
  if (T().bufe || T().sahil || T().okey || T().kafe || T().kuafor) disKur();
  const onT = ekle(tabelaYap(T().ad, T().tente, T().ana), -6.6, 12.35); if (T().sahil) { const p = onT.children.find(c => c.material.map).clone(); p.rotation.y = Math.PI; p.position.z *= -1; onT.add(p); }   // döndürünce arkadan da okunur
  O.tabela = ekle(tabelaYap(T().ad, T().tente, T().ana, true), acik('arka') ? -2 : 0, acik('arka') ? T().sahil ? -14.1 : -16.1 : -5.1); if (acik('avlu')) O.tabela.position.set(AVLU.x - .5, 0, -16.1); if (acik('cam')) O.tabela.position.set(0, 0, CAM.z - .1); if (K.sube === 5 && acik('bakim')) O.tabela.position.set(0, 0, ARKA5.z - .1);
  ekle(panoYap(), 6.6, 12.4); O.pano = { x: 6.6, z: 12.4 }; if (K.onay && K.onay[K.sube]) onayKur();
  duvarKur(); kareleriKur(); masaTopla(); if (T().okey || T().kafe || T().kuafor) sabitTopla();
}

/* ---------- YOL BULMA (kareli ızgara üstünde) ---------- */
const HC = .4, GX = -19.6, GZ = -17.2, GW = 123, GH = 84; let izgara = new Uint8Array(GW * GH);
const kapali = (x, z, r) => engel.some(e => x > e[0] - r && x < e[1] + r && z > e[2] - r && z < e[3] + r);
function izgaraKur() { izgara = new Uint8Array(GW * GH); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) izgara[j * GW + i] = kapali(GX + i * HC, GZ + j * HC, .26) ? 1 : 0; }
function hucre(x, z) {
  const ci = Math.max(0, Math.min(GW - 1, Math.round((x - GX) / HC))), cj = Math.max(0, Math.min(GH - 1, Math.round((z - GZ) / HC))); let en = cj * GW + ci, eu = 1e9;
  if (!izgara[en]) return en;
  for (let j = Math.max(0, cj - 3); j <= Math.min(GH - 1, cj + 3); j++) for (let i = Math.max(0, ci - 3); i <= Math.min(GW - 1, ci + 3); i++) if (!izgara[j * GW + i]) { const u = (GX + i * HC - x) ** 2 + (GZ + j * HC - z) ** 2; if (u < eu) { eu = u; en = j * GW + i; } }
  return en;
}
const gorur = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .15); for (let i = 1; i < n; i++) if (kapali(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, .24)) return false; return true; };
function yolBul(x0, z0, x1, z1) {
  const b = hucre(x0, z0), s = hucre(x1, z1), once = new Int32Array(GW * GH).fill(-1), q = [s]; once[s] = s;
  for (let h = 0; h < q.length && once[b] < 0; h++) { const c = q[h], i = c % GW, j = c / GW | 0; for (const [a, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = i + a, r = j + d, n = r * GW + p; if (p >= 0 && r >= 0 && p < GW && r < GH && once[n] < 0 && !izgara[n]) { once[n] = c; q.push(n); } } }
  if (once[b] < 0) return [[x1, z1]];
  const ham = []; for (let c = b; ; c = once[c]) { ham.push([GX + c % GW * HC, GZ + (c / GW | 0) * HC]); if (c === s) break; }
  const yol = [ham[0]]; let i = 0; while (i < ham.length - 1) { let j = Math.min(ham.length - 1, i + 40); while (j > i + 1 && !gorur(ham[i], ham[j])) j--; yol.push(ham[j]); i = j; }
  yol.shift(); yol.push([x1, z1]); return yol;
}
function git(k, x, z) { k.yol = yolBul(k.x, k.z, x, z); }
function yuru(k, d) {                              // hedefe vardıysa true
  let kalan = k.hiz * d; k.yuruyor = k.yol.length > 0;
  while (k.yol.length && kalan > 0) { const [hx, hz] = k.yol[0], dx = hx - k.x, dz = hz - k.z, u = Math.hypot(dx, dz); if (u > .02) k.don = Math.atan2(dx, dz); if (u <= kalan) { k.x = hx; k.z = hz; kalan -= u; k.yol.shift(); } else { k.x += dx / u * kalan; k.z += dz / u * kalan; kalan = 0; } }
  return !k.yol.length;
}
// Kımıldamadan duran kişinin gövdesi, kolları ve bacakları tek modelde çizilir (5 çizim yerine 1). Aynı kişinin duruşu bir kez hazırlanır.
function pozVer(g, p) {
  const uz = [...g.bacak, ...g.kol], b = g.govdeM ||= g.children.find(c => c.isMesh && !uz.includes(c)); g.pozu = p; g.asil ||= b.geometry;
  if (p) { const h = g.asil.poz ||= {}; if (!h[p]) { h[p] = THREE.mergeGeometries([g.asil.clone(), ...uz.map(u => { u.updateMatrix(); return u.geometry.clone().applyMatrix4(u.matrix); })]); h[p].golge = g.asil.golge; } b.geometry = h[p]; } else b.geometry = g.asil;
  for (const u of uz) u.visible = !p;
}
function canlandir(k, d, hiz = 1) {
  k.m.position.x = k.x; k.m.position.z = k.z; if (O.arka) return;   // görünmeyen dükkânda kol bacak oynatılmaz
  let f = k.don - k.m.rotation.y; f = Math.atan2(Math.sin(f), Math.cos(f)); k.m.rotation.y += f * Math.min(1, d * 12);
  const s = k.yuruyor ? 1 : 0; k.adim += d * 11 * hiz * s; const a = Math.sin(k.adim) * .75 * s, otur = k.oturur;
  k.m.bacak[0].rotation.x = otur ? -1.45 : a; k.m.bacak[1].rotation.x = otur ? -1.45 : -a;
  const tasir = k.elde && k.elde.length; k.m.kol.forEach((c, i) => c.rotation.x = tasir ? -1.25 : k.isli ? -1 + Math.sin(O.t * 13 + i * 2) * .3 : otur ? -.6 : (i ? a : -a));
  const p = s && !otur || k.isli && !tasir ? '' : (otur ? 'otur' : 'ayakta') + (tasir ? 'Tasir' : ''); if ((k.m.pozu || '') !== p) pozVer(k.m, p);
  k.m.position.y = (otur ? k.koltuk && k.koltuk.yerde && k.hal !== 'wcde' ? -.15 : k.koltuk && k.koltuk.yuk && k.hal !== 'wcde' ? .14 + k.koltuk.yuk : .14 : Math.abs(Math.sin(k.adim)) * .07 * s) + yukseklik(k.x, k.z);
}

/* ---------- EKRAN YAZILARI ---------- */
const gec = new V3();
function yaz(m, x, y, z, buyuk) { if (O.hizli || O.arka) return; const e = document.createElement('div'); e.textContent = m; if (buyuk) { e.className = 'buyuk'; e.style.left = '50%'; e.style.top = 30 + 10 * ($('yazilar').querySelectorAll('.buyuk').length % 5) + '%'; } else { gec.set(x, y, z).project(kam); if (Math.abs(gec.x) > 1 || Math.abs(gec.y) > 1 || gec.z > 1) return; e.style.left = (gec.x + 1) * 50 + '%'; e.style.top = (1 - gec.y) * 50 + '%'; } $('yazilar').append(e); setTimeout(() => e.remove(), buyuk ? 2400 : 1200); }
function ucur(geo, a, b, son) { if (O.hizli || O.arka) { son && son(); return; } const m = esya(geo); dunya.add(m); O.ucan.push({ m, a, b, t: 0, son }); }
const hap = (id, m) => { if ($(id).textContent !== m) $(id).textContent = m; };
function paraYaz() {
  hap('para', Math.floor(K.para) + ' ₺'); hap('sevAd', 'Seviye ' + K.seviye); const a0 = SEVIYE_PUAN(K.seviye), g = Math.round((puan() - a0) / (SEVIYE_PUAN(K.seviye + 1) - a0) * 100) + '%'; if ($('sevCubuk').style.width !== g) $('sevCubuk').style.width = g;
  haritaYaz();
  const gn = K.gun, bitti = kapandi() && basladi && !dur && !iceride(); hap('saat', `${gn.no}. gün ${saatYaz(gn.saat)}`); $('saat').classList.toggle('gece', kapandi()); if ($('kapat').hidden === bitti) $('kapat').hidden = !bitti;
  const p = O.paket && O.paket.s;
  const gl = T().kuafor && gelinBek(); hap('paketHap', gl ? `Gelin hazırlanıyor (${Math.ceil(gl.sure)})` : p ? `Paket: ${Object.entries(p.istek).filter(e => e[1]).map(([t, n]) => `${n} ${URUN[t]}`).join(', ')} (${Math.ceil(p.kalan)})` : '');
  hap('olayHap', R.kesinti ? `Elektrik yok! (${Math.ceil(R.kesinti.kalan)})` : gn.olay ? OLAYLAR[gn.olay].ad : K.olay && K.olay.id ? `Yarın: ${OLAYLAR[K.olay.id].ad}` : ''); $('olayHap').classList.toggle('yarin', !R.kesinti && !gn.olay); ozelKutu(); if ($('nokta').hidden === gorevHaber()) $('nokta').hidden = !gorevHaber();
}

/* ---------- MÜŞTERİ ---------- */
// Izgara açıksa bazı müşteriler tost yerine sucuk ekmek, midye kayığı varsa balık yerine midye ister. Ustası yokken az istenir, Nuri dükkânda değilken hiç istenmez.
function sucukla(i) {
  const ek = { 1: 'sucuk', 2: 'midye', 4: 'gozleme' }[K.sube], t = O.tezgah[ek]; if (!t) return i; const a = T().ana, s = i[a] > 0 && Math.random() < (t.usta ? .35 : O.arka ? 0 : .12) ? 1 : 0;
  return { [a]: i[a] - s, [ek]: s, [T().yan]: i[T().yan] };
}
const toplam = m => Object.values(m.istek).reduce((a, b) => a + b, 0);
function balonCiz(m) {
  if (O.arka) return;
  const o = Math.max(0, Math.min(10, Math.ceil((m.oran ?? m.kalan / (m.sabir || SABIR)) * 10))), im = Object.values(m.istek).join('-') + '-' + o + (m.oran === undefined ? '' : 'i'); if (m.im === im) return; m.im = im;
  const tur = [...(m.hizmet ? [m.hizmet] : []), ...Object.keys(m.istek).filter(t => m.istek[t])], w = Math.max(100, 40 + tur.length * (m.hizmet ? 58 : 92)), ar = m.hizmet ? 58 : 92, ek = m.isim ? 34 : 0;
  const t = tuval(w, 120 + ek, x => {
    if (ek) { x.textAlign = 'center'; x.textBaseline = 'middle'; let b = 30; x.font = YAZI(b); while (x.measureText(m.isim).width > w - 10) x.font = YAZI(--b); x.lineWidth = 7; x.lineJoin = 'round'; x.strokeStyle = '#4d3a2e'; x.strokeText(m.isim, w / 2, 19); x.fillStyle = '#fff6e2'; x.fillText(m.isim, w / 2, 19); x.textAlign = 'left'; x.translate(0, ek); }
    x.fillStyle = '#fffaf0'; x.strokeStyle = '#c98a3a'; x.lineWidth = 4; x.beginPath(); x.roundRect(4, 4, w - 8, 92, 24); x.fill(); x.stroke(); x.beginPath(); x.moveTo(w / 2 - 12, 94); x.lineTo(w / 2, 114); x.lineTo(w / 2 + 12, 94); x.fill();
    tur.forEach((n, i) => { ikon(x, n, (m.hizmet ? (w - (tur.length - 1) * ar) / 2 : 48) + i * ar, 42, m.hizmet && i ? .85 : 1.05); if (m.hizmet) return; x.fillStyle = '#4a2412'; x.font = YAZI(34); x.textBaseline = 'middle'; x.fillText(m.istek[n], 78 + i * 92, 44); });
    x.fillStyle = '#e6d6b8'; x.beginPath(); x.roundRect(20, 75, w - 40, 11, 6); x.fill(); x.fillStyle = m.oran !== undefined ? '#4b91c9' : o > 5 ? '#4caf3c' : o > 2 ? '#f2a51c' : '#e0372b'; x.beginPath(); x.roundRect(20, 75, Math.max(11, (w - 40) * o / 10), 11, 6); x.fill();
  });
  if (!m.balon) { m.balon = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false })); m.balon.renderOrder = 5; dunya.add(m.balon); } else m.balon.material.map.dispose();
  m.balon.material.map = t; m.balon.material.needsUpdate = true; const bs = G.acik ? .5 : 1; m.balon.scale.set(w / 120 * bs, bs * (120 + ek) / 120, 1); m.balon.position.set(m.x, (G.acik ? 2.12 : 2.55) + ek / 240 * bs + yukseklik(m.x, m.z), m.z);
}
function balonSil(m) { if (m.balon) { dunya.remove(m.balon); m.balon.material.map.dispose(); m.balon.material.dispose(); m.balon = null; } }
const ISIM = ['Ayşe', 'Mert', 'Zeynep', 'Can', 'Elif', 'Emre', 'Defne', 'Kaan', 'Selin', 'Burak', 'Ece', 'Deniz', 'Hakan', 'Melis', 'Umut', 'Nazlı', 'Derya', 'Kerem', 'Buse', 'Onur', 'Ceren', 'Barış', 'Sude', 'Tolga', 'Gizem', 'Serkan', 'Yasemin', 'Volkan', 'İrem', 'Pelin', 'Cem', 'Esra', 'Ege', 'Tuğçe', 'Arda', 'Beren', 'Sinan', 'Furkan', 'Aslı', 'Kemal', 'Dilara', 'Yusuf', 'Ebru', 'Okan', 'Simge', 'Levent', 'Nil', 'Alper'];
function musteriGel() {
  if (kapandi() || O.kasa.sira.length >= KASA.enCok || T().kafe && O.arka && !O.kasiyer) return; if (T().okey) return okeyGel(); if (T().kuafor) return kuaforGel();
  if (T().sahil && acik('arka') && O.koltuk.filter(k => k.dolu && (k.dolu.hal === 'bekle' || k.dolu.hal === 'gel')).length >= Math.max(8, O.garson.length * 3) + (O.arka ? 0 : 2)) return;   // garsonlar yetişemeyecekse yeni müşteri kapıdan girmez, kızan olmaz
  const bos = O.koltuk.filter(k => !k.dolu && !k.kirliMi && !(k.bahce && olayMi('yagmur'))); if (!bos.length) return; const okul = K.sube === 1 && olayMi('okul') && olayCarpan() < 1 && Math.random() < .75, k = rs(bos), y = Math.random() < .5 ? -1 : 1;
  const png = !okul && T().konuk && k.bahce && Math.random() < .7, ad = png ? T().konuk : rs(Object.keys(KISILER).filter(a => !O.sonAd.includes(a))), r = Math.random() * 3 | 0,
    m = kisiYap(okul ? kopya('okullu' + r, () => okulluYap(r)) : kopya(ad + (png ? '' : r), () => png ? penguen(ad === 'marti') : karakter({ ...KISILER[ad], govde: KIYAFET[ad][r], ortu: KISILER[ad].ortu && ORTU[r] })), y * 13, 13.4, 2.7 + Math.random() * .5);
  O.sonAd = [...O.sonAd, ad].slice(-3); m.koltuk = k; m.hal = 'gel'; m.istek = { [T().ana]: 1 + (Math.random() < .4) + (png ? 1 : 0), [T().yan]: O.tezgah[T().yan] && Math.random() < (olayMi('sicak') && K.sube < 3 ? .95 : .5) ? 1 : 0 }; if (olayMi('sicak') && K.sube < 3 && m.istek[T().yan] && Math.random() < .4) m.istek[T().yan] = 2; m.kalan = SABIR; if (T().kafe && /^(cam|teras|tadim)/.test(k.ad)) m.kalan = m.sabir = SABIR * 1.35; k.dolu = m; k.gelen = (k.gelen || 0) + 1; O.musteri.push(m); if (olayMi('sinav') && K.sube === 3) m.istek[T().ana] = 2 + (Math.random() < .5); if (k.ad.startsWith('fener')) { m.istek[T().yan] = 0; m.istek[T().ana] = 1 + (Math.random() < .5); } m.istek = sucukla(m.istek); m.siparis = { ...m.istek };
  if (T().kafe) { m.isim = rs(ISIM.filter(a => !O.musteri.some(b => b !== m && b.isim === a)).concat(ISIM[0])); m.laptop = Math.random() < (olayMi('sinav') ? .7 : KAFE.laptop); if (sogukIster(k)) { m.istek[T().ana]--; m.istek.soguk = 1; m.siparis = { ...m.istek }; } sirayaGir(m); } else git(m, k.x, k.z);   // kafede önce kasada sipariş verilir
}
/* ---------- KAHVEHANE ---------- */
// Dört dayı birlikte gelir, okey oynarken durmadan çay ister. El bitince kaybeden masanın hesabını öder.
function okeyGel() {
  const bos = O.masa.filter(g => !g.m && !g.k.some(k => k.dolu || k.kirliMi || k.bahce && olayMi('yagmur'))); if (!bos.length) return; const g = rs(bos), y = Math.random() < .5 ? -1 : 1; g.sure = (OKEY[{ 2: 'tavla', 3: 'sofra', 4: 'oyun' }[g.k.length]]) * (.8 + Math.random() * .4);
  g.m = g.k.map((k, i) => { const r = Math.random() * 3 | 0, ad = Object.keys(DAYILAR)[(i + r) % 4], m = kisiYap(kopya('dayi' + ad + r, () => karakter({ ...DAYILAR[ad], govde: KIYAFET[ad][r] })), y * (12.6 + (i >> 1)), 13 + (i % 2) * .8, 2.3 + Math.random() * .5); Object.assign(m, { koltuk: k, grup: g, hal: 'gel', borc: 0, bahsis: 0, faz: i * 1.7, ara: 3 + i * 3 + Math.random() * 6 }); k.dolu = m; git(m, k.x, k.z); O.musteri.push(m); return m; });
}
// Soğuk içeceği en çok cam salondakiler ve terastakiler ister. Barcı yokken yalnız tezgâhta hazırı varsa istenir.
const sogukIster = k => { const t = O.tezgah.soguk, a = /^(cam|teras|bahce)/.test(k.ad); return !!t && Math.random() < (olayMi('sicak') ? 1.6 : 1) * (t.usta ? a ? .55 : .25 : !O.arka && t.adet > eksik('soguk') ? .4 : 0); };
// Gözlemeyi en çok avludakiler ister. Gözlemeci yokken yalnız tezgâhta hazır gözleme varsa istenir.
const gozlemeIster = k => { const t = O.tezgah.gozleme, a = /^(avlu|cardak)/.test(k.ad); return !!t && Math.random() < (t.usta ? a ? .4 : .12 : a && !O.arka && t.adet > eksik('gozleme') ? .4 : 0); };
const cayAra = () => (OKEY.ara[0] + Math.random() * (OKEY.ara[1] - OKEY.ara[0])) * olayCarpan();
function dayiGuncelle(m, d) {
  const g = m.grup, k = m.koltuk; m.isli = false;
  if (m.hal === 'gel') { if (yuru(m, d)) { m.hal = 'oyna'; m.oturur = true; m.don = k.don; } }
  else if (m.hal === 'oyna') {
    m.isli = Math.sin(O.t * 1.3 + m.faz) > .75 && Math.hypot(m.x - N.x, m.z - N.z) < 6.5;   // uzaktakinin eli oynamaz
    if ((m.ara -= d) <= 0) { m.ara = cayAra(); if (g.sure > 8 && !kapandi() && !(O.arka && !O.garson.length)) { const t = O.tezgah[T().yan] && Math.random() < .35; m.istek = { [T().ana]: t ? 0 : 1, [T().yan]: t ? 1 : 0 }; if (gozlemeIster(k)) m.istek = { [T().ana]: 0, [T().yan]: 0, gozleme: 1 }; m.siparis = { ...m.istek }; m.kalan = SABIR; m.im = ''; m.hal = 'bekle'; balonCiz(m); } }
  } else if (m.hal === 'bekle') { m.kalan -= d; balonCiz(m); if (m.kalan <= 0) { K.gun.kizan++; yaz(m.istek.gozleme ? 'Gözleme nerede kaldı?' : 'Çay nerede kaldı?', m.x, 2.4, m.z); cal('thud'); balonSil(m); k.tut = null; m.hal = 'oyna'; m.ara = cayAra(); } }
  else if ((m.sure -= d) <= 0) { K.gun.musteri++; m.tabak.forEach(e => dunya.remove(e)); const t = tutar(m) * (OKEY[k.ad.slice(0, -1)] || 1); m.borc += Math.round(t); m.bahsis += t * .3 * m.mutluluk; k.tut = null; m.hal = 'oyna'; m.ara = cayAra(); }
  if (m === g.m[0]) { if (kapandi()) g.sure = 0; else if (g.m.every(a => a.hal !== 'gel')) g.sure -= d; if (g.sure <= 0 && g.m.every(a => a.hal === 'oyna')) elBitti(g); }
}
function elBitti(g) {
  const l = g.m, y = Math.random() * l.length | 0, kay = l[y], kazan = l[(y + 1) % l.length], borc = l.reduce((n, m) => n + m.borc, 0), bahsis = l.reduce((n, m) => n + m.bahsis, 0); g.m = null;
  for (const m of l) { m.koltuk.dolu = null; m.koltuk.tut = null; m.grup = null; m.oturur = false; m.isli = false; m.borc = m.bahsis = 0; }
  const k = g.k[0]; k.kirliMi = k.kirli.visible = true; k.temiz = 0; if (O.tuvalet && Math.random() < (COP + LEKE) * 1.6 * kirC()) copAt(k.mx + (Math.random() - .5), k.mz + 1.6, Math.random() < .5);
  const final = g.k[0].gen > 1; if (final) ucur(kupaGeo, [13.15, 1.7, -15.4], [kazan.x, 1.9, kazan.z]); yaz(final ? 'Şampiyon!' : { 2: 'Mars!', 3: 'Ziyade olsun!', 4: 'Okey!' }[l.length], kazan.x, 2.4, kazan.z); cal('ding'); kay.borc = borc; kay.bahsis = bahsis;
  for (const m of l) { const w = wcBos(); if (m === kay && borc) { yaz('Hesap bende…', m.x, 2.4, m.z); sirayaGir(m); } else if (w && Math.random() < .3) { w.dolu = m; m.wc = w; m.hal = 'wcye'; git(m, w.x, w.z); } else cik(m); }
}
/* ---------- KUAFÖR ---------- */
// O.yer: berber koltukları ve oda yatakları. sabit: o yerin kendi çalışanı (odalarda)
const IKRAM = { cay: 0, tost: 0, kurabiye: 0 };
function koltukEkle(x, canli) {
  const z = -3.15; (O.ayna ||= []).push(ekle(aynaYap(acik('bakim')), x, -4.93, canli)); const g = ekle(berberKoltugu(), x, z, canli); g.rotation.y = Math.PI;
  O.yer.push({ tur: 'koltuk', x, z, ux: x + .92, uz: z + .1, don: Math.PI, g, dolu: null, engel: [[x - .92, x + .92, -5, -4.4], [x - .42, x + .42, z - .42, z + .42]] });
}
function yatakEkle(tur, x, z, r, canli, i) {
  ekle(yatakYap(r), x, z, canli); const u = kisiYap(bakimciYap(i), x + .95, z - .5, 0); u.don = -Math.PI / 2;
  O.yer.push({ tur, x, z: z + .75, ux: u.x, uz: u.z, don: tur === 'masaj' ? Math.PI : 0, yatar: true, sabit: u, dolu: null, engel: [[x - .5, x + .5, z - 1.1, z + 1.1]] });
}
function kuaforKur() {
  koltukEkle(T().anaX); O.ikramM = ekle(tezgahYap('ikram'), -5.4, -3.6); zemin('#d9b25a', -5.95, -3.95, 1.85, 5.45, .02); zemin('#efc3d2', -5.85, -4.05, 1.95, 5.35, .024); zemin('#f8e3ea', -5.5, -4.4, 2.3, 5, .028); 
  Object.keys(IKRAM).forEach((tur, j) => { const x = -5.85 + j * .57; O.tezgah[tur] = { tur, ikram: true, x: -5.4 + (j - 1) * .3, z: -3.6, onZ: -2.45, nx: -5.4, adet: 3, ilerle: 0, y: [0, 1, 2].map(i => { const e = esya(ESYA[tur].geo); e.scale.setScalar(.8); e.position.set(x, 1.03, -3.76 + i * .24); dunya.add(e); return e; }) }; });
  O.kanepeM = ekle(kanepeYap(4, '#a5548f'), -6.45, 3.65); const s = ekle(kanepeYap(3, '#a5548f'), -3.5, 3.5); s.rotation.y = Math.PI;
  const otur = (x, z, y) => O.koltuk.push({ x, z, mx: x, mz: z, yon: 1, tx: x + y * .3, tz: z, sx: x + y * 1.05, sz: z, don: y * Math.PI / 2, dolu: null, kirli: { visible: false }, kirliMi: false, temiz: 0, tut: null });
  for (let i = 0; i < 4; i++) otur(-6.35, 2.3 + i * .9, 1); for (let i = 0; i < 3; i++) otur(-3.6, 2.6 + i * .9, -1);
}
function kuaforAc(id, canli) {
  if (id.startsWith('koltuk')) koltukEkle({ koltuk2: .3, koltuk3: 3, koltuk4: 5.7 }[id], canli);
  if (id === 'usta4' || id === 'usta5') { const t = id === 'usta5', u = kisiYap(ustaKiz(t), t ? 12 : -2, t ? -9.4 : -10.4, 2.8); u.is = t ? 'tirnak' : 'bakim'; O.usta.push(u); }
  else if (id.startsWith('usta')) { const i = O.usta.filter(u => !u.is).length; O.usta.push(kisiYap(berberYap(i), -1.2 + i * 2.7, -1.9, 2.8)); }
  if (id.startsWith('cirak')) O.garson.push(elVer(kisiYap(cirakYap(), id === 'cirak' ? -4.6 : -3.4, -1.6, 2.6)));
  if (id === 'bekle') bekleKur(canli);
  if (id === 'cilt2') { agacKalk(); yerDoku(-11, -7, -5, -1.6, .012, 'cakil', 1.6); yatakEkle('cilt', -9.75, -3.65, '#8fd19a', canli, 2); }
  if (id === 'bakim') bakimKur(canli);
  if (id.startsWith('bakim') && id.length === 6) { const x = { A: -4, B: 0, C: 4 }[id[5]], z = -12.5; ekle(bakimKoltugu(), x, z, canli); O.yer.push({ tur: 'bakim', otur: true, x, z, ux: x + .98, uz: z + .15, don: 0, dolu: null, engel: [[x - .45, x + .45, z - .8, z + .42]] }); }
  if (id === 'tirnak') { yerDoku(7, 15, ARKA5.z, -5.2, .013, 'terazo', 2); ekle(tirnakMasasi(), 0, 0, canli); }
  if (id.startsWith('tirnak') && id.length === 7) { const x = TIRNAK_X[id[6]], z = -11.45; ekle(tirnakYeri(id.charCodeAt(6)), x, 0, canli); O.yer.push({ tur: 'tirnak', otur: true, x, z, ux: x, uz: -9.75, udon: Math.PI, nx: x, nz: -9.6, nr: .85, don: 0, dolu: null, engel: [[x - .35, x + .35, z - .4, z + .3]] }); }
  if (id === 'hamam') { agacKalk(); yerDoku(-14.2, -6.98, ARKA5.z, -5, .013, 'hamam', 2); ekle(hamamYap(), 0, 0); buharKur(); }
  if (id === 'hamamA' || id === 'hamamB') { const y = id === 'hamamA' ? -1 : 1, x = -10.7 + y * .8, z = -9.6, u = kisiYap(keseciYap(), -10.7 + y * 2.35, z, 0); u.don = -y * Math.PI / 2; ekle(keseYeri(), x, z, canli); O.yer.push({ tur: 'hamam', x, z: z + .75, ux: u.x, uz: z, don: Math.PI, yatar: true, sabit: u, dolu: null, engel: [] }); }
  if (id === 'cilt') { yerDoku(-11, -7, -1.6, 2, .012, 'cakil', 1.6); yatakEkle('cilt', -9.75, -.35, '#8fd19a', canli, 0); ekle(bakimMasasi(), -7.65, -1.25, canli); }
  if (id === 'masaj') { yerDoku(7, 15, 1, 6, .012, 'eskiTahta', 2.6); zemin('#d8c08c', 8.7, 14.4, 1.35, 4.1, .02); zemin('#8f7a45', 8.85, 14.25, 1.5, 3.95, .024); zemin('#cdb47e', 8.95, 14.15, 1.6, 3.85, .028); ekle(bambuYap(), 14.45, 1.6, canli); yatakEkle('masaj', 10, 2.7, '#e0a06a', canli, 1); yatakEkle('masaj', 13, 2.7, '#e0a06a', canli, 2); ekle(taslarYap(), 7.9, 5.3, canli); ekle(saksiYap(), 14.5, 5.4, canli); }
  if (id === 'gelin') { yerDoku(7, 15, -5, .8, .012, 'mermer', 2.4); zemin('#d9b25a', 7.1, 11, -2.45, -1.15, .02); zemin('#e79ab4', 7.1, 11, -2.35, -1.25, .024); ekle(gelinArabasi(), -8, 15.3, canli); ekle(podyumYap(), 11.2, -1.7, canli); const u = kisiYap(bakimciYap(3), 12.75, -1.5, 0); u.don = -Math.PI / 2; O.yer.push({ tur: 'gelin', x: 11.2, z: -1.7, ux: u.x, uz: u.z, don: 0, yuk: .16, sabit: u, dolu: null, engel: [] }); }
}
const agacKalk = () => { for (const a of O.kavAgac || []) dunya.remove(a); O.kavAgac = []; };
function bekleKur(canli) {                         // sol ön: üç yanı koltuklu köşe, girişinde akvaryum
  const r = '#a5548f'; dunya.remove(O.kanepeM); yerDoku(-11, -6.98, 2.2, 6, .013, 'mermer', 2); zemin('#d9b25a', -9.8, -7, 3.2, 5.05, .022); zemin('#efc3d2', -9.7, -7.1, 3.3, 4.95, .026);
  O.kanepeM = ekle(kanepeYap(4, r), -10.45, 4.1, canli); ekle(kanepeYap(3, r), -8.3, 2.7, canli).rotation.y = -Math.PI / 2; ekle(kanepeYap(3, r), -8.3, 5.5, canli).rotation.y = Math.PI / 2;
  O.koltuk.slice(0, 4).forEach((k, i) => { k.x = k.mx = -10.35; k.z = k.mz = k.tz = k.sz = 2.75 + i * .9; k.tx = k.x + .3; k.sx = k.x + 1.05; k.kose = true; const m = k.dolu; if (m) { if (m.hal === 'gel') git(m, k.x, k.z); else { m.x = k.x; m.z = k.z; } } });
  for (const y of [1, -1]) for (let i = 0; i < 3; i++) { const x = -9.2 + i * .9, z = y > 0 ? 2.8 : 5.4; O.koltuk.push({ x, z, mx: x, mz: z, yon: 1, tx: x, tz: z + y * .3, sx: x, sz: z + y * 1.05, don: y > 0 ? 0 : Math.PI, dolu: null, kirli: { visible: false }, kirliMi: false, temiz: 0, tut: null, kose: true }); }
  ekle(akvaryumYap(), -6.3, 5.6, canli); const c = new THREE.Mesh(new THREE.BoxGeometry(.92, .56, .46), new THREE.MeshStandardMaterial({ color: '#7fd0e6', transparent: true, opacity: .42, roughness: .1, depthWrite: false })); c.position.set(-6.3, 1.02, 5.6); dunya.add(c);
}
function bakimKur(canli) {                         // arka salon: aynalar alçalır, ikram tezgâhı sol duvara döner
  const Z = ARKA5.z, dolu = O.ayna.map(a => a.position.x); for (const a of O.ayna) dunya.remove(a); O.ayna = dolu.map(x => ekle(aynaYap(true), x, -4.93));
  yerDoku(-7, 7, Z, -5, .013, 'parke', 2.4); zemin('#d9b25a', -6, 6, -13.35, -11.35, .022); zemin('#efc3d2', -5.9, 5.9, -13.25, -11.45, .026); ekle(cicekAdasi(), 0, -8.4, canli); for (const x of [-6.5, 6.5]) ekle(buyukBitki(), x, Z + .5);
  O.ikramM.position.set(-6.4, 0, -3.3); O.ikramM.rotation.y = Math.PI / 2;
  for (const tur of Object.keys(IKRAM)) { const t = O.tezgah[tur]; Object.assign(t, { x: -6.4, z: -3.3, onZ: -3.3, nx: -5.25, gx: -5.35, gz: -3.3 }); for (const e of t.y) { const a = e.position.x + 5.4, b = e.position.z + 3.6; e.position.set(-6.4 + b, e.position.y, -3.3 - a); e.rotation.y = Math.PI / 2; } }
  if (O.tabela) O.tabela.position.set(0, 0, Z - .1);
}
function buharKur() {                              // göbek taşının üstünde ağır ağır yükselen buhar
  const g = new THREE.IcosahedronGeometry(1, 1); O.buhar = Array.from({ length: 9 }, (_, i) => { const b = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .1, depthWrite: false })); b.i = i; dunya.add(b); return b; });
}
function buharOyna() { for (const b of O.buhar) { const q = (O.t * .09 + b.i / 9) % 1; b.position.set(-10.7 + Math.sin(b.i * 2.4) * 2.3, .8 + q * 1.9, -9.8 + Math.cos(b.i * 2.4) * 2.1); b.scale.setScalar(.3 + q * .55); b.material.opacity = .16 * Math.sin(q * Math.PI); } }
function ikramGuncelle(t, d) {                     // ikramlık bittikçe kendiliğinden dolar
  if (t.adet < 3 && (t.ilerle += d) > 1.2) { t.ilerle = 0; t.adet++; } t.y.forEach((e, i) => e.visible = i < t.adet);
  if (t.adet && Math.hypot(N.x - t.nx, N.z - t.onZ) < 1.4 && N.elde.length < kapasite() && N.elde.filter(a => a === t.tur).length < Math.floor(kapasite() / 3) && (N.al -= d * .4) <= 0) { N.al = .12; t.adet--; N.elde.push(t.tur); elCiz(N); cal('pop'); }
}
function sacTak(m, geo) { if (m.sacM) m.m.remove(m.sacM); m.sacM = esya(geo); m.m.add(m.sacM); }
const gelinBek = () => O.musteri.find(m => m.hizmet === 'gelin' && m.hal === 'koltukta');
function kuaforKisi(hizmet, erkek) {               // gelirken saçı başı dağınık
  const b = hizmet === 'gelin', i = Math.random() * 4 | 0, o = (erkek ? ERKEK : KADIN)[i], y = Math.random() < .5 ? -1 : 1, m = kisiYap(b ? kopya('gelin', gelinYap) : kopya('kuafor' + (erkek ? 'e' : 'k') + i, () => karakter({ ...o, sac: null, kas: o.sac, uzunKol: i % 2 })), y * 13, 13.4, 2.7 + Math.random() * .4);
  Object.assign(m, { hizmet, erkek, renk: o.sac, istek: { ...IKRAM }, siparis: { [hizmet]: 1 }, kalan: KUAFOR.sabir, sabir: KUAFOR.sabir, ikram: 0, sn: ++O.sn, borc: 0, bahsis: 0, yt: HIZMET[hizmet] && ['cilt', 'masaj', 'gelin', 'bakim', 'tirnak', 'hamam'].includes(hizmet) ? hizmet : 'koltuk' });
  sacTak(m, sacGeo(b ? 'topuz' : erkek ? hizmet === 'sac' ? 'dagin' : 'kisa' : hizmet === 'sac' || hizmet === 'fon' ? 'uzundag' : 'duz', o.sac)); if (hizmet === 'sakal') { m.sakalM = esya(sakalGeo(o.sac)); m.m.add(m.sakalM); }
  O.musteri.push(m); return m;
}
function kuaforGel() {
  if (O.arka && !O.usta.length) return; const bos = O.koltuk.filter(k => !k.dolu); if (bos.length < (acik('bekle') ? 2 : 1)) return;   // köşe açıksa bir koltuk ünlüye kalır
  const erkek = Math.random() < .5, oda = ['cilt', 'masaj', 'bakim', 'tirnak', 'hamam'].filter(t => O.yer.some(y => y.tur === t) && O.musteri.filter(m => m.hizmet === t && m.hal !== 'sira' && m.hal !== 'git').length <= O.yer.filter(y => y.tur === t).length), r = Math.random();
  const m = kuaforKisi(oda.length && Math.random() < (acik('bakim') ? .62 : .4) ? rs(oda) : erkek ? r < .5 ? 'sac' : r < .8 ? 'sakal' : 'boya' : r < .3 ? 'sac' : r < .65 ? 'fon' : 'boya', erkek), k = rs(bos); m.koltuk = k; m.hal = 'gel'; k.dolu = m; if (k.kose) { m.kalan = m.sabir = KUAFOR.sabir * 1.35; m.kose = true; } git(m, k.x, k.z);
}
function yereGec(m, y) { m.yer = y; y.dolu = m; m.hal = 'koltuga'; m.oturur = false; balonSil(m); git(m, y.x, y.z); }
function kuaforMusteri(m, d) {
  const k = m.koltuk, y = m.yer, kiz = s => { K.gun.kizan++; yaz(s, m.x, 2.4, m.z); cal('thud'); };
  if (m.hal === 'gel') { if (yuru(m, d)) { m.hal = 'bekle'; m.oturur = true; m.don = k.don; m.ist = m.ozel ? 0 : 1.5 + Math.random() * 4; balonCiz(m); } }
  else if (m.hal === 'bekle') {
    m.kalan -= d; if (m.ist > 0 && (m.ist -= d) <= 0 && !(O.arka && !O.garson.length)) { if (Math.random() < .75) m.istek.cay = 1; if (Math.random() < .55 || !m.istek.cay) m.istek[Math.random() < .5 ? 'tost' : 'kurabiye'] = 1; }
    balonCiz(m); const b = O.yer.find(y => y.tur === m.yt && !y.dolu);
    if (m.kalan <= 0) { kiz('Çok bekledim!'); k.dolu = null; k.tut = null; cik(m); }
    else if (b && !O.musteri.some(a => a.hal === 'bekle' && a.yt === m.yt && a.sn < m.sn)) { k.dolu = null; k.tut = null; m.keyif = Math.min(1, m.kalan / m.sabir); m.istek = { ...IKRAM }; yereGec(m, b); }
  } else if (m.hal === 'koltuga') {
    if (yuru(m, d)) { m.hal = 'koltukta'; m.is = 0; m.oran = 0; m.im = ''; m.oturur = y.tur === 'koltuk' || !!y.otur; m.don = y.don; m.kalan = Math.max(m.kalan, 25); if (y.tur === 'gelin') { const [a, b] = KUAFOR.gelin; m.sure = m.top = O.arka ? 62 : a + Math.random() * (b - a); yaz('Gelin geldi, düğüne yetiştir!', 0, 0, 0, true); cal('ding'); } const g = { koltuk: onlukGeo, bakim: onlukGeo, cilt: maskeGeo, masaj: havluGeo, hamam: pestemalGeo }[y.tur]; if (g) { m.ortu = esya(g); m.m.add(m.ortu); } balonCiz(m); }
  } else if (m.hal === 'koltukta') {
    const nuri = Math.hypot(N.x - (y.nx ?? y.x), N.z - (y.nz ?? y.z)) < (y.nr || (y.tur === 'koltuk' ? 1.45 : 1.75)), u = y.sabit || O.usta.find(u => u.yer === y && !u.yol.length), h = (nuri ? 1 : 0) + (u ? (1 + .18 * S().yuk.ekip) / KUAFOR.usta * (R.kesinti ? .3 : 1) : 0); y.calis = h; if (h) m.elSn = (m.elSn || 0) + (nuri ? d : -d); if (nuri) y.nuri = O.t;
    if (h) { m.is += h * d / HIZMET[m.hizmet]; m.oran = Math.min(1, m.is); } else m.kalan -= d; balonCiz(m); if (y.g) y.g.rotation.y = m.m.rotation.y;
    if (m.is >= 1) kuaforBitti(m, y);
    else if (m.hizmet === 'gelin' ? (m.sure -= d) <= 0 : m.kalan <= 0) { kiz(m.hizmet === 'gelin' ? 'Düğüne geç kaldım!' : 'Kimse yok mu?'); kalk(m, y); cik(m); }
  } else { if (y.g) y.g.rotation.y = m.m.rotation.y; if ((m.bak -= d) <= 0) { kalk(m, y); m.ozel ? cik(m) : sirayaGir(m); } }
  canlandir(m, d, .8);
  // yatakta uzanır, podyumda yüksekte durur
  const yat = y && y.yatar && (m.hal === 'koltukta' || m.hal === 'bak'); m.m.rotation.x = yat ? -Math.PI / 2 : 0; if (yat) { m.m.rotation.y = m.don; m.m.position.y = .93; } else if (y && y.yuk && m.hal !== 'koltuga') m.m.position.y += y.yuk;
}
function kalk(m, y) { y.dolu = null; y.calis = 0; if (y.g) y.g.rotation.y = y.don; m.oturur = false; m.isli = false; if (m.ortu) { m.m.remove(m.ortu); m.ortu = null; } m.m.rotation.x = 0; balonSil(m); }
function kuaforBitti(m, y) {
  const h = m.hizmet; m.hal = 'bak'; m.bak = y.yatar ? .5 : 1.5; if (!y.yatar) m.don = 0; balonSil(m); K.gun.musteri++; K.servis += { cilt: 2, masaj: 2, hamam: 3, gelin: 4 }[h] || 1;
  if (m.ortu && !y.yatar) { m.m.remove(m.ortu); m.ortu = null; }
  if (h === 'sac') sacTak(m, sacGeo(m.erkek ? 'kisa' : 'kut', m.renk)); if (h === 'fon' || h === 'bakim' && !m.erkek) sacTak(m, sacGeo('fon', m.renk)); if (h === 'boya') sacTak(m, sacGeo(m.erkek ? 'kisa' : 'duz', rs(BOYA))); if (h === 'gelin') sacTak(m, sacGeo('gelin', m.renk)); if (m.sakalM) { m.m.remove(m.sakalM); m.sakalM = null; }
  if (m.elSn > 0) { gorevSay('kuafor'); if (h === 'gelin') gorevSay('gelin'); }   // işin çoğunda Nuri yanındaysa
  if (m.ozel) { m.elNuri = m.elSn > 0; ozelOde(m); cal('ding'); return; }
  const t = tutar(m); m.borc = Math.round(t); m.bahsis = h === 'gelin' ? t * .3 * m.sure / m.top : t * (.2 * m.keyif + .1 * m.ikram + (m.kose ? .2 : 0));   // köşede rahat bekleyen fazladan bahşiş bırakır
  yaz(h === 'gelin' ? 'Dünyanın en güzel gelini!' : rs(['Çok yakıştı!', 'Sıhhatler olsun!', 'Bayıldım!', 'On yaş gençleştim!']), m.x, 2.5, m.z); cal('ding'); if ((h === 'sac' || h === 'sakal') && Math.random() < .5) copAt(y.x + (Math.random() - .5) * .8, y.z + 1, 'sac');
}
function kuaforGuncelle(d) {
  for (const u of O.usta) {
    const var_ = u.yer && u.yer.dolu && (u.yer.dolu.hal === 'koltuga' || u.yer.dolu.hal === 'koltukta'); u.hiz = 2.8 * (1 + .18 * S().yuk.ekip);
    if (!var_) { u.yer = null; const y = O.yer.filter(y => !y.sabit && (!u.is || y.tur === u.is) && y.dolu && y.dolu.hal !== 'bak' && garsonBakar(y.dolu) && !O.usta.some(b => b.yer === y)).sort((a, b) => (u.is ? 0 : (a.tur !== 'koltuk') - (b.tur !== 'koltuk')) || (O.t - (a.nuri ?? -9) < 1) - (O.t - (b.nuri ?? -9) < 1) || a.dolu.sn - b.dolu.sn)[0]; if (y) { u.yer = y; git(u, y.ux, y.uz); } }
    const vardi = yuru(u, d); u.isli = !!(vardi && u.yer && u.yer.dolu && u.yer.dolu.hal === 'koltukta'); if (vardi && u.yer) u.don = u.yer.udon ?? -Math.PI / 2; canlandir(u, d);
  }
  for (const y of O.yer) if (y.sabit) { y.sabit.isli = !!(y.dolu && y.dolu.hal === 'koltukta'); canlandir(y.sabit, d); }
  const g = O.yer.find(y => y.tur === 'gelin');    // gelinler randevuyla gelir
  if (g && !g.dolu && !kapandi() && (O.gelinT -= d) <= 0) { O.gelinT = KUAFOR.ara * (.8 + Math.random() * .5) * (olayMi('dugun') ? .12 : 1); const m = kuaforKisi('gelin', false); m.keyif = 1; yereGec(m, g); }
}
const tutar = m => Object.entries(m.siparis).reduce((a, [t, n]) => a + n * FIYAT[t], 0) * (1 + (T().fiyatArt || .2) * S().yuk.fiyat) * (m.isim && m.koltuk && KAFE.kat[m.koltuk.ad.slice(0, -1)] || 1);
const kirC = () => olayMi('yagmur') ? 2 : 1;       // yağmurda içeri çamur taşınır
function cik(m) { m.hal = 'git'; m.oturur = false; balonSil(m); git(m, (Math.random() < .5 ? -1 : 1) * 13, 13.4); }
function servisEt(k, kisi, tur) {                  // eldeki ürünü müşteriye ver
  const m = k.dolu; kisi.elde.splice(kisi.elde.lastIndexOf(tur), 1); elCiz(kisi); m.istek[tur]--; cal('pop'); if (m.ozel || !m.hizmet) m.elNuri = m.elNuri !== false && kisi === N; if (kisi === N && tur === T().ana) gorevSay('urun', 1, K.sube);
  ucur(ESYA[tur].geo, [kisi.x, 1.2, kisi.z], [k.tx, k.ty + .02 || .8, k.tz]);
  if (m.hizmet) { m.kalan += KUAFOR.ikram; m.ikram++; yaz(m.ikram > 1 ? 'Elinize sağlık!' : 'Sağ ol!', m.x, 2.4, m.z); balonCiz(m); return; }
  if (!toplam(m)) { if (m.elNuri) gorevSay('siparis'); if (!m.ozel) m.elNuri = null; m.hal = 'ye'; m.servisKalan = m.kalan; m.sure = m.ozel === 'gurme' ? 10 : m.laptop ? KAFE.uzun : YEME; m.mutluluk = m.kalan / (T().kafe && m.sabir || SABIR); balonSil(m); m.tabak = Object.entries(m.siparis).flatMap(([t, n]) => Array(n).fill(t)).map((t, i) => { const e = esya(ESYA[t].geo); e.position.set(k.tx, k.ty + (t === T().yan ? 0 : i * .2), k.tz + (t === T().yan && k.yon && !k.bar ? -.3 : 0)); if (k.bar) e.position.x += t === T().yan ? .34 : -.3; dunya.add(e); return e; }); K.servis += m.grup ? .5 : 1;
    if (m.isim) { yaz(`${m.isim}!`, k.x, 2.3, k.z); const b = Math.round(tutar(m) * .3 * m.mutluluk * temizlik()); if (b) tahsilEt(b); if (m.laptop) { const e = esya(laptopGeo); e.position.set(k.tx, k.ty || .78, k.tz + (k.bar ? .05 : .22)); e.rotation.y = k.don + Math.PI; dunya.add(e); m.tabak.push(e); } } }
}
function musteriGuncelle(m, d) {
  if (m.hizmet && m.hal !== 'sira' && m.hal !== 'git') { kuaforMusteri(m, d); return; }
  if (m.ozel && !m.hizmet) { ozelGuncelle(m, d); return; }
  const k = m.koltuk; if (m.grup) { dayiGuncelle(m, d); canlandir(m, d, .8); return; }
  if (m.hal === 'gel') { if (yuru(m, d)) { m.hal = 'bekle'; m.oturur = true; m.don = k.don; balonCiz(m); } }
  else if (m.hal === 'bekle') { m.kalan -= d; balonCiz(m); if (m.kalan <= 0) { K.gun.kizan++; yaz('Çok bekledim!', m.x, 2.4, m.z); cal('thud'); k.dolu = null; k.tut = null; cik(m); } }
  else if (m.hal === 'ye') {
    m.isli = true; if ((m.sure -= d) <= 0) {
      K.gun.musteri++; m.isli = false; m.tabak.forEach(e => dunya.remove(e));
      if (!m.odedi) { const t = tutar(m) * (T().sahil && PLATFORM[m.koltuk.ad] ? m.koltuk.ad.startsWith('fener') ? 2.5 : m.koltuk.ad.startsWith('yuzen') ? 2 : 1.3 : 1); m.borc = Math.round(t); m.bahsis = t * .3 * m.mutluluk; }
      k.dolu = null; k.tut = null; k.kirliMi = k.kirli.visible = true; k.temiz = 0; const w = O.tuvalet; if (w) { const s = Math.random() / kirC(); if (s < COP + LEKE) copAt(k.x + (Math.random() - .5), k.z + .95, s >= COP); }
      const b = wcBos(); if (b && Math.random() < .45) { b.dolu = m; m.wc = b; m.hal = 'wcye'; m.oturur = false; git(m, b.x, b.z); } else m.odedi ? cik(m) : sirayaGir(m);
    }
  }
  else if (m.hal === 'wcye') { if (yuru(m, d)) { m.hal = 'wcde'; m.oturur = true; m.don = 0; m.sure = 4.5; } }
  else if (m.hal === 'wcde') { if ((m.sure -= d) <= 0) { const w = m.wc; w.dolu = null; m.odedi ? tahsil(TUVALET_UCRETI[K.sube]) : m.borc += TUVALET_UCRETI[K.sube]; if (++w.kullanim >= 3) { w.kullanim = 0; w.kirliMi = w.kir.visible = true; w.temiz = 0; w.tut = null; } cal('whoosh'); m.odedi ? cik(m) : sirayaGir(m); } }
  else if (m.hal === 'sira') {                     // kasada sıra
    const i = O.kasa.sira.indexOf(m); if (m.no !== i) { m.no = i; git(m, ...siraYeri(i)); } m.sirada += d; m.vardi = yuru(m, d); if (m.vardi) m.don = !i ? Math.PI / 2 : (i / 7 | 0) % 2 ? Math.PI : 0;
    if (m.isim && m.sirada > KAFE.sabir) { K.gun.kizan++; yaz('Sıra çok uzun!', m.x, 2.4, m.z); cal('thud'); siradanCik(m); }
  }
  else if (yuru(m, d)) { dunya.remove(m.m); m.bitti = true; }
  if (!m.bitti) canlandir(m, d, .8);
}

/* ---------- ORTAK İŞLER ---------- */
function temizle(y, d) { if ((y.temiz += d) < .7) return false; y.kirliMi = false; y.tut = null; (y.kirli || y.kir).visible = false; cal('slide'); yaz('Tertemiz', y.x, 1.4, y.z); return true; }
function tezgahGuncelle(t, d) {
  if (t.ikram) return ikramGuncelle(t, d); if (t.tur === 'midye' && yanasiyor('midye')) return;
  const nuriVar = Math.hypot(N.x - t.x, N.z - t.onZ) < 1.25 || !!t.arkaZ && Math.hypot(N.x - t.x, N.z - t.arkaZ) < 1.1; t.nuriVar = nuriVar;
  const hiz = ((nuriVar ? 1 / PISME.nuri : 0) + (t.usta ? (1 + .2 * S().yuk.ekip) / PISME.usta : 0)) * (R.kesinti ? .25 : 1);
  if (t.ustaK) { t.ustaK.isli = t.adet < YIGIN; t.ustaK.don = t.don || 0; canlandir(t.ustaK, d); }
  if (hiz && t.adet < YIGIN) { if (nuriVar && t.ilerle === 0 && (t.tur === T().ana || t.tur === 'sucuk' || t.tur === 'gozleme')) cal('sizzle'); t.ilerle += hiz * d; if (t.ilerle >= 1) { t.ilerle = 0; t.adet++; if (nuriVar) cal('ding'); } }
  yiginGoster(t.ym, t.adet); if (t.ym2) yiginGoster(t.ym2, t.adet);
  if (nuriVar && t.adet && N.elde.length < kapasite() && (N.al -= d) <= 0) { N.al = .14; t.adet--; N.elde.push(t.tur); elCiz(N); cal('pop'); }
}

/* ---------- GARSON ---------- */
const tezYeri = (g, t) => t.arkaZ && g.z < -4 ? [t.x + .3, t.arkaZ - .15] : [t.gx ?? t.x + .5, t.gz ?? t.onZ - .2];   // teknenin arkasındaki garson arkadan alır
// bekleyen siparişlerden, garsonların elinde olmayanların sayısı
const eksik = tur => O.koltuk.reduce((n, k) => n + (k.dolu && k.dolu.hal === 'bekle' && garsonBakar(k.dolu) ? k.dolu.istek[tur] || 0 : 0), 0) - O.garson.reduce((n, g) => n + g.elde.filter(t => t === tur).length, 0);
// Garson bölgeleri: masalar dükkânın çevresindeki sırayla dizilir, iş yükü (uzaklık ve gelen müşteri) eşit olacak şekilde garson sayısına bölünür.
const BOLGE = { get 3() { return acik('cam') ? ['bahce', 'masa', 'salon', 'teras', 'cam', 'tadim'] : undefined; }, 2: ['bahce', 'masa', 'arka', 'uzun', 'yuzen', 'fener', 'salon'], get 4() { return acik('avlu') ? ['bahce', 'masa', 'salon', 'turnuva', 'avlu', 'cardak'] : undefined; } };   // komşuluk sırası
function bolgeDagit() {
  const sira = BOLGE[K.sube], n = O.garson.length; if (!sira || n < 2) { for (const k of O.koltuk) k.grs = null; return; }
  const masa = {}; for (const k of O.koltuk) (masa[k.ad] ||= []).push(k); const yer = ad => sira.findIndex(b => ad.startsWith(b));
  const l = Object.entries(masa).map(([ad, ks]) => { const uz = Math.min(...Object.values(O.tezgah).filter(t => t.tur !== 'midye' && t.tur !== 'gozleme' && t.tur !== 'soguk').flatMap(t => [t.onZ, ...(t.arkaZ ? [t.arkaZ] : [])].map(z => Math.hypot(ks[0].mx - t.x, ks[0].mz - z)))); return { ks, y: yer(ad), x: ks[0].mx * (ks[0].ad.startsWith('masa') ? -1 : 1), w: (6 + uz) * (3 + ks.reduce((a, k) => a + (k.gelen || 0), 0)) }; }).sort((a, b) => a.y - b.y || a.x - b.x);
  const top = l.reduce((a, m) => a + m.w, 0); let t = 0; for (const m of l) { const g = O.garson[Math.min(n - 1, (t + m.w / 2) / top * n | 0)]; t += m.w; for (const k of m.ks) { k.grs = g; k.gelen = (k.gelen || 0) * .6; } }
}
function garsonGuncelle(g, d) {
  g.hiz = 3.2 * (1 + .18 * S().yuk.ekip); const kap = 3 + 2 * S().yuk.gtepsi, birak = () => { if (g.is && g.is.y && g.is.y.tut === g) g.is.y.tut = null; g.is = null; g.yol = []; };
  if (!g.is) {
    const yabanci = k => k.grs && k.grs !== g && !(k.dolu && k.dolu.kalan < 16) ? 5 : 0, bekleyen = O.koltuk.filter(k => k.dolu && k.dolu.hal === 'bekle' && garsonBakar(k.dolu) && (!k.tut || k.tut === g)).sort((a, b) => a.dolu.kalan + yabanci(a) * 3 - b.dolu.kalan - yabanci(b) * 3);   // önce kendi bölgesi, sabrı bitene herkes koşar
    // yakındakine öncelik ver ama sabrı azalanı da unutma
    const uz = (p, q = g) => Math.hypot(p.x - q.x, p.z - q.z), puanla = k => k.dolu.kalan * .45 + uz(k) + yabanci(k), ver = bekleyen.filter(k => g.elde.some(t => k.dolu.istek[t])).sort((a, b) => puanla(a) - puanla(b))[0];
    const kirli = [...O.koltuk, ...(O.temizlikci ? [] : wcler())].filter(k => k && k.kirliMi && !k.tut).sort((a, b) => uz(a) + yabanci(a) - uz(b) - yabanci(b))[0];
    let al = null; if (!ver && g.elde.length < kap) for (const k of bekleyen) { al = Object.values(O.tezgah).filter(t => k.dolu.istek[t.tur] && t.adet > 0 && eksik(t.tur) > 0).sort((a, b) => uz(a) + uz(a, k) - uz(b) - uz(b, k))[0]; if (al) break; }
    if (ver) { ver.tut = g; g.is = { tur: 'ver', y: ver }; git(g, ver.sx, ver.sz); }
    else if (kirli && !(al && K.sube < 3 && bekleyen[0].dolu.kalan < 24)) { kirli.tut = g; g.is = { tur: 'sil', y: kirli }; git(g, kirli.x, kirli.z + .85); }
    else if (al) { g.is = { tur: 'al', t: al }; git(g, ...tezYeri(g, al)); }
    else { if (g.elde.length && (g.bos = (g.bos || 0) + d) > 10) { g.elde = []; elCiz(g); g.bos = 0; } g.yuruyor = false; canlandir(g, d); return; }
    g.bos = 0;
  }
  const i = g.is, vardi = yuru(g, d); g.isli = false;
  if (i.tur === 'ver' && !(i.y.dolu && i.y.dolu.hal === 'bekle' && g.elde.some(t => i.y.dolu.istek[t]))) birak();
  else if (i.tur === 'sil' && !i.y.kirliMi) birak();
  else if (vardi) {
    if (i.tur === 'ver') { const t = g.elde.find(t => i.y.dolu.istek[t]); g.don = Math.atan2(i.y.x - g.x, i.y.z - g.z); servisEt(i.y, g, t); }
    else if (i.tur === 'sil') { g.isli = true; if (temizle(i.y, d)) g.is = null; }
    else { let gerek = eksik(i.t.tur); while (i.t.adet && gerek-- > 0 && g.elde.length < kap) { i.t.adet--; g.elde.push(i.t.tur); } elCiz(g); g.is = null;
      // tepside yer varsa öbür tezgâha da uğrar
      const b = !i.iki && g.elde.length && g.elde.length < kap && Object.values(O.tezgah).find(t => t !== i.t && t.adet && eksik(t.tur) > 0); if (b) { g.is = { tur: 'al', t: b, iki: true }; git(g, ...tezYeri(g, b)); } }
  }
  canlandir(g, d);
}

/* ---------- KASA ---------- */
const siraYeri = i => { const c = i / 7 | 0, r = i % 7; return [KASA.x - .85 - c * .9, KASA.z - (c % 2 ? 6 - r : r) * .78]; };   // kapıdan içeri doğru, dolunca yılan gibi kıvrılır
const hesap = m => m.isim ? Math.round(tutar(m)) : m.borc + Math.round(m.bahsis * temizlik() * Math.max(0, 1 - Math.max(0, m.sirada - KASA.sabir) / 30));
function sirayaGir(m) { m.hal = 'sira'; m.oturur = false; m.no = -1; m.sirada = 0; O.kasa.sira.push(m); }
function siradanCik(m) { O.kasa.sira = O.kasa.sira.filter(a => a !== m); m.koltuk.dolu = null; cik(m); }   // sipariş vermeden giden kafe müşterisi
function tahsil(n) { K.para += n; K.gun.ciro[K.sube] += n; O.toplanan += n; }
function kasaGuncelle(d) {
  const k = O.kasa, m = k.sira[0], nuri = Math.hypot(N.x - KASA.x, N.z - KASA.z) < 1.6, c = O.kasiyer, var_ = m && m.vardi; k.nuri = nuri;
  if (c) { c.yuruyor = false; c.isli = !!var_; c.don = -Math.PI / 2; canlandir(c, d); }
  if (!var_) { k.t = 0; return; }
  k.t += d * ((nuri ? 1 / KASA.nuri : 0) + (c ? (1 + .18 * S().yuk.ekip) / KASA.kasiyer : 0)); if (k.t < 1) return;
  k.t = 0; const n = tahsilEt(hesap(m)); if (nuri && !c) gorevSay('kasa'); if (m.bahsis && kirliSay() > 3 && Math.random() < .35) yaz('Burası kirli, az bahşiş!', m.x, 2.6, m.z); k.sira.shift(); if (m.isim) { m.odedi = true; m.hal = 'gel'; git(m, m.koltuk.x, m.koltuk.z); } else cik(m); cal('kasa'); yaz(`+${n} ₺`, KASA.x, 1.9, KASA.z); for (let i = 0; i < 3; i++) ucur(paraGeo, [m.x, 1.1 + i * .1, m.z], [KASA.x, 1.2, KASA.z]); if (K.ders === 2) K.ders = 3;
}

/* ---------- TEMİZLİKÇİ ---------- */
function paspasVer(c) { c.paspas = paspasYap(); c.m.add(c.paspas); c.bek = 0; return c; }
function temizlikciGuncelle(c, d) {
  c.hiz = 3 * (1 + .18 * S().yuk.ekip); let i = c.is;
  if (i && (i.cop && !O.cop.includes(i.cop) || i.wc && !i.wc.kirliMi)) i = c.is = null;
  if (!i || i.gez) {                               // önce çöp ve leke, sonra tuvalet, iş yoksa ortalığı paspaslar
    const uz = p => Math.hypot(p.x - c.x, p.z - c.z), p = [...O.cop].sort((a, b) => uz(a) - uz(b))[0]; let w = wcler().find(w => w.kirliMi && !w.tut);
    if (p) { i = c.is = { cop: p }; git(c, p.x, p.z + ([-.75, .75].find(a => !kapali(p.x, p.z + a, .3)) || 0)); }
    else if (w && w.kirliMi && !w.tut) { w.tut = c; i = c.is = { wc: w }; git(c, w.x, w.z + .85); }
    else if ((w = O.koltuk.filter(k => k.kirliMi && !k.tut).sort((a, b) => uz(a) - uz(b))[0])) { w.tut = c; i = c.is = { wc: w }; git(c, w.x, w.z + .85); }   // yerler temizse masalara da bakar
    else if (!i && (c.bek -= d) <= 0) { const x = -6 + Math.random() * 12, z = -1.4 + Math.random() * 6.8; if (!kapali(x, z, .32)) { i = c.is = { gez: 1.8 }; git(c, x, z); } }
  }
  c.isli = false;
  if (!i) c.yuruyor = false;
  else if (yuru(c, d)) {
    const h = i.cop || i.wc; c.isli = true; c.don = h && Math.hypot(h.x - c.x, h.z - c.z) > .1 ? Math.atan2(h.x - c.x, h.z - c.z) : 0;
    if (i.wc) { if (temizle(i.wc, d)) c.is = null; }
    else if (i.cop) { if ((i.cop.temiz += d) > .8) { copSil(i.cop); c.is = null; } }
    else if ((i.gez -= d) <= 0) { c.is = null; c.bek = 1 + Math.random() * 2; }
  }
  c.paspas.rotation.set(c.isli ? -.35 + Math.sin(O.t * 9) * .22 : -.2, c.isli ? Math.sin(O.t * 4.5) * .3 : 0, 0); canlandir(c, d);
}

/* ---------- ŞUBELER ARASI YOLCULUK ---------- */
function durakKur(canli) {
  const x = 3.4, z = 13.4; const arac = ekle(K.sube !== 2 ? dolmusYap() : tekneYap(), x, 16.7, canli); if (K.sube === 2) { arac.position.y = -.6; O.sallanan.push({ m: arac, y: -.6 }); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tuval(256, 256, c => { c.fillStyle = '#2468a8e0'; c.beginPath(); c.roundRect(8, 8, 240, 240, 34); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 9; c.stroke(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = YAZI(56); c.fillText('Durak', 128, 128); }) }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, .04, z); m.renderOrder = 1; dunya.add(m); O.durak = { x, z, t: 0, hazir: !canli };
}
function durakGuncelle(d) { const u = O.durak, ust = Math.abs(N.x - u.x) < .8 && Math.abs(N.z - u.z) < .8; if (!ust) { u.hazir = true; u.t = 0; } else if (u.hazir && !N.yuruyor && (u.t += d) > .5) { u.hazir = false; const l = digerleri(); l.length > 1 ? haritaAc() : subeGec(l[0]); } }
const masadaki = o => o.musteri.reduce((n, m) => n + (m.hal !== 'git' && m.borc || 0), 0);   // yemiş ama henüz ödememişler
function sakla() { DUNYA[K.sube] = { O, dunya, engel, izgara, duvarlar, ic: G.ic }; }
function tak(no) { K.sube = no; ({ O, dunya, engel, izgara, duvarlar } = DUNYA[no]); G.ic = DUNYA[no].ic; }
// f'yi öbür şubedeymiş gibi çalıştırır; Nuri orada değildir
function arkada(no, f) { const burasi = K.sube, x = N.x; if (!DUNYA[no]) return; sakla(); tak(no); N.x = 999; try { f(); } finally { sakla(); tak(burasi); N.x = x; } }
const HABER = [];                                  // öbür şubelerden haberler
function bildir(m, ses) { HABER.push([O.arka ? `${T().ad}: ${m}` : m, ses]); }
function haberVer() { while (HABER.length) { const [m, ses] = HABER.shift(); yaz(m, 0, 0, 0, true); if (ses) cal(ses); } }
function subeDegis(no = digeri()) {                // ekran kararınca çalışır
  O.nuriElde = N.elde; O.arka = true; sahne.remove(dunya); sakla();
  if (DUNYA[no]) tak(no); else { K.sube = no; subeKur(); }
  O.arka = false; sahne.add(dunya); if (!S().gezildi && TAKIM.some(t => t.sube === K.sube)) bildir(`Hediye: ${TAKIM.find(t => t.sube === K.sube).ad} takımı, profiline bak`, 'fanfare'); S().gezildi = true; if (G.ic) G.ic.visible = G.acik; gokAyar();
  N.elde = (O.nuriElde || []).filter(t => Object.values(O.tezgah).some(e => e.tur === t)); elCiz(N);   // bu dükkânda satılmayan elde kalmaz
  for (const m of [...O.musteri, O.paket && O.paket.s]) if (m) m.im = '';
  [N.x, N.z] = [1.4, 13.2]; N.don = G.yon = Math.PI; DON_.h = DON_.a = 0; donHaber(); kareleriKur(); kaydet();
}
function subeGec(no) {
  if (R.gecis || !no || no === K.sube || !subeAcik(no)) return; R.gecis = true; dur = true; tuslariBirak(); cal('whoosh');
  const g = $('gecis'); g.textContent = `${TEMALAR[no].ad} yolundayız…`; g.classList.add('acik');
  setTimeout(() => { subeDegis(no); kamHedef.set(N.x, 0, N.z); setTimeout(() => { g.classList.remove('acik'); R.gecis = false; dur = false; muzikAyar(); }, 500); }, 700);
}

/* ---------- HARİTA ---------- */
// Sahil dükkânı açılana kadar sağ altta kilitli durur
const YER = { 1: [56, 138], 2: [240, 132], 3: [84, 62], 4: [160, 84], 5: [148, 152] }, siradaki = () => K.isletme.length;
const secenek = () => ISLETME.no.filter(no => !K.isletme.includes(no) && (no !== 5 || siradaki())), acilis_ = no => ISLETME[no === 5 ? 'kuafor' : 'fiyat'][siradaki()], enUcuz = () => Math.min(...secenek().map(acilis_));
const isletmeHazir = () => ikiSube() && siradaki() < 3 && K.seviye >= ISLETME.seviye[siradaki()];
const kasadaki = no => no === K.sube ? masadaki(O) : DUNYA[no] ? masadaki(DUNYA[no].O) : 0;
function haritaSvg(buyuk) {
  const u = ozelBekler(), boy = buyuk ? 13 : 24, yazi = (x, y, m, r = '#fff', b = boy) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${b}" fill="${r}" stroke="#3a1c10" stroke-width="${b / 4}" stroke-linejoin="round" paint-order="stroke">${m}</text>`;
  let h = '<path d="M0 0H300V200H0z" fill="#b5d69a"/><path d="M216 0C200 50 232 90 214 140C206 170 222 185 218 200H300V0z" fill="#f0dca6"/><path d="M262 0C250 45 276 85 262 130C254 165 270 180 264 200H300V0z" fill="#52b7cc"/><path d="M56 138L160 84L240 132M56 138L148 152L240 132M84 62L160 84M56 138L84 62" fill="none" stroke="#fff6e2" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>';
  for (const [x, y] of [[22, 90], [26, 184], [96, 184], [192, 34], [140, 26], [200, 178]]) h += `<circle cx="${x}" cy="${y}" r="9" fill="#5f9a4a"/><circle cx="${x + 7}" cy="${y + 5}" r="6" fill="#75b05a"/>`;
  for (const no of NOLAR) {
    const [x, y] = YER[no], a = subeAcik(no), bura = no === K.sube, yeni = !a && isletmeHazir() && secenek().includes(no), z = u && u.no === no, r = buyuk ? 15 : 19;
    h += `<g ${a || no > 2 ? `data-no="${no}" style="cursor:pointer"` : ''}><circle cx="${x}" cy="${y}" r="${r + 13}" fill="transparent"/>${bura || z || yeni ? `<circle class="halka" cx="${x}" cy="${y}" r="${r + 5}" fill="${z || yeni ? '#ffcf4d' : '#fff'}"/>` : ''}<circle cx="${x}" cy="${y}" r="${r}" fill="${a ? TEMALAR[no].tente : yeni ? '#2f7d32' : '#8b8b86'}" stroke="#fff6e2" stroke-width="3"/>`;
    h += a ? `<path d="M${x - 8} ${y - 1}L${x} ${y - 9}L${x + 8} ${y - 1}V${y + 8}H${x - 8}z" fill="#fff6e2"/>` : yeni ? yazi(x, y + 7, '?', '#fff', 20) : `<path d="M${x - 4} ${y - 1}V${y - 4}a4 4 0 0 1 8 0V${y - 1}" fill="none" stroke="#fff6e2" stroke-width="2.5"/><rect x="${x - 6}" y="${y - 1}" width="12" height="9" rx="2" fill="#fff6e2"/>`;
    if (a) h += yazi(x, y - r - 7, kasadaki(no) + ' ₺', '#ffe066', boy + 1);
    if (buyuk) h += yazi(x, y + r + 14, a ? TEMALAR[no].ad : yeni ? 'Yeni işletme' : no > 2 ? siradaki() < 3 ? `Seviye ${ISLETME.seviye[no === 5 && !siradaki() ? 1 : siradaki()]}` : '' : '', '#fff', 11.5) + (bura ? yazi(x, y + r + 27, 'Buradasın', '#d9f5c9', 10.5) : z ? yazi(x, y + r + 27, u.tur === 'unlu' ? 'Ünlü burada!' : 'Gurme burada!', '#ffe066', 10.5) : '');
    h += '</g>';
  }
  return `<svg viewBox="0 0 300 200" aria-hidden="true">${h}</svg>`;
}
let haritaIm = '', haritaT = 0;
function haritaYaz() {
  const n = performance.now(); if (n - haritaT < 400) return; haritaT = n; const v = ikiSube(), u = v && ozelBekler(), b = $('harita');
  const im = v ? [K.sube, K.isletme, isletmeHazir(), u && u.no, ...[1, ...digerleri(), K.sube].map(kasadaki)].join() : 'kilit'; if (im === haritaIm) return; haritaIm = im;
  b.innerHTML = haritaSvg(false) + (v ? '' : '<svg class="kilit" viewBox="0 0 40 40" aria-hidden="true"><path d="M13 19V13a7 7 0 0 1 14 0V19" fill="none" stroke="#fff6e2" stroke-width="4"/><rect x="8" y="18" width="24" height="17" rx="4" fill="#ffcf4d"/><circle cx="20" cy="25" r="2.6" fill="#4a2412"/><path d="M20 25V30" stroke="#4a2412" stroke-width="2.6"/></svg>');
  b.classList.toggle('kilitli', !v); b.classList.toggle('acil', !!u); b.classList.toggle('yeni', v && (digerleri().some(no => !K.subeler[no].gezildi) || isletmeHazir() && K.para >= enUcuz()));
}
function haritaAc() {
  if (!ikiSube()) { yaz('Harita kilitli. Sahilde dükkân aç!', 0, 0, 0, true); return; }
  kart(`<div class="harita">${haritaSvg(true)}</div><button id="git">Kapat</button>`); $('git').onclick = devam;
  $('kart').querySelectorAll('[data-no]').forEach(g => g.onclick = () => { const no = +g.dataset.no; if (subeAcik(no)) { devam(); subeGec(no); } else isletmeSor(); });
}
$('harita').onclick = () => { $('harita').blur(); if (basladi && !dur && !R.gecis) haritaAc(); };
const TANIT = { 3: 'Herkes kasada sipariş verir, bardağa adı yazılır. Kahve pahalı ama sıra uzarsa kaçarlar.', 4: 'Dayılar okeye oturur, durmadan çay ister. Kaybeden bütün masanın hesabını öder.', 5: 'Kadın erkek herkes gelir: kesim, sakal, fön, boya. Bekleyene ikram götür, özel bakım odaları aç.' };
function isletmeSor() {
  const i = siradaki(), l = secenek(); if (!l.length) return; const f = enUcuz(), sv = K.seviye >= ISLETME.seviye[i], para = K.para >= f; if (sv && para) K.soruldu = i + 1;
  kart(`<h2>${l.length < 2 ? 'Son işletmeni de aç' : 'Ne açmak istersin?'}</h2><p>${!sv ? `${ISLETME.seviye[i]}. seviyede açılır` : !para ? `En az ${f} ₺ biriktirmen lazım` : l.length < 2 ? 'Bununla beş dükkânın olacak' : 'Seçmediğini ileride açabilirsin'}</p>${l.map(no => `<button class="al" data-i="${no}" ${sv && K.para >= acilis_(no) ? '' : 'disabled'}>${TEMALAR[no].ad}<span>${TANIT[no]}</span><b>${acilis_(no)} ₺</b></button>`).join('')}<button id="git">${sv && para ? 'Sonra karar veririm' : 'Tamam'}</button>`);
  $('git').onclick = devam; $('kart').querySelectorAll('[data-i]').forEach(b => b.onclick = () => isletmeAc(+b.dataset.i));
}
function isletmeAc(no) {
  const f = acilis_(no); if (!isletmeHazir() || !secenek().includes(no) || K.para < f) return; K.para -= f; K.isletme.push(no);
  kaydet(); devam(); cal('fanfare'); bildir(`${TEMALAR[no].ad} açıldı!`, 'fanfare'); subeGec(no);
}

/* ---------- SEVİYE ---------- */
function seviyeGuncelle() {
  if (puan() < SEVIYE_PUAN(K.seviye + 1)) return; K.seviye++; const o = SEVIYE_ODUL(K.seviye); K.para += o; K.gun.odul += o;
  const yeni = ACILIMLAR[K.sube].find(a => a.seviye === K.seviye && !acik(a.id)); yaz(`Seviye ${K.seviye}! +${o} ₺`, 0, 0, 0, true); if (yeni) setTimeout(() => yaz(`${yeni.ad} kilidi açıldı!`, 0, 0, 0, true), 2200); if (siradaki() < 3 && K.seviye === ISLETME.seviye[siradaki()]) setTimeout(() => yaz('Yeni işletme açabilirsin! Haritaya bak', 0, 0, 0, true), 2200); cal('fanfare'); kareleriKur(); kaydet();
}

/* ---------- PAKET SERVİS ---------- */
const URUN = { tost: 'tost', sucuk: 'sucuk ekmek', ayran: 'ayran', balik: 'balık ekmek', limon: 'limonata', midye: 'midye dolma', gozleme: 'gözleme' };
// Her gerçek günde PAKET.hak sipariş. n: bugün teslim edilen, ek: sonradan kazanılan hak (ileride reklam izleyince artacak), borc: kurye yoldayken bekleyen para.
function paketHak() { const t = bugun(); if (!K.paketGun || K.paketGun.gun !== t) K.paketGun = { gun: t, n: 0, ek: 0, borc: K.paketGun ? K.paketGun.borc : 0 }; return Math.max(0, PAKET.hak + K.paketGun.ek - K.paketGun.n); }
const paketPara = s => Math.round(Object.entries(s.siparis).reduce((a, [t, n]) => a + n * FIYAT[t], 0) * (1 + (T().fiyatArt || .2) * S().yuk.fiyat)) + PAKET.odul * K.seviye;
function paketKare(p) {                            // yerdeki kare kalan siparişi yazar
  const h = paketHak(); if (p.yazi === h) return; p.yazi = h; if (p.kare.map) p.kare.map.dispose();
  p.kare.map = tuval(256, 256, c => { c.fillStyle = h ? '#d9791ae0' : '#6f6a64d0'; c.beginPath(); c.roundRect(8, 8, 240, 240, 34); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 9; c.stroke(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = YAZI(58); c.fillText('Paket', 128, 88); c.font = YAZI(h ? 40 : 34); (h ? [`${h} sipariş`] : ['Bugünlük', 'bitti']).forEach((t, i, l) => c.fillText(t, 128, (l.length > 1 ? 150 : 168) + i * 40)); });
  p.kare.needsUpdate = true;
}
function paketKur(canli) {
  const x = -3.4, z = 13.4, kx = x - 2.1, g = ekle(kuryeYap(K.sube === 2), kx, 15.4, canli);   // kurye yazıyı kapatmasın diye karenin solunda durur
  g.rotation.y = -Math.PI / 2; if (K.sube === 2) g.position.y = -.65;
  const y = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }));
  y.rotation.x = -Math.PI / 2; y.position.set(x, .04, z); y.renderOrder = 1; dunya.add(y);
  O.paket = { x, z, kx, m: g, hal: 'bekle', t: canli ? 5 : 12, s: null, v: 0, tutar: 0, kare: y.material, yazi: -1 }; paketKare(O.paket);
}
function paketGuncelle(p, d) {
  if (!O.arka) paketKare(p);
  if (p.hal === 'bekle') {
    if (!paketHak() || kapandi() || (p.t -= d) > 0) return; const n = a => Math.random() * a | 0, istek = sucukla({ [T().ana]: 3 + n(3), [T().yan]: O.tezgah[T().yan] ? 1 + n(3) : 0 });
    p.s = { istek, siparis: { ...istek }, kalan: PAKET.sure, sabir: PAKET.sure, x: p.kx - 1.6, z: 15.4 }; p.hal = 'siparis'; cal('ding'); yaz(`Paket siparişi geldi! +${paketPara(p.s)} ₺`, 0, 0, 0, true);
  } else if (p.hal === 'siparis') {
    const s = p.s; if (!paketHak()) { balonSil(s); p.s = null; p.hal = 'bekle'; p.t = PAKET.ara; return; }   // son hak öbür dükkânda kullanıldı
    s.kalan -= d; balonCiz(s);
    if (Math.hypot(N.x - p.x, N.z - p.z) < 1.2 && (p.v -= d) <= 0) { const t = N.elde.find(t => s.istek[t]); if (t) { p.v = .13; N.elde.splice(N.elde.lastIndexOf(t), 1); elCiz(N); s.istek[t]--; cal('pop'); ucur(ESYA[t].geo, [N.x, 1.2, N.z], [p.kx + .95, 1.4, 15.4]); } }
    if (!toplam(s)) { p.tutar = paketPara(s); K.paketGun.n++; K.paketGun.borc = (K.paketGun.borc || 0) + p.tutar; balonSil(s); p.s = null; p.hal = 'git'; p.hiz = 0; K.paket = (K.paket || 0) + 1; gorevSay('paket'); cal('whoosh'); yaz('Paket yolda!', p.x, 2, p.z); }
    else if (s.kalan <= 0) { balonSil(s); p.s = null; p.hal = 'bekle'; p.t = PAKET.ara; cal('thud'); yaz('Paket gecikti, iptal!', 0, 0, 0, true); }
  } else {                                         // soldan çıkar, sağdan döner
    p.hiz = Math.min(9, p.hiz + d * 9); const g = p.m.position; g.x -= p.hiz * d;
    if (p.hal === 'git') { if (g.x < -24) { g.x = 26; p.hal = 'don'; } }
    else if (g.x <= p.kx) { g.x = p.kx; tahsil(p.tutar); O.toplanan -= p.tutar; paketHak(); K.paketGun.borc = Math.max(0, K.paketGun.borc - p.tutar); if (!paketHak()) bildir('Bugünlük siparişler bitti, yarın yenileri gelir', 'ding'); p.hal = 'bekle'; p.t = PAKET.ara * (.7 + Math.random() * .6); cal('kasa'); yaz(`Paket teslim, +${p.tutar} ₺`, p.x, 2, p.z); }
  }
}

/* ---------- ÇÖP VE TEMİZLİK ---------- */
const R = { gecis: false, silindi: false, kesinti: null, ozel: null, sonuc: null, hediye: null };   // şube değişince de sürer
function copAt(x, z, leke) { if (O.cop.length >= 6 || kapali(x, z, .3)) return; const m = esya(leke === 'sac' ? sacCopGeo : leke ? lekeGeo : copGeo); if (leke) m.castShadow = false; m.position.set(x, .02 + yukseklik(x, z), z); m.rotation.y = Math.random() * 6; dunya.add(m); O.cop.push({ x, z, m, leke, temiz: 0 }); }
function copSil(c) { O.cop = O.cop.filter(e => e !== c); dunya.remove(c.m); cal('slide'); yaz(c.leke === 'sac' ? 'Süpürüldü' : c.leke ? 'Silindi' : 'Toplandı', c.x, 1, c.z); }
const kirliSay = () => O.cop.length + O.koltuk.filter(k => k.kirliT > 6).length + (wcKirli() ? 1 : 0);
const temizlik = () => Math.max(.4, 1 - .15 * Math.max(0, kirliSay() - 1));   // kirli dükkânda bahşiş azalır, ceza yok

/* ---------- GÜNÜN OLAYI ---------- */
// 3-4 günde bir gelir, bir gün önceden haber verilir. carpan: müşteri aralığı (küçükse kalabalık), ek: hesabın üstüne bırakılan fazladan bahşiş
const calisir = no => subeAcik(no) && (no === K.sube || !!DUNYA[no]), acikMi = (no, id) => calisir(no) && K.subeler[no].acik.includes(id);
const OLAYLAR = {
  mac: { ad: 'Maç günü', yarin: 'Yarın maç var!', soz: 'Dayılar maçı Kahveci Nuri\'de izliyor. Çay yetişsin, gol oldukça bahşiş yağar!', var: () => calisir(4), carpan: no => no === 4 ? .65 : 1, ek: no => no === 4 ? .3 : 0 },
  yagmur: { ad: 'Yağmurlu gün', yarin: 'Yarın yağmur var!', soz: 'Bahçeler boş, herkes içeri kaçıyor. Yerler çabuk kirlenir, gözün temizlikte olsun.', var: () => true, carpan: no => no > 2 ? .7 : .8, ek: no => no === 3 || no === 4 ? .25 : .08 },
  sicak: { ad: 'Sıcak hava', yarin: 'Yarın hava çok sıcak!', soz: 'Herkes serinlemek istiyor. Ayran ve limonata yok satacak.', var: () => acikMi(1, 'ayran') || acikMi(2, 'limon'), carpan: no => no < 3 ? .85 : 1, ek: no => no < 3 ? .5 : 0 },
  okul: { ad: 'Okul çıkışı', yarin: 'Yarın öğrenciler akın edecek!', soz: 'Öğleden sonra öğrenciler Tostçu Nuri\'ye akın edecek. Saat 15:00\'e hazır ol!', var: () => true, carpan: (no, s) => no === 1 && s >= 15 && s < 18.5 ? .45 : 1, ek: (no, s) => no === 1 && s >= 15 && s < 19 ? 1.5 : 0 },
  sinav: { ad: 'Sınav haftası', yarin: 'Yarın sınav haftası başlıyor!', soz: 'Öğrenciler Nuri Coffee\'de ders çalışıyor. Uzun oturur, çok kahve içerler.', var: () => calisir(3), carpan: no => no === 3 ? .8 : 1, ek: no => no === 3 ? .3 : 0 },
  dugun: { ad: 'Düğün sezonu', yarin: 'Yarın düğün çok!', soz: 'Kuaför Nuri\'ye gelinler peş peşe geliyor. Hiçbirini geç bırakma!', var: () => acikMi(5, 'gelin'), carpan: no => no === 5 ? .8 : 1, ek: no => no === 5 ? .2 : 0 },
  pazar: { ad: 'Pazar kalabalığı', yarin: 'Yarın pazar!', soz: 'Bütün şehir dışarıda. Her dükkâna normalden çok müşteri gelecek.', var: () => true, carpan: () => .75, ek: () => .15 },
  kesinti: { ad: 'Elektrik kesintisi', yarin: 'Yarın elektrik kesilebilir!', soz: 'Gün içinde elektrik gidecek ve işler yavaşlayacak. Hemen sokaktaki panoya koş, şalteri kaldır!', var: () => true, carpan: () => 1, ek: () => 0 },
};
const olayMi = id => K.gun.olay === id, olayCarpan = () => K.gun.olay ? OLAYLAR[K.gun.olay].carpan(K.sube, K.gun.saat / 60) : 1;
const onayli = no => K.onay && K.onay[no] >= K.gun.no;                               // gurme onayının kalabalığı sürüyor mu
const gelisCarpan = () => olayCarpan() * (O.hayran > 0 ? .45 : 1) * (onayli(K.sube) ? .85 : 1);
const olayPara = n => { K.gun.olayPara = (K.gun.olayPara || 0) + n; };
const tahsilEt = n => { const e = K.gun.olay ? Math.round(n * OLAYLAR[K.gun.olay].ek(K.sube, K.gun.saat / 60)) : 0; tahsil(n + e); if (e) olayPara(e); return n + e; };   // gün sonunda yalnız fazladan kazanılan yazılır
const araRs = (a, b) => a + Math.random() * (b - a);
function gunPlanla() {                             // her gün bir kez: bugünün olayı, yarının haberi, ünlü ve gurme saatleri
  const g = K.gun; if (g.plan) return; g.plan = 1; const o = K.olay || (K.olay = { gun: g.no + 1, id: null, son: null });
  if (o.id && o.gun <= g.no) { if (OLAYLAR[o.id].var()) { g.olay = o.id; o.son = o.id; } o.id = null; o.gun = g.no + 3 + (Math.random() < .5 ? 1 : 0); }
  else if (o.gun <= g.no) o.gun = g.no + 1;
  if (!o.id && o.gun === g.no + 1 && K.seviye >= 3) { const l = Object.keys(OLAYLAR).filter(id => id !== o.son && OLAYLAR[id].var()); o.id = rs(l.filter(id => id !== 'kesinti' || Math.random() < .5)); }
  if (olayMi('mac')) g.gol = [0, 1, 2].map(i => araRs(1090 + i * 85, 1160 + i * 85)); if (olayMi('kesinti')) g.kesinti = araRs(700, 1100);
  if (K.gurme === undefined) K.gurme = g.no + 2; g.ozel = [];
  if (K.seviye >= 4 && Math.random() < OZEL.unlu) g.ozel.push({ tur: 'unlu', saat: araRs(620, 1200) });
  if (K.seviye >= 6 && g.no >= K.gurme) g.ozel.push({ tur: 'gurme', saat: araRs(620, 1200) });
}
function olayKarti() { const o = OLAYLAR[K.gun.olay]; kart(`<h2>${o.ad}</h2><p>${o.soz}</p><button id="git">Dükkânı aç</button>`); $('git').onclick = () => { devam(); yaz(`${K.gun.no}. gün, günaydın!`, 0, 0, 0, true); }; }
function golOldu() {
  const n = O.musteri.filter(m => m.grup && m.hal !== 'gel').length; if (!n) return; const p = Math.round(n * FIYAT.cay * .7 * (1 + (T().fiyatArt || .2) * S().yuk.fiyat)); tahsil(p); olayPara(p);
  bildir(`GOOOL! Bahşiş yağdı, +${p} ₺`, 'fanfare'); for (const m of O.musteri) if (m.grup && m.hal !== 'gel' && Math.random() < .4) yaz('Gooool!', m.x, 2.3, m.z);
}
function kesintiGuncelle(d) {
  const e = R.kesinti; if (!e) return; const p = O.pano, yakin = p && Math.hypot(N.x - p.x, N.z - p.z) < 1.35; e.kalan -= d; if (yakin) { N.isli = true; e.t += d; } else e.t = 0;
  if (e.t > 1.8 || e.kalan <= 0 || kapandi()) { R.kesinti = null; bildirHer(e.t > 1.8 ? 'Şalter kalktı, elektrik geldi!' : 'Elektrik geldi!', 'ding'); }
}
const bildirHer = (m, ses) => HABER.push([m, ses]);
function olayGuncelle(d) {
  const g = K.gun; if (!g.plan) gunPlanla();
  if (g.gol && g.gol.length && g.saat >= g.gol[0]) { g.gol.shift(); K.sube === 4 ? golOldu() : arkada(4, golOldu); }
  if (g.kesinti && g.saat >= g.kesinti) { g.kesinti = 0; R.kesinti = { kalan: 75, t: 0 }; bildirHer('Elektrik gitti! Sokaktaki panoya koş', 'thud'); }
  kesintiGuncelle(d); ozelIzle();
}

/* ---------- ÜNLÜ VE GURME ---------- */
const ozelBekler = () => R.ozel && ['gel', 'bekle', 'koltuga', 'koltukta'].includes(R.ozel.m.hal) && !(R.ozel.m.is > 0) ? R.ozel : null;
const garsonBakar = m => !m.ozel || m.ozel === 'unlu' && m.kalan < OZEL.garson;       // önce Nuri'ye fırsat verilir
function ozelKur(tur) {                            // o an bakılan dükkâna gönderir, yer yoksa false
  const kap = k => k.dolu || k.kirliMi || k.bahce && olayMi('yagmur'), bos = T().okey ? O.masa.filter(g => !g.m && !g.k.some(kap)).map(g => g.k[0]) : O.koltuk.filter(k => !kap(k)); if (!bos.length) return false;
  const kadin = Math.random() < .5, k = bos.sort((a, b) => Math.hypot(a.x, a.z - 6) - Math.hypot(b.x, b.z - 6))[Math.random() * Math.min(4, bos.length) | 0]; let m;
  if (T().kuafor) { m = kuaforKisi(kadin ? 'fon' : 'sac', !kadin); m.sn = -1; m.m.add(esya(gozlukGeo)); }
  else { m = kisiYap(tur === 'gurme' ? kopya('gurme', gurmeYap) : kopya('unlu' + kadin, () => unluYap(kadin)), (Math.random() < .5 ? -1 : 1) * 13, 13.4, 3.6); m.istek = sucukla({ [T().ana]: 1, [T().yan]: O.tezgah[T().yan] ? 1 : 0 }); m.siparis = { ...m.istek }; O.musteri.push(m); }
  Object.assign(m, { ozel: tur, koltuk: k, hal: 'gel', kalan: OZEL.sure, sabir: OZEL.sure, borc: 0, bahsis: 0, elNuri: null }); if (tur === 'unlu') m.m.add(pariltiYap());
  k.dolu = m; git(m, k.x, k.z); R.ozel = { tur, no: K.sube, m, buyuk: true }; return true;
}
function ozelGel(tur) {
  let l = NOLAR.filter(no => calisir(no) && !(tur === 'gurme' && no === 5)).sort(() => Math.random() - .5); if (tur === 'gurme') l.sort((a, b) => !!(K.onay && K.onay[a]) - !!(K.onay && K.onay[b]));
  for (const no of l) { let oldu = false; if (no === K.sube) oldu = ozelKur(tur); else arkada(no, () => { oldu = ozelKur(tur); }); if (oldu) { if (tur === 'gurme') K.gurme = K.gun.no + OZEL.gurme; ozelDuyur(); kaydet(); return true; } }
  return false;
}
function ozelGuncelle(m, d) {
  const k = m.koltuk;
  if (m.hal === 'gel' || m.hal === 'bekle') {
    m.kalan -= d; if (m.hal === 'gel') { if (yuru(m, d)) { m.hal = 'bekle'; m.oturur = true; m.don = k.don; } } if (m.hal === 'bekle') balonCiz(m);
    if (m.kalan <= 0) { K.gun.kizan++; k.dolu = null; k.tut = null; cik(m); }
  } else if (m.hal === 'ye') {
    m.isli = true; if ((m.sure -= d) <= 0) { K.gun.musteri++; m.isli = false; m.tabak.forEach(e => dunya.remove(e)); k.dolu = null; k.tut = null; m.ozel === 'unlu' ? ozelOde(m) : gurmePuan(m); k.kirliMi = k.kirli.visible = true; k.temiz = 0; cik(m); }
  } else if (yuru(m, d)) { dunya.remove(m.m); m.bitti = true; }
  if (!m.bitti) canlandir(m, d, .8);
}
function ozelOde(m) {                              // siparişi Nuri getirdiyse 5, garson getirdiyse 2 kat; dükkân büyüdükçe artar
  const p = Math.round((tutar(m) + (S().kazanc || 0) * .15) * (m.elNuri ? 5 : 2)); tahsil(p); if (m.elNuri) gorevSay('unlu'); m.oldu = true; O.hayran = OZEL.hayran; yaz(m.elNuri ? 'Harikasın Nuri Usta!' : 'Ellerinize sağlık', m.x, 2.5, m.z);
  bildir(`Ünlü ${m.elNuri ? '5' : '2'} kat ödedi, +${p} ₺! Hayranları geliyor`, 'fanfare'); for (let i = 0; i < 6; i++) ucur(paraGeo, [m.x, 1.1 + i * .12, m.z], [N.x, 1.2, N.z]);
}
function gurmePuan(m) {
  const no = K.sube, l = [['Hızlı servis', m.servisKalan >= OZEL.hizli], ['Temiz dükkân', !O.cop.length && !wcKirli()], ['Toplu masalar', !O.koltuk.some(k => k.kirliT > 6)]], n = l.filter(a => a[1]).length; m.oldu = true; let p = 0;
  if (n === 3) { p = Math.round(Math.max(300, (S().kazanc || 0) * 2.5)); K.para += p; K.gun.odul += p; const yeni = !(K.onay && K.onay[no]); K.onay = { ...K.onay, [no]: K.gun.no + 3 }; if (yeni) onayKur(); } else K.gurme = K.gun.no + OZEL.tekrar;
  R.sonuc = { no, l, n, p }; kaydet();
}
function gurmeKarti() {
  const { no, l, n, p } = R.sonuc; R.sonuc = null; cal(n === 3 ? 'fanfare' : 'ding');
  kart(`<h2>${n === 3 ? 'Gurme bayıldı!' : 'Gurmenin notu'}</h2><div class="puan">${l.map(([ad, v]) => `<div class="${v ? '' : 'yok'}"><b>${v ? '★' : '☆'}</b><span>${ad}</span></div>`).join('')}</div><p>${n === 3 ? `${TEMALAR[no].ad} artık Gurme Onaylı! Ödülün ${p} ₺, birkaç gün daha çok müşteri gelecek.` : 'Eksikleri tamamla, birkaç gün sonra tekrar gelecek.'}</p><button id="git">Tamam</button>`); $('git').onclick = devam;
}
function ozelIzle() {
  const g = K.gun, z = R.ozel;
  if (z) { if (z.m.hal === 'git' || z.m.bitti) { if (!z.m.oldu) { const u = z.tur === 'unlu'; bildirHer(u ? 'Ünlü çok bekledi, gitti' : 'Gurme bekledi, puan vermeden gitti', 'thud'); if (!u) K.gurme = g.no + OZEL.tekrar; } R.ozel = null; } return; }
  if (R.sonuc || R.kesinti || K.ders < 4 || g.saat > 1320) return; const p = (g.ozel || []).find(p => g.saat >= p.saat); if (!p) return;
  if (ozelGel(p.tur)) g.ozel = g.ozel.filter(a => a !== p); else p.saat = g.saat + 12;   // her yer doluysa biraz sonra dener
}
// Haber önce ekranın ortasında büyük çıkar, sonra küçülüp sol üste kayar
const sureYaz = s => { s = Math.max(0, Math.ceil(s)); return `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; };
let ozelIm = '', ozelSay = 0;
function ozelKutu() {
  const b = $('ozel'), z = ozelBekler(); if (b.hidden !== !z) b.hidden = !z; if (!z) { ozelIm = ''; return; }
  const y = z.tur === 'unlu' ? '⭐' : '🎩', im = z.buyuk ? `${y} ${TEMALAR[z.no].ad}'ye ${z.tur === 'unlu' ? 'ünlü biri' : 'gurme'} geldi!` : `${y} ${TEMALAR[z.no].ad} ${sureYaz(z.m.kalan)}`; if (im !== ozelIm) { ozelIm = im; b.textContent = im; }
  b.classList.toggle('az', !z.buyuk && z.m.kalan < 15);
}
function ozelOrta() { const b = $('ozel'); let x = b.offsetWidth / 2, y = b.offsetHeight / 2; for (let e = b; e && e !== $('oyun'); e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } const o = Math.min(2, (EN - 40) / b.offsetWidth); b.style.transform = `translate(${EN / 2 - x}px,${BOY * .3 - y}px) scale(${o})`; }
function ozelDuyur() {
  cal('fanfare'); const z = R.ozel, b = $('ozel'), no = ++ozelSay; if (O.hizli) { z.buyuk = false; return; }
  b.style.transition = 'none'; ozelKutu(); ozelOrta(); setTimeout(() => { if (no !== ozelSay) return; z.buyuk = false; ozelKutu(); if (b.hidden) return; ozelOrta(); void b.offsetWidth; b.style.transition = 'transform .7s cubic-bezier(.5,0,.2,1)'; b.style.transform = 'none'; }, 2200);
}
$('ozel').onclick = () => { $('ozel').blur(); if (basladi && !dur && !R.gecis && R.ozel) subeGec(R.ozel.no); };
function onayKur() { const l = onayYap(), y = { 1: 5.95, 2: 6.45, 3: 5.5, 4: -6.25 }[K.sube]; if (T().sahil) { const d = birlestir([sil('#8a5a34', [0, -.95, -.07], .07, 1.9)]); l.add(d); } ekle(l, y, T().sahil ? -2.65 : -4.84); l.position.y = T().sahil ? 1.9 : 2.05; }

/* ---------- GÜNLÜK GÖREV ---------- */
// Her gerçek günde 3 görev: kolay, orta, zor. Yalnız Nuri'nin kendi yaptığı iş sayılır, çalışanlarınki sayılmaz. Kaçırılan gün sayacı sıfırlamaz. 3 görev gününde bir kıyafet parçası, 30'da tam takım.
const GOREV_URUN = { 1: ['tost', 'tost'], 2: ['balik', 'balık ekmek'], 3: ['kahve', 'kahve'], 4: ['cay', 'çay'] }, GOREV_KAT = [1, 2, 3.5], GOREV_AD = ['Kolay', 'Orta', 'Zor'];
const paketVar = () => acikMi(1, 'paket') || acikMi(2, 'paket');
const GOREVLER = {                                 // h: zorluğa göre hedef (0 yoksa o zorlukta çıkmaz)
  urun: { h: [12, 25, 45], no: () => [1, 2, 3, 4].filter(calisir), yaz: g => `Kendi elinle ${g.h} ${GOREV_URUN[g.no][1]} götür` },
  siparis: { h: [6, 14, 25], yaz: g => `${g.h} müşterinin tüm siparişini kendin götür` },
  kasa: { h: [8, 20, 35], var: () => NOLAR.some(no => calisir(no) && !acikMi(no, 'kasiyer')), yaz: g => `Kasiyersiz kasada ${g.h} hesap al` },
  yer: { h: [4, 9, 15], var: () => NOLAR.some(no => calisir(no) && acikMi(no, 'tuvalet')), yaz: g => `Yerleri temizle: ${g.h} çöp ya da leke` },
  masa: { h: [6, 14, 24], yaz: g => `${g.h} kirli masayı kendin temizle` },
  unlu: { h: [0, 0, 1], var: () => (K.gun.ozel || []).some(o => o.tur === 'unlu') || R.ozel && R.ozel.tur === 'unlu', yaz: () => 'Bugün gelecek ünlüye kendin bak' },
  paket: { h: [0, 2, 3], var: paketVar, yaz: g => `${g.h} paket siparişi yetiştir` },
  kuafor: { h: [0, 5, 10], var: () => calisir(5), yaz: g => `Kuaförde ${g.h} müşteriyle kendin ilgilen` },
  gelin: { h: [0, 0, 3], var: () => acikMi(5, 'gelin'), yaz: g => `${g.h} gelini kendin hazırla` },
};
const bugun = () => { const t = new Date(); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
const gorevPara = i => Math.round((1.4 * K.seviye ** 2 + 8 * K.seviye) * GOREV_KAT[i] / 10) * 10, gorevBitti = g => g.s >= g.h;
function gorevSec(i, olmasin, eski) {
  const uy = Object.keys(GOREVLER).filter(id => { const g = GOREVLER[id]; return g.h[i] && id !== eski && (id !== 'paket' || g.h[i] <= paketHak()) && (!g.var || g.var()) && (!g.no || g.no().length); }), l = uy.filter(id => !olmasin.includes(id)), id = rs(l.length ? l : uy), g = GOREVLER[id], no = g.no ? rs(g.no()) : 0;
  const h = g.h[i]; return { id, no, i, h, s: 0, p: gorevPara(i) };
}
function gorevYenile() {                           // oyun açılınca ve her oyun günü başında bakılır; gün ortasında görev silinmez
  const t = bugun(), e = K.gorev; if (K.seviye < 2 || e && e.gun === t) return;
  if (e) for (const g of e.l) if (gorevBitti(g) && !g.al) { K.para += g.p; K.gun.odul += g.p; }   // alınması unutulan ödül yanmaz
  const l = []; for (const i of [0, 1, 2]) l.push(gorevSec(i, l.map(g => g.id))); K.gorev = { gun: t, l, degis: 0, gor: 0, bitti: 0, say: e ? e.say : 0 }; bildirHer('Günün görevleri geldi! Profiline bak', 'ding');
}
function gorevSay(id, n = 1, no = 0) {
  const G_ = K.gorev; if (!G_) return; for (const g of G_.l) if (g.id === id && (!g.no || g.no === no) && !gorevBitti(g)) { g.s = Math.min(g.h, g.s + n); if (gorevBitti(g)) { bildirHer(`Görev tamam! ${g.p} ₺ profilinde`, 'fanfare'); if (G_.l.every(gorevBitti)) gorevGunu(); kaydet(); } }
}
function gorevGunu() {                             // üçü de bitti: takvime bir gün işlenir
  const g = K.gorev; if (g.bitti) return; g.bitti = 1; g.say++; const ver = (t, id) => K.giysi.al.push(t + ':' + id);
  if (g.say % 30 === 0) { const t = TAKIM.find(t => t.buyuk === g.say / 30 - 1); if (t) { for (const a of GIYSI_TUR) if (GIYSI[a][t[a]].buyuk !== undefined) ver(a, t[a]); R.hediye = { ad: `${t.ad} takımı`, buyuk: true, giysi: t }; return; } }
  if (g.say % 3) return; const l = GIYSI_TUR.flatMap(t => Object.keys(GIYSI[t]).filter(id => GIYSI[t][id].gorev && !giysiSahip(t, id)).map(id => [t, id]));
  if (l.length) { const [t, id] = rs(l); ver(t, id); R.hediye = { ad: GIYSI[t][id].ad, giysi: { [t]: id } }; } else { const p = gorevPara(2) * 3; K.para += p; K.gun.odul += p; bildirHer(`Bütün parçalar sende! Yerine ${p} ₺`, 'coins'); }
}
function hediyeKarti() {
  const h = R.hediye; R.hediye = null; const g = { ...K.giysi, ...(h.giysi.ust && !h.buyuk ? { onluk: 'yok' } : {}), ...Object.fromEntries(GIYSI_TUR.filter(t => h.giysi[t]).map(t => [t, h.giysi[t]])) }; cal('fanfare');
  kart(`<div class="hediye"><canvas id="vitrin" width="260" height="400"></canvas><div><h2>${h.buyuk ? '30 gün tamam!' : 'Yeni kıyafet!'}</h2><p>${h.ad} artık senin.</p><button id="giy">Hemen giy</button><br><button class="sade" id="git">Sonra</button></div></div>`);
  resim($('vitrin'), g); $('git').onclick = devam; $('giy').onclick = () => { K.giysi = { ...K.giysi, ...Object.fromEntries(GIYSI_TUR.map(t => [t, g[t]])) }; nuriGiydir(); kaydet(); devam(); };
}
const gorevHaber = () => { const g = K.gorev; return !!g && (!g.gor || g.l.some(a => gorevBitti(a) && !a.al)); };
function gorevSayfa() {
  const g = K.gorev; if (!g) return '<p>Günlük görevler 2. seviyede açılır.</p>'; g.l.forEach((a, i) => { const t = GOREVLER[a.id]; if (!gorevBitti(a) && t.var && !t.var()) g.l[i] = gorevSec(a.i, g.l.map(b => b.id)); });   // son dükkâna da kasiyer alındıysa kasa görevi değişir
  const n = g.say % 30 || (g.say && g.bitti ? 30 : 0), ay = Math.floor((g.say - (g.bitti && g.say ? 1 : 0)) / 30), buyuk = TAKIM.find(t => t.buyuk === ay);
  return g.l.map((a, i) => { const b = gorevBitti(a); return `<div class="gorev ${a.al ? 'alindi' : ''}"><i style="width:${Math.floor(a.s / a.h * 100)}%"></i><span><small>${GOREV_AD[a.i]}</small>${GOREVLER[a.id].yaz(a)}</span><em>${a.al ? 'Alındı' : b ? '' : `${Math.floor(a.s)}/${a.h}`}</em>${a.al ? '' : b ? `<button data-odul="${i}">${a.p} ₺ al</button>` : `<b>${a.p} ₺</b>${g.degis ? '' : `<button class="dgs" data-degis="${i}" aria-label="Görevi değiştir">↻</button>`}`}</div>`; }).join('')
    + `<p class="tk">${g.bitti ? 'Bugün tamam, yarın yenileri gelir.' : 'Üçü bitince takvime 1 gün işlenir.'}${buyuk ? ` 👑 ${buyuk.ad} takımı` : ''}</p><div class="takvim">${[...Array(30).keys()].map(i => `<span class="${i < n ? 'dolu' : ''} ${i === 29 ? 'son' : i % 3 === 2 ? 'hd' : ''}">${i === 29 ? '👑' : i % 3 === 2 ? '🎁' : i < n ? '✓' : i + 1}</span>`).join('')}</div><p class="tk">🎁 kıyafet parçası, 👑 tam takım. Gün kaçırsan da takvim silinmez. ↻ günde bir görev değiştirir.</p>`;
}
function gorevBagla() {
  const g = K.gorev; if (!g) return; if (!g.gor) { g.gor = 1; kaydet(); }
  $('kart').querySelectorAll('[data-odul]').forEach(b => b.onclick = () => { const a = g.l[b.dataset.odul]; if (a.al || !gorevBitti(a)) return; a.al = 1; K.para += a.p; K.gun.odul += a.p; cal('kasa'); kaydet(); profil(); });
  $('kart').querySelectorAll('[data-degis]').forEach(b => b.onclick = () => { if (g.degis) return; g.degis = 1; const i = +b.dataset.degis; g.l[i] = gorevSec(g.l[i].i, g.l.map(a => a.id), g.l[i].id); cal('pop'); kaydet(); profil(); });
}

/* ---------- NURİ ---------- */
const N = elVer(kisiYap(nuriYap(K.giysi), 0, .2, 0)); N.al = 0; sahne.add(N.m);
const kapasite = () => 3 + 2 * K.yuk.tepsi, girdi = { x: 0, z: 0 }, tus = {};
function nuriGuncelle(d) {
  if (G.acik) { G.yon += ((tus.sol ? 1 : 0) - (tus.sag ? 1 : 0)) * 2.4 * d; N.don = G.yon; }
  let x = girdi.x + (tus.d ? 1 : 0) - (tus.a ? 1 : 0), z = girdi.z + (tus.s ? 1 : 0) - (tus.w ? 1 : 0); const u = Math.hypot(x, z), h = 5 * (1 + .14 * K.yuk.hiz) * d; N.yuruyor = u > .12;
  if (N.yuruyor) { if (u > 1) { x /= u; z /= u; } if (G.acik) { const s = Math.sin(G.yon), c = Math.cos(G.yon), i = -z, r = x; x = s * i - c * r; z = c * i + s * r; } else { const s = Math.sin(DON_.a), c = Math.cos(DON_.a), i = x; x = i * c + z * s; z = z * c - i * s; N.don = Math.atan2(x, z); } const r = .27, xk = kapali(N.x + x * h, N.z, r), zk = kapali(N.x, N.z + z * h, r);
    if (!xk) N.x += x * h; if (!zk && !kapali(N.x, N.z + z * h, r)) N.z += z * h;
    // köşeye sürtünce takılma, kenardan kayarak geç
    if (xk && Math.abs(z) < .5) { for (const y of [1, -1]) if (!kapali(N.x + x * .1, N.z + y * .4, r) && !kapali(N.x, N.z + y * h * .7, r)) { N.z += y * h * .7; break; } }
    else if (zk && Math.abs(x) < .5) { for (const y of [1, -1]) if (!kapali(N.x + y * .4, N.z + z * .1, r) && !kapali(N.x + y * h * .7, N.z, r)) { N.x += y * h * .7; break; } }
    N.x = Math.max(O.cardakM ? -18.6 : -14, Math.min(29, N.x)); N.z = Math.max(acik('buyuk') || acik('arka') || acik('avlu') ? -16 : acik('teras') ? -14.4 : acik('cam') ? -12.8 : K.sube === 5 && acik('bakim') ? -13.8 : -5, Math.min(14, N.z)); }
  N.isli = false;
  for (const k of O.koltuk) {
    const uz = Math.hypot(N.x - k.x, N.z - k.z); if (uz > 1.55) continue;
    if (k.dolu && k.dolu.hal === 'bekle' && (N.ver = (N.ver || 0) - d) <= 0) { const t = N.elde.find(t => k.dolu.istek[t]); if (t) { N.ver = .12; servisEt(k, N, t); if (K.ders < 2) K.ders = 2; } }
    if (k.kirliMi) { N.isli = true; if (temizle(k, d)) gorevSay('masa'); }
  }
  for (const c of [...O.cop]) if (Math.hypot(N.x - c.x, N.z - c.z) < .85) { if (!c.leke) { copSil(c); gorevSay('yer'); } else { N.isli = true; if ((c.temiz += d) > .6) { copSil(c); gorevSay('yer'); } } }
  for (const w of wcler()) { if (w.kirliMi && Math.hypot(N.x - w.kir.position.x, N.z - w.kir.position.z) < 1.4) { N.isli = true; if (temizle(w, d)) gorevSay('yer'); } }
  if (Object.values(O.tezgah).some(t => t.nuriVar && t.adet < YIGIN) || O.kasa.nuri && O.kasa.sira.length || O.yer.some(y => y.dolu && y.dolu.hal === 'koltukta' && y.nuri === O.t)) N.isli = true;
  canlandir(N, d, 1.25); if (O.durak) durakGuncelle(d);
}

/* ---------- YERDEKİ AÇILIM KARELERİ ---------- */
function kareDoku(a) { const kal = Math.max(0, Math.ceil(a.fiyat - (S().odenen[a.id] || 0))), o = (S().odenen[a.id] || 0) / a.fiyat; return tuval(256, 256, x => {
  x.fillStyle = kilitli(a) ? '#5a5a5ad0' : '#2f7d32d0'; x.beginPath(); x.roundRect(8, 8, 240, 240, 34); x.fill(); x.save(); x.clip(); x.fillStyle = '#69bd55'; x.fillRect(0, 256 * (1 - o), 256, 256); x.restore(); x.strokeStyle = '#fff'; x.lineWidth = 9; x.setLineDash([26, 15]); x.stroke();
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; const s = a.ad.split(' '); let b = 50; x.font = YAZI(b); while (Math.max(...s.map(p => x.measureText(p).width)) > 205) x.font = YAZI(b -= 3); s.forEach((p, i) => x.fillText(p, 128, (s.length > 1 ? 66 : 90) + i * 52)); x.fillStyle = '#ffe066'; x.font = YAZI(kilitli(a) ? 42 : 54); x.fillText(kilitli(a) ? 'Seviye ' + a.seviye : kal + ' ₺', 128, 190); }); }
function kareleriKur() {
  for (const k of O.kare) { dunya.remove(k.m); k.m.material.map.dispose(); k.m.geometry.dispose(); k.m.material.dispose(); }
  const olur = a => !a.gerek || [].concat(a.gerek).every(acik), l = ACILIMLAR[K.sube], dur_ = l.findIndex(a => a.bekle && !acik(a.id) && !olur(a));
  O.kare = (dur_ < 0 ? l : l.slice(0, dur_)).filter(a => !acik(a.id) && olur(a) && !((a.gerek === 'yuzen' || a.gerek === 'fener') && yanasiyor(a.gerek))).slice(0, 2).map(kareYeri).map(a => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ map: kareDoku(a), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(a.x, .07 + yukseklik(a.x, a.z), a.z); m.renderOrder = 1; dunya.add(m); return { a, m, t: 0 }; });   // halıların (.043) üstünde durmalı
}
function kareGuncelle(k, d) {
  if (kilitli(k.a)) return;
  if (Math.abs(N.x - k.a.x) > .85 || Math.abs(N.z - k.a.z) > .85 || N.yuruyor) { k.t = 0; return; }
  if ((k.t += d) < .2 || K.para <= 0) return;
  const od = S().odenen[k.a.id] || 0, v = Math.min(K.para, k.a.fiyat - od, k.a.fiyat / 1.1 * d); K.para -= v; S().odenen[k.a.id] = od + v; cal('coins');
  if ((k.r = (k.r || 0) + d) > .06) { k.r = 0; k.m.material.map.dispose(); k.m.material.map = kareDoku(k.a); if (!O.hizli) ucur(paraGeo, [N.x, 1.2, N.z], [k.a.x, .05, k.a.z]); }
  if (od + v >= k.a.fiyat - .001) {
    S().acik.push(k.a.id); delete S().odenen[k.a.id]; K.para = Math.round(K.para); if (K.ders < 4) K.ders = 4; ac(k.a.id); duvarKur(); kareleriKur(); yaz(k.a.soz, 0, 0, 0, true); cal('fanfare'); kaydet();
    // Nuri yeni eşyanın içinde kaldıysa en yakın boş yere al
    if (kapali(N.x, N.z, .3)) { let en = 1e9, p = null; for (let a = 0; a < 32; a++) for (let r = .4; r < 2.6; r += .2) { const x = N.x + Math.cos(a / 5.1) * r, z = N.z + Math.sin(a / 5.1) * r; if (r < en && !kapali(x, z, .32)) { en = r; p = [x, z]; } } if (p) [N.x, N.z] = p; }
    for (const m of [...O.musteri, ...O.garson, ...O.usta, ...(O.kasiyer ? [O.kasiyer] : []), ...(O.temizlikci ? [O.temizlikci] : [])]) if (m.yol.length) { const s = m.yol[m.yol.length - 1]; git(m, s[0], s[1]); }
  }
}

/* ---------- YOL GÖSTERME ---------- */
const ok = birlestir([parca(KONI, '#ffd34d', [0, 0, 0], [.34, .55, .34], [Math.PI, 0, 0]), sil('#ffd34d', [0, .45, 0], .14, .4)], false); sahne.add(ok);
function yolGoster() {
  let h = null, m = ''; const bek = O.koltuk.find(k => k.dolu && k.dolu.hal === 'bekle'), par = O.kasa.sira.length > 0, kare = O.kare.find(k => !kilitli(k.a)), yeter = kare && K.para + (S().odenen[kare.a.id] || 0) >= kare.a.fiyat;
  if (K.ders < 2) { if (!N.elde.length) { h = { x: T().anaX, z: -2.4 }; m = 'Parmağını sürükle, makinenin önünde dur'; } else if (bek) { h = bek; m = 'Tostu müşteriye götür'; } else m = 'Müşteri geliyor…'; }
  else if (K.ders === 2) { if (par) { h = KASA; m = 'Kasaya geç, hesabı al'; } else m = 'Afiyetle yiyor…'; }
  else if (R.kesinti && O.pano) { h = O.pano; m = 'Elektrik gitti, sokaktaki panoya koş'; }
  else if (R.ozel && R.ozel.no === K.sube && ozelBekler()) {
    const z = R.ozel.m, kim = R.ozel.tur === 'unlu' ? 'ünlü' : 'gurme', e = Object.keys(z.istek).filter(t => z.istek[t]);
    if (z.hizmet) { h = z.yer || z.koltuk; m = 'Ünlünün yanında dur, sen ilgilen: 5 kat öder'; } else if (N.elde.some(t => e.includes(t))) { h = z; m = kim === 'ünlü' ? 'Ünlüye sen götür: 5 kat öder' : 'Gurmeye siparişini götür'; } else { const t = Object.values(O.tezgah).find(t => e.includes(t.tur)); if (t) h = { x: t.x, z: t.onZ }; m = kim === 'ünlü' ? 'Ünlünün siparişini sen al' : 'Gurmenin siparişini sen al'; }
  }
  else if (R.ozel && R.ozel.no === K.sube && R.ozel.tur === 'gurme' && R.ozel.m.hal === 'ye') { h = O.cop[0] || O.koltuk.find(k => k.kirliMi) || null; m = h ? 'Gurme yerken ortalığı temizle!' : 'Gurme not alıyor…'; }
  else if (T().kuafor && gelinBek() && gelinBek().sure * gelinBek().yer.calis < (1 - gelinBek().is) * HIZMET.gelin) { const y = gelinBek().yer; h = { x: y.x, z: y.z }; m = 'Gelini yetiştir, yanında dur!'; }
  else if (T().kuafor && O.yer.some(y => !y.sabit && y.dolu && y.dolu.hal === 'koltukta' && !y.calis && !O.usta.some(u => u.yer === y))) { const y = O.yer.find(y => !y.sabit && y.dolu && y.dolu.hal === 'koltukta' && !y.calis && !O.usta.some(u => u.yer === y)); h = { x: y.x, z: y.z }; m = 'Koltuktaki müşterinin yanında dur'; }
  else if (O.paket && O.paket.s && (K.paket || 0) < 3 && N.elde.some(t => O.paket.s.istek[t])) { h = O.paket; m = 'Paketi kuryeye götür'; }
  else if (!O.kasiyer && O.kasa.sira.length > 2) { h = KASA; m = `Kasada ${O.kasa.sira.length} kişi bekliyor`; }
  else if (yeter) { h = kare.a; m = K.ders < 4 ? `Yeşil karede dur: ${kare.a.ad}` : `${kare.a.ad} için paran yetti!`; }
  else if (digerleri().some(no => !K.subeler[no].gezildi)) m = 'Haritaya dokun, yeni dükkânına geç';
  else if (isletmeHazir() && K.para >= enUcuz()) m = 'Haritadan yeni işletmeni seç';
  else if (wcKirli() && !O.garson.length) { h = wcKirli().kir.position; m = 'Tuvalet temizlik bekliyor'; }
  else if (K.ders === 3) m = 'Tost sat, para biriktir';
  if (kapandi() && K.ders >= 4) { const n = iceride(); if (!yeter || n) { h = null; m = n ? `Kapı kapandı, içeride ${n} müşteri var` : ''; } if (!n) m = ''; }
  if (G.acik && h && m) { let f = Math.atan2(h.x - N.x, h.z - N.z) - G.yon; f = Math.atan2(Math.sin(f), Math.cos(f)); m += Math.abs(f) > 2.3 ? ' (arkanda)' : f > .5 ? ' (solda)' : f < -.5 ? ' (sağda)' : ''; }
  if ($('ipucu').textContent !== m) $('ipucu').textContent = m;
  ok.visible = !!h; if (h) { ok.position.set(h.x, (G.acik ? 1.95 : 2.9) + Math.sin(O.t * 6) * .16, h.z); ok.rotation.y = O.t * 2; }
}

/* ---------- GÜN ---------- */
const kapandi = () => K.gun.saat >= GUN.kapa;
const saatYaz = s => { const d = Math.floor(s / 10) * 10; return `${String(d / 60 | 0).padStart(2, '0')}:${String(d % 60).padStart(2, '0')}`; };
// öbür şubenin sırası kapanışı bekletmez, dükkân kapanınca hesapları alınır
const iceride = () => [O, ...digerleri().map(no => DUNYA[no] && DUNYA[no].O)].reduce((n, o) => n + (o ? o.musteri.filter(m => m.hal !== 'git' && (m.hal !== 'sira' || o === O)).length : 0), 0);
const GUN_SOZ = { 720: 'Öğle yoğunluğu başladı!', 1080: 'Akşam kalabalığı geliyor!', 1380: 'Kapanışa 1 saat!', 1440: 'Saat 24:00, kapıyı kapattık!' };
function gunGuncelle(d) {
  if (kapandi() || K.ders < 2) return;              // ilk müşteriye kadar saat beklesin
  const g = K.gun, once = g.saat; g.saat = Math.min(GUN.kapa, g.saat + d * GUN.hiz);
  for (const s in GUN_SOZ) if (once < s && g.saat >= s) { bildir(GUN_SOZ[s], 'ding'); if (+s === GUN.kapa) kaydet(); }
}
function dukkaniKapat() {
  if (!kapandi() || iceride() || R.gecis) return;
  const topla = () => { for (const m of [...O.kasa.sira]) if (m.isim) siradanCik(m); else { tahsilEt(hesap(m)); cik(m); } O.kasa.sira = []; for (const c of O.cop) dunya.remove(c.m); O.cop = []; for (const k of [...O.koltuk, ...wcler()]) if (k && k.kirliMi) { k.kirliMi = (k.kirli || k.kir).visible = false; k.tut = null; k.kirliT = 0; } O.sonraki = 1; };
  topla(); for (const no of digerleri()) arkada(no, topla);                           // kasa sayılır, gece temizliği yapılır
  const g = K.gun, ciro = Object.values(g.ciro).reduce((a, b) => a + b, 0), rekor = ciro > K.rekor && K.rekor > 0; K.rekor = Math.max(K.rekor, ciro); K.gun = BOS_GUN(g.no + 1); gunPlanla(); gorevYenile(); kaydet(); cal('fanfare');
  const s = (ad, v, r = '') => `<div class="${r}"><span>${ad}</span><b>${v}</b></div>`, net = ciro + g.odul;
  kart(`<h2>${g.no}. gün bitti</h2><div class="ozet">${ikiSube() ? NOLAR.filter(subeAcik).map(no => s(TEMALAR[no].ad, g.ciro[no] + ' ₺')).join('') : s('Günlük ciro', ciro + ' ₺')}${s('Doyan müşteri', g.musteri)}${s('Kızıp giden', g.kizan)}${g.odul ? s('Ödüller', '+' + g.odul + ' ₺') : ''}${g.olay && g.olayPara ? s(`${OLAYLAR[g.olay].ad} kazandırdı`, g.olayPara + ' ₺', 'olay') : ''}${s(rekor ? 'Rekor kırdın!' : 'En iyi günün', K.rekor + ' ₺', 'rekor')}${s('Kazancın', net + ' ₺', 'net')}</div><button id="git">${g.no + 1}. güne başla</button>`);
  $('git').onclick = () => { if (K.gun.olay) { olayKarti(); return; } devam(); yaz(`${K.gun.no}. gün, günaydın!`, 0, 0, 0, true); if (K.olay.id) setTimeout(() => yaz(OLAYLAR[K.olay.id].yarin, 0, 0, 0, true), 2200); };
}
// Akşam olunca hava kararır, lambalar yanar
const LAMBA = [0, 1].map(() => { const l = new THREE.PointLight('#ffc678', 0, 20, 1); sahne.add(l); return l; }), RENK = Object.fromEntries(['#fff4e0', '#8fa6e8', '#ffe2b4', '#ff9a55', '#8aa0e0', '#1d2a4a', '#a9d9ee', '#7f8c98'].map(r => [r, new THREE.Color(r)]));
// Yağmur: damlalar bir kez kurulur, sonra tek parça olarak aşağı kayar (telefonu yormaz). Yalnız dükkânın dışına düşer
let yagM = null;
function yagmurCiz(v) {
  if (!yagM) {
    if (!v) return; const a = []; for (let i = 0; i < 420; i++) { const yanda = i % 5 === 0, x = yanda ? -23 + Math.random() * 11.5 : -20 + Math.random() * 42, z = yanda ? -8 + Math.random() * 14 : 6.4 + Math.random() * 12, y = Math.random() * 7; for (const Y of [y, y + 7]) a.push(x, Y, z, x + .05, Y, z, x + .13, Y + .75, z); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(a), 3)); yagM = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#dcecf7', transparent: true, opacity: .75, depthWrite: false, side: THREE.DoubleSide })); yagM.frustumCulled = false; sahne.add(yagM);
  }
  yagM.visible = v; if (v) yagM.position.y = -(O.t * 12 % 7);
}
function isik() {
  const s = K.gun.saat / 60, g = Math.max(0, Math.min(1, (s - 17.5) / 3.5)), ak = Math.max(0, 1 - Math.abs(s - 18.8) / 1.8);
  gokIsik.intensity = 1.9 - .95 * g; gokIsik.color.copy(RENK['#fff4e0']).lerp(RENK['#8fa6e8'], g); gunes.intensity = 2.6 - 1.9 * g; gunes.color.copy(RENK['#ffe2b4']).lerp(RENK['#ff9a55'], ak * .8).lerp(RENK['#8aa0e0'], g * .8);
  const yag = olayMi('yagmur'), ks = R.kesinti ? .5 : 1; if (yag) { gokIsik.intensity *= .88; gunes.intensity *= .5; } if (olayMi('sicak')) gunes.intensity *= 1.15; gokIsik.intensity *= ks; gunes.intensity *= ks; yagmurCiz(yag);
  sahne.background.set(G.acik ? '#a9d9ee' : T().gok).lerp(RENK['#7f8c98'], yag ? .45 : 0).lerp(RENK['#ff9a55'], ak * .25).lerp(RENK['#1d2a4a'], g * .8); SIS.color.copy(sahne.background);
  LAMBA[0].position.set(0, 3.6, 1.6); LAMBA[1].position.set(K.sube !== 2 ? 11 : 15, 3.6, 1); if (K.sube === 2 && acik('arka') && N.z < -3) LAMBA[1].position.set(N.x > 7 ? 11.5 : -2, 3.6, N.x > 7 && N.z < -11.5 ? -13.5 : -9.5); if (O.fenerM && N.x > 18.5) LAMBA[1].position.set(24.2, 4, -5); fenerIsik(g); if (K.sube === 4 && N.z < -5) LAMBA[1].position.set(N.x > 7 ? 13 : N.x < -10.5 ? -15.4 : AVLU.x + 2, 3.4, -9); if (K.sube === 5 && N.z < -5) LAMBA[1].position.set(N.x > 7.2 ? 11.4 : N.x < -7.2 ? -10.7 : 0, 3.6, -9); if (K.sube === 3 && N.z < -5) LAMBA[1].position.set(N.x > 7.2 ? 13 : N.x < -7.2 ? -10.5 : 0, N.x > 7.2 ? 4.2 : 3.4, -9.4); if (K.sube === 1 && N.z < -4) LAMBA[1].position.set(acik('arka') && N.x < 7 ? -3 : 14, 3.6, -10.5); LAMBA[0].intensity = R.kesinti ? 0 : 8 * g; LAMBA[1].intensity = R.kesinti ? 0 : acik('salon') || acik('arka') || acik('masaj') || acik('gelin') ? 9 * g : 0;
}
$('kapat').onclick = () => { $('kapat').blur(); if (basladi && !dur) dukkaniKapat(); };

/* ---------- DÖNGÜ ---------- */
// Bir şubede Nuri olmadan da yürüyen işler
function isleyis(d) {
  O.t += d; kasaGuncelle(d); if (O.temizlikci) temizlikciGuncelle(O.temizlikci, d); if (O.hayran > 0) O.hayran -= d;
  if (O.paket && (!O.arka || O.paket.hal === 'git' || O.paket.hal === 'don')) paketGuncelle(O.paket, d);   // paket siparişi sen gelene kadar bekler
  for (const k of O.koltuk) k.kirliT = k.kirliMi ? (k.kirliT || 0) + d : 0;
  if (kapandi()) O.olcT = O.toplanan = 0; else if ((O.olcT += d) > 15) { const s = S(), v = O.toplanan * 60 / O.olcT; s.kazanc = s.kazanc ? s.kazanc + (v - s.kazanc) * .15 : v; O.olcT = O.toplanan = 0; } for (const t of Object.values(O.tezgah)) tezgahGuncelle(t, d);
  if (BOLGE[K.sube] && ((O.bolT = (O.bolT || 0) - d) <= 0 || O.bolN !== O.garson.length + O.koltuk.length * 100)) { O.bolT = 25; O.bolN = O.garson.length + O.koltuk.length * 100; bolgeDagit(); }
  if ((O.sonraki -= d) <= 0) { musteriGel(); O.sonraki = Math.max(O.tezgah.tost2 ? .9 : T().okey ? 2.5 : T().sahil ? 1.1 - .04 * S().acik.filter(a => PLATFORM[a]).length : 1.1, T().kuafor ? 13 / (O.yer.length + O.usta.length * .25) : 5 - O.koltuk.length * .28) * (.8 + Math.random() * .4) * YOGUN(K.gun.saat / 60) * gelisCarpan(); }
  for (const m of O.musteri) musteriGuncelle(m, d); O.musteri = O.musteri.filter(m => !m.bitti);
  for (const g of O.garson) garsonGuncelle(g, d); if (T().kuafor) kuaforGuncelle(d);
  O.ucan = O.ucan.filter(u => { const q = Math.min(1, (u.t += d) / .32), b = u.b.length === 2 ? [u.b[0].x, u.b[1], u.b[0].z] : u.b; u.m.position.set(u.a[0] + (b[0] - u.a[0]) * q, u.a[1] + (b[1] - u.a[1]) * q + Math.sin(q * 3.14) * .7, u.a[2] + (b[2] - u.a[2]) * q); if (q < 1) return true; dunya.remove(u.m); u.son && u.son(); return false; });
  O.buyuyen = O.buyuyen.filter(b => { const q = Math.min(1, (b.t += d) / .45); b.m.scale.setScalar(Math.max(.01, 1 + 2.7 * (q - 1) ** 3 + 1.7 * (q - 1) ** 2)); if (q === 1 && O.koltuk.some(k => k.g === b.m)) O.masaYeni = true; return q < 1; }); if (O.masaYeni) { O.masaYeni = false; masaTopla(); }
}
// Öbür dükkânlar sırayla ilerler: her karede en fazla ikisi, biriken süreyle
const ARKA = { sure: {}, sira: 0 };
function arkaPlan(d) {
  const l = digerleri().filter(no => DUNYA[no]); for (const no of l) ARKA.sure[no] = (ARKA.sure[no] || 0) + d;
  for (let i = 0; i < Math.min(2, l.length); i++) { const no = l[ARKA.sira++ % l.length], t = ARKA.sure[no]; ARKA.sure[no] = 0; if (t) arkada(no, () => isleyis(t)); }
}
function guncelle(d) {
  nuriGuncelle(d); if (R.gecis) return; gunGuncelle(d); isleyis(d);
  if (O.direk) O.direk.offset.y = -O.t * .35 % 1;
  if (O.deniz) { O.deniz.offset.x = O.t * .012; O.deniz.offset.y = Math.sin(O.t * .5) * .02; } O.sallanan.forEach((s, i) => { s.m.position.y = s.y + Math.sin(O.t * 1.6 + i * 2) * .05; s.m.rotation.x = Math.sin(O.t * 1.2 + i) * .03; });
  for (const y of [...O.yanasan]) { const q = Math.min(1, (y.t += d) / 2.6); if (y.dik) y.m.position.y = -y.dik * (1 - q) ** 3; else y.m.position.x = y.x + y.u * (1 - q) ** 3; if (q === 1) { O.yanasan = O.yanasan.filter(a => a !== y); if (y.ad !== 'midye') { duvarKur(); kareleriKur(); } } }
  if (O.uzayan) { const u = O.uzayan, q = Math.min(1, (u.t += d) / .9), e = 1 - (1 - q) ** 3; if (u.z) { u.m.scale.set(1, 1, Math.max(.01, e)); u.m.position.set(0, 0, -5.9 * (1 - e)); } else { u.m.scale.set(Math.max(.01, e), 1, 1); u.m.position.set(7.2 * (1 - e), 0, 0); } if (q === 1) O.uzayan = null; } arkaPlan(d); olayGuncelle(d); seviyeGuncelle(); haberVer();
  for (const k of [...O.kare]) if (O.kare.includes(k)) kareGuncelle(k, d);
  if (R.sonuc && !O.hizli) gurmeKarti();
  if (!dur && R.hediye && !O.hizli) hediyeKarti(); if (!K.gorev && K.seviye >= 2) gorevYenile();
  if (!dur && isletmeHazir() && K.soruldu !== siradaki() + 1 && K.para >= enUcuz() && !O.hizli) isletmeSor();
  if ((O.kayitT = (O.kayitT || 0) + d) > 4) { O.kayitT = 0; kaydet(); }
}
function gozAc(v) {
  G.acik = v; K.goz = v; G.yon = N.don; G.egim = -.12; boyut(); gokAyar(); if (G.ic) G.ic.visible = v; if (!v && document.pointerLockElement) document.exitPointerLock();
  for (const c of N.m.children) c.visible = !v || c === N.elG; N.elG.position.set(...(v ? [-.34, 1.12, .72] : [0, .82, .52])); N.elG.scale.setScalar(v ? .5 : 1);
  for (const m of [...O.musteri, O.paket && O.paket.s]) if (m && m.balon) { m.im = ''; balonCiz(m); } $('goz').textContent = v ? 'Yukarıdan bak' : "Nuri'nin gözü"; tuslariBirak(); kamHedef.set(N.x, 0, N.z);
}
// Ekranı döndürme: h hedef açı, a o anki açı. Tostçu, Balık Ekmek ve Kahveci'de, öbür dükkânlar henüz dört yandan güzel değil.
const DON_ = { h: 0, a: 0 }, donOlur = () => !G.acik, duvarOrt = { uKam: { value: new THREE.Vector2(0, 1) }, uDon: { value: 0 } };
const DUVAR_MAT = MAT.clone(); DUVAR_MAT.onBeforeCompile = s => {    // kamerayla Nuri'nin arasına giren duvar bel hizasına iner
  Object.assign(s.uniforms, duvarOrt); s.vertexShader = 'attribute vec3 yan; uniform vec2 uKam; uniform float uDon;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    float yn = dot(yan.xy, uKam); yn = smoothstep(.12, .45, mix(yn, abs(yn), yan.z)) * uDon; float yh = min(transformed.y, .95 + (transformed.y - .95) * .1); transformed.y = mix(transformed.y, yh, yn);`); };
function duvarYonu(l, w) {                         // her parçaya, bağlı olduğu yüksek duvarın dışa bakan yönünü yazar
  for (const g of l) {
    g.computeBoundingBox(); const b = g.boundingBox, x = (b.min.x + b.max.x) / 2, z = (b.min.z + b.max.z) / 2, n = g.attributes.position.count, a = new Float32Array(n * 3); let en = .9, y = null;
    if (b.max.y > 1.05) for (const q of w) { const u = Math.hypot(Math.max(q[0] - x, 0, x - q[1]), Math.max(q[2] - z, 0, z - q[3])); if (u < en) { en = u; y = q; } }
    if (y) { const yatay = y[1] - y[0] > y[3] - y[2], ic = !yatay && Math.abs(Math.abs(y[0] + .1) - 7.1) < .15 || yatay && y[2] > -6 && acik('arka'), v = yatay ? [0, -1, +ic] : [y[0] < 0 ? -1 : 1, 0, +ic]; for (let i = 0; i < n; i++) a.set(v, i * 3); }
    g.setAttribute('yan', new THREE.BufferAttribute(a, 3));
  }
}
function donGuncelle(d) {
  if (!donOlur()) DON_.h = DON_.a = 0; if (tus.q) DON_.h -= 1.9 * d; if (tus.e) DON_.h += 1.9 * d;
  DON_.a += (DON_.h - DON_.a) * Math.min(1, d * 14); if (Math.abs(DON_.h - DON_.a) < .0005) DON_.a = DON_.h;
  duvarOrt.uKam.value.set(Math.sin(DON_.a), Math.cos(DON_.a)); duvarOrt.uDon.value = donOlur() ? 1 : 0;
  const c = Math.cos(DON_.a); if (O.tabela && (K.sube === 2 || K.sube === 5)) O.tabela.visible = c > -.3; if (O.tabela && K.sube !== 2 && K.sube !== 5) { if (O.menu3) O.menu3.visible = c > -.12; O.tabela.visible = c > -.3; O.menu.visible = c > -.12; if (O.menu2 && K.sube !== 3) O.menu2.visible = c > -.12; }
  const p = Math.atan2(Math.sin(DON_.a), Math.cos(DON_.a)), s = Math.abs(p) > .03; if ($('pusula').hidden === s) $('pusula').hidden = !s; if (s) $('pusula').firstElementChild.style.transform = `rotate(${(p * 57.2958).toFixed(1)}deg)`;
}
function donSifirla() { DON_.a = Math.atan2(Math.sin(DON_.a), Math.cos(DON_.a)); DON_.h = 0; }
function yuvTabelaAyar(d) {
  const g = O.yuvTabela; if (!g) return; const p = N.x - YUV.x, q = N.z - YUV.z, s_ = Math.sin(DON_.a), c_ = Math.cos(DON_.a), x = p * c_ - q * s_, z = p * s_ + q * c_, h = !G.acik && Math.abs(x) < 3.2 && z < -1.2 && z > -6.5 ? .22 : 1, m = g.yazi.material;
  g.position.y = G.acik ? -.62 : 0; m.opacity += (h - m.opacity) * Math.min(1, d * 7); const s = m.opacity < .98; if (m.transparent !== s) { m.transparent = s; m.needsUpdate = true; } g.ustu.visible = !s;
}
function kamera(d) {
  donGuncelle(d); yuvTabelaAyar(d); tenteAyar(d);
  if (G.acik) { const b = N.yuruyor ? Math.sin(N.adim) * .025 : 0, c = Math.cos(G.egim); N.m.rotation.y = G.yon; const yk = yukseklik(N.x, N.z); N.m.position.y = yk; kam.position.set(N.x, 1.62 + b + yk, N.z); kam.lookAt(N.x + Math.sin(G.yon) * c, 1.62 + b + yk + Math.sin(G.egim), N.z + Math.cos(G.yon) * c); gunes.position.set(N.x + 7, 16, N.z + 6); gunes.target.position.set(N.x, 0, N.z); return; }
  const ds = Math.sin(DON_.a), dc = Math.cos(DON_.a); kamHedef.lerp(gec.set(N.x - .3 * ds, 0, N.z - .3 * dc), Math.min(1, d * 6)); const u = EN < BOY ? 1.12 : BOY < 500 ? .9 : 1.05; const [ky, kz] = T().bufe || T().sahil || T().okey || T().kafe || T().kuafor ? [12.2, 13.6] : [15.5, 12.5]; kam.position.set(kamHedef.x + kz * u * ds, ky * u, kamHedef.z + kz * u * dc); kam.lookAt(kamHedef.x, .4, kamHedef.z); gunes.position.set(kamHedef.x + 7, 16, kamHedef.z + 6); gunes.target.position.copy(kamHedef); }
let son = 0, kareNo = 0, olcu = { t: 0, n: 0 };
function netlikAyar(ms) {                          // 3 saniyelik ortalamaya bakar, takılıp kalan tek kareyi saymaz
  if (dur || document.hidden || ms > 250) { olcu = { t: 0, n: 0 }; return; }
  olcu.t += ms; olcu.n++; if (olcu.t < 3000) return; const o = olcu.t / olcu.n; olcu = { t: 0, n: 0 }; if (o > 21 && netlik < NET.length - 1) { netlik++; while (netlik < NET.length - 1 && NET[netlik] >= (devicePixelRatio || 1)) netlik++; boyut(); }
}
function dongu(z) { netlikAyar(z - son); cizer.shadowMap.needsUpdate = !(kareNo++ % 2); const d = Math.min(.05, (z - son) / 1000 || 0); son = z; if (!dur) guncelle(d); kamera(d || .016); isik(); yolGoster(); if (kareNo % 6 === 1) paraYaz(); dayiYigin(); if (O.kavKol) O.kavKol.rotation.y = O.t * 1.3; if (O.buhar) buharOyna(); cizer.render(sahne, kam); requestAnimationFrame(dongu); }

/* ---------- KONTROL ---------- */
let bas = null, bakis = null, iki = null;           // iki: ikinci parmak. Yürürken yana çekince, dururken iki parmağı burunca ekran döner const kol = $('kol');
function bakin(dx, dy, h) { G.yon -= dx * h; G.egim = Math.max(-1.2, Math.min(.9, G.egim - dy * h)); }
document.addEventListener('mousemove', e => { if (G.acik && !dur && document.pointerLockElement) bakin(e.movementX, e.movementY, .0024); });
$('c').addEventListener('pointerdown', e => {
  const p = nokta(e); if (dur) return; if (G.acik && (e.pointerType === 'mouse' || p.x > EN * .45)) { bakis = { id: e.pointerId, x: p.x, y: p.y }; if (e.pointerType === 'mouse' && !document.pointerLockElement) { try { const s = $('c').requestPointerLock(); s && s.catch && s.catch(() => { }); } catch { } } return; }
  if (bas) { if (iki || !donOlur()) return; const yurur = Math.hypot(girdi.x, girdi.z) > .3; iki = { id: e.pointerId, x: p.x, y: p.y, bur: !yurur }; if (iki.bur) { girdi.x = girdi.z = 0; kol.style.display = 'none'; iki.bx = bas.sx; iki.by = bas.sy; } return; }
  bas = { sx: p.x, sy: p.y, id: e.pointerId, x: p.x, y: p.y }; try { $('c').setPointerCapture(e.pointerId); } catch { } kol.style.display = 'block'; kol.style.left = p.x + 'px'; kol.style.top = p.y + 'px'; kol.firstChild.style.transform = ''; });
addEventListener('pointermove', e => { const p = nokta(e); if (bakis && e.pointerId === bakis.id && !document.pointerLockElement) { bakin(p.x - bakis.x, p.y - bakis.y, .006); bakis.x = p.x; bakis.y = p.y; return; } if (iki && bas && (e.pointerId === iki.id || iki.bur && e.pointerId === bas.id)) { ikiOynat(e, p); return; } if (!bas || e.pointerId !== bas.id) return; bas.sx = p.x; bas.sy = p.y; let x = p.x - bas.x, y = p.y - bas.y; const u = Math.hypot(x, y); if (u > 50) { x *= 50 / u; y *= 50 / u; } girdi.x = x / 50; girdi.z = y / 50; kol.firstChild.style.transform = `translate(${x}px,${y}px)`; });
function ikiOynat(e, p) {
  if (!iki.bur) { DON_.h -= (p.x - iki.x) * .0075; iki.x = p.x; iki.y = p.y; return; }
  const once = Math.atan2(iki.y - iki.by, iki.x - iki.bx), ox = (iki.x + iki.bx) / 2; if (e.pointerId === iki.id) { iki.x = p.x; iki.y = p.y; } else { iki.bx = p.x; iki.by = p.y; }
  const f = Math.atan2(iki.y - iki.by, iki.x - iki.bx) - once; DON_.h += Math.atan2(Math.sin(f), Math.cos(f)) - ((iki.x + iki.bx) / 2 - ox) * .005;
}
function ikiBirak(e) {                             // parmaklardan biri kalkınca kalan parmak yürütmeye döner
  const k = iki; iki = null; const p = Math.atan2(Math.sin(DON_.h), Math.cos(DON_.h)); if (Math.abs(p) < .12) DON_.h -= p;
  if (!k.bur) { if (e.pointerId === k.id) return true; bas = null; girdi.x = girdi.z = 0; kol.style.display = 'none'; return true; }
  const o = e.pointerId === k.id ? { id: bas.id, x: k.bx, y: k.by } : { id: k.id, x: k.x, y: k.y }; bas = { ...o, sx: o.x, sy: o.y }; kol.style.left = o.x + 'px'; kol.style.top = o.y + 'px'; kol.firstChild.style.transform = ''; return true;
}
function birakKol(e) { if (!e) iki = null; else if (iki && bas && (e.pointerId === iki.id || e.pointerId === bas.id)) return ikiBirak(e); if (!e || (bakis && e.pointerId === bakis.id)) { bakis = null; if (e) return; } if (e && bas && e.pointerId !== bas.id) return; bas = null; girdi.x = girdi.z = 0; kol.style.display = 'none'; }
addEventListener('pointerup', birakKol); addEventListener('pointercancel', birakKol);
const TUS = { KeyW: 'w', ArrowUp: 'w', KeyS: 's', ArrowDown: 's', KeyA: 'a', ArrowLeft: 'a', KeyD: 'd', ArrowRight: 'd' };
const DON = { ArrowLeft: 'sol', ArrowRight: 'sag' }; TUS.KeyQ = 'q'; TUS.KeyE = 'e'; $('pusula').onclick = () => { $('pusula').blur(); if (!dur) donSifirla(); };
addEventListener('keydown', e => { if (e.code === 'KeyV' && !e.repeat && basladi && !dur && !R.gecis) { gozAc(!G.acik); return; } if (G.acik && DON[e.code]) { tus[DON[e.code]] = 1; if (!dur) e.preventDefault(); return; } if (TUS[e.code]) { tus[TUS[e.code]] = 1; if (!dur) e.preventDefault(); } if (e.code === 'Escape' && basladi) dur ? devam() : gelistir(); }); addEventListener('keyup', e => { if (DON[e.code]) tus[DON[e.code]] = 0; if (TUS[e.code]) tus[TUS[e.code]] = 0; });
function tuslariBirak() { for (const t in tus) tus[t] = 0; birakKol(); }
addEventListener('blur', tuslariBirak);
document.addEventListener('visibilitychange', () => { if (document.hidden) { tuslariBirak(); kaydet(); } muzikAyar(); });

/* ---------- KARTLAR ---------- */
function kart(html) { dur = true; if (document.pointerLockElement) document.exitPointerLock(); tuslariBirak(); $('kart').innerHTML = html; $('perde').hidden = false; muzikAyar(); }
function donHaber() {                              // Balık Ekmek'e ve Kahveci'ye sonradan geldi, oralarda bir kez daha söylenir
  const ad = { 1: 'donYeni', 2: 'donYeni2', 3: 'donYeni3', 4: 'donYeni4', 5: 'donYeni5' }[K.sube]; if (K.ders < 4 || !ad || K[ad]) return; K[ad] = 1;
  bildir((K.sube !== 1 ? 'Burada da ' : '') + (matchMedia('(pointer:coarse)').matches ? 'iki parmağınla ekranı döndürebilirsin' : 'Q ve E ile ekranı döndürebilirsin').replace(/^i/, K.sube !== 1 ? 'i' : 'İ'), 'ding');
}
function devam() { basladi = true; dur = false; donHaber(); $('perde').hidden = true; if (document.activeElement) document.activeElement.blur(); muzikAyar(); }
const yukKart = (l, o, kat) => l.map(u => { const s = o[u.id], f = yukFiyat(s, kat); return `<button class="al" data-u="${u.id}" ${!f || K.para < f ? 'disabled' : ''}>${u.ad} ${'●'.repeat(s)}${'○'.repeat(4 - s)}<span>${u.ac}</span><b>${f ? f + ' ₺' : 'Tamam'}</b></button>`; }).join('');
function yukBagla(o, kat, sonra) { $('kart').querySelectorAll('[data-u]').forEach(b => b.onclick = () => { const id = b.dataset.u, f = yukFiyat(o[id], kat); if (!f || K.para < f) return; K.para -= f; o[id]++; kaydet(); cal('kasa'); sonra(); }); }
function gelistir() {
  if (!basladi || R.gecis) return; const kat = YUK_KAT[K.sube];
  kart(`<h2>${T().ad}</h2><p>Bunlar sadece bu dükkânda geçer. Cebinde ${Math.floor(K.para)} ₺ var</p>${yukKart(DUKKAN_YUK[K.sube], S().yuk, kat)}<br><button id="git">Dükkâna dön</button>`);
  $('git').onclick = devam; yukBagla(S().yuk, kat, gelistir);
}

/* ---------- PROFİL VE KOMBİN ---------- */
const VITRIN = { sahne: new THREE.Scene(), kam: new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 20) }, P = { sek: 'nuri', giy: null };
{ VITRIN.sahne.background = new THREE.Color('#ffe2a0'); VITRIN.sahne.add(new THREE.HemisphereLight('#fff6e4', '#c9a070', 2.1)); const g = new THREE.DirectionalLight('#ffffff', 2); g.position.set(2, 4, 5); VITRIN.sahne.add(g); }
const nuriAt = m => m.traverse(o => { if (o.geometry && o.geometry !== paraGeo) o.geometry.dispose(); });
function resim(c, giysi, yuz) {                    // Nuri'yi oyunun kendi tuvalinde çizip küçük resme kopyalar
  const m = nuriYap(giysi), t = cizer.domElement, en = t.width, boy = t.height, a = c.width / c.height, ch = Math.min(boy, en / a), H = (yuz ? 1.3 : 2.75) / 2 * boy / ch, k = VITRIN.kam;
  m.rotation.y = yuz ? .15 : .38; VITRIN.sahne.add(m); k.top = H; k.bottom = -H; k.right = H * en / boy; k.left = -k.right; k.position.set(0, yuz ? 2 : 1.75, 6); k.lookAt(0, yuz ? 1.62 : 1.14, 0); k.updateProjectionMatrix();
  cizer.render(VITRIN.sahne, k); c.getContext('2d').drawImage(t, (en - ch * a) / 2, (boy - ch) / 2, ch * a, ch, 0, 0, c.width, c.height); VITRIN.sahne.remove(m); nuriAt(m);
}
const giysiSahip = (t, id) => { const x = GIYSI[t][id]; return x.sube ? subeAcik(x.sube) : !x.fiyat && !x.gorev && x.buyuk === undefined || K.giysi.al.includes(t + ':' + id); };
const kilitYaz = x => x.sube ? `${TEMALAR[x.sube].ad} açılınca` : x.gorev ? 'Günlük görevden' : x.buyuk !== undefined ? `${(x.buyuk + 1) * 30} gün ödülü` : '';
const eksikler = g => GIYSI_TUR.filter(t => !giysiSahip(t, g[t]));
const ayniGiysi = (a, b) => GIYSI_TUR.every(t => a[t] === b[t]);
function nuriGiydir() {                            // oyundaki Nuri'nin modelini yenisiyle değiştirir
  const e = N.m, m = nuriYap(K.giysi); m.position.copy(e.position); m.rotation.copy(e.rotation); m.add(N.elG); N.m = m; sahne.remove(e); nuriAt(e); sahne.add(m);
  for (const c of m.children) c.visible = !G.acik || c === N.elG; resim($('yuz'), K.giysi, true);
}
function profil() {
  if (!basladi || R.gecis) return; if (!P.giy) P.giy = { ...K.giysi }; const g = P.giy, sek = [['gorev', 'Görev'], ['nuri', 'Nuri'], ['takim', 'Takım'], ['sapka', 'Şapka'], ['onluk', 'Önlük'], ['ust', 'Kıyafet'], ['ayak', 'Ayakkabı']];
  const durum = (parca, giyili) => { const ek = eksikler(parca), kilit = ek.map(t => kilitYaz(GIYSI[t][parca[t]])).find(Boolean), f = ek.reduce((a, t) => a + (GIYSI[t][parca[t]].fiyat || 0), 0); return giyili ? '<b>Giyili</b>' : kilit ? `<i>${kilit}</i>` : f ? `<b>${f} ₺</b>` : '<i>Senin</i>'; };
  const dugme = (id, ad, parca) => `<button class="gi ${ayniGiysi(parca, g) ? 'secili' : ''}" data-g="${id}">${ad}${durum(parca, ayniGiysi(parca, K.giysi))}</button>`;
  const ic = P.sek === 'gorev' ? gorevSayfa() : P.sek === 'nuri' ? yukKart(NURI_YUK, K.yuk, 1) + `<p>Bunlar her dükkânda geçer. Cebinde ${Math.floor(K.para)} ₺ var</p>`
    : P.sek === 'takim' ? TAKIM.map((t, i) => dugme(i, t.ad, t)).join('') : Object.entries(GIYSI[P.sek]).map(([id, x]) => `<button class="gi ${g[P.sek] === id ? 'secili' : ''}" data-g="${id}">${x.ad}${K.giysi[P.sek] === id ? '<b>Giyili</b>' : giysiSahip(P.sek, id) ? '<i>Senin</i>' : kilitYaz(x) ? `<i>${kilitYaz(x)}</i>` : `<b>${x.fiyat} ₺</b>`}</button>`).join('');
  const ek = eksikler(g), kilit = ek.some(t => kilitYaz(GIYSI[t][g[t]])), f = ek.reduce((a, t) => a + (GIYSI[t][g[t]].fiyat || 0), 0), ayni = ayniGiysi(g, K.giysi);
  const eski = $('kart').querySelector('.liste'), kay = eski && eski.dataset.sek === P.sek ? eski.scrollTop : 0;
  kart(`<div class="profil"><div class="vit"><canvas id="vitrin" width="260" height="400"></canvas><strong>Seviye ${K.seviye}</strong></div><div class="sag"><div class="sekler">${sek.map(([id, ad]) => `<button class="sek ${P.sek === id ? 'secili' : ''}" data-s="${id}">${ad}</button>`).join('')}</div><div class="liste" data-sek="${P.sek}">${ic}</div><div class="alt">${ayni ? '' : `<button id="giy" ${kilit || K.para < f ? 'disabled' : ''}>${kilit ? 'Kilitli' : f ? (K.para < f ? `${f} ₺ lazım` : `Al ve giy, ${f} ₺`) : 'Giy'}</button>`}<button id="git">Dükkâna dön</button></div></div></div>`);
  resim($('vitrin'), g); $('kart').querySelector('.liste').scrollTop = kay; $('git').onclick = () => { P.giy = null; devam(); }; yukBagla(K.yuk, 1, profil); if (P.sek === 'gorev') gorevBagla();
  $('kart').querySelectorAll('[data-s]').forEach(b => b.onclick = () => { P.sek = b.dataset.s; profil(); });
  $('kart').querySelectorAll('[data-g]').forEach(b => b.onclick = () => { if (P.sek === 'takim') for (const t of GIYSI_TUR) g[t] = TAKIM[b.dataset.g][t]; else g[P.sek] = b.dataset.g; cal('pop'); profil(); });
  if ($('giy')) $('giy').onclick = () => { if (kilit || K.para < f) return; K.para -= f; K.giysi = { ...g, al: [...K.giysi.al, ...ek.map(t => t + ':' + g[t])] }; P.giy = null; nuriGiydir(); kaydet(); cal(f ? 'kasa' : 'ding'); profil(); };
}
$('profil').onclick = () => { $('profil').blur(); if (!dur) { P.giy = null; if (gorevHaber()) P.sek = 'gorev'; profil(); } };
$('gelistir').onclick = gelistir; $('goz').onclick = () => { $('goz').blur(); if (basladi && !dur && !R.gecis) { gozAc(!G.acik); kaydet(); if (G.acik) yaz(matchMedia('(pointer:coarse)').matches ? 'Solla yürü, sağla bak' : 'WASD yürü, fareyle bak, V çık', 0, 0, 0, true); } }; $('ses').hidden = !SES_VAR; $('ses').onclick = e => { sessiz = !sessiz; e.currentTarget.textContent = sessiz ? 'Ses kapalı' : 'Ses açık'; e.currentTarget.blur(); muzikAyar(); };
function acilis() {
  const var_ = K.servis > 0 || K.subeler[1].acik.length;
  kart(`<h1>Tostçu Nuri</h1><p>Tostu yap, müşteriye koştur, parayı topla. Dükkânı masa masa büyüt.</p><button id="git">${var_ ? 'Devam et' : 'Dükkânı aç'}</button>${var_ ? '<br><button class="sade" id="sil">Baştan başla</button>' : ''}`);
  $('git').onclick = () => { yatayKilit(); if (K.gun.olay && K.gun.saat < GUN.ac + 30) olayKarti(); else devam(); }; if (var_) $('sil').onclick = e => { if (e.target.dataset.emin) { K = BOS_KAYIT(); R.silindi = true; try { localStorage.nuriDukkan = JSON.stringify(K); } catch { } location.reload(); } else { e.target.dataset.emin = 1; e.target.textContent = 'Emin misin? Her şey silinir'; } };
}
if (K.iadeUsta) { bildir(`Ustanın tezgâhı yoktu, ${Math.round(K.iadeUsta)} ₺ iade`, 'coins'); delete K.iadeUsta; }
if (K.iade) { bildir(`Orta masa kalktı, ${Math.round(K.iade)} ₺ iade`, 'coins'); delete K.iade; }
for (const no of NOLAR) { K.para += K.subeler[no].masada || 0; K.subeler[no].masada = 0; }   // masada kalan para kaybolmaz
{ const burasi = K.sube; for (const no of digerleri()) if (no === 1 || K.subeler[no].gezildi) { K.sube = no; subeKur(); O.arka = true; sakla(); } K.sube = burasi; }
subeKur(); sahne.add(dunya); gokAyar(); if (G.acik) { N.don = Math.PI; gozAc(true); } resim($('yuz'), K.giysi, true); gunPlanla();
if (K.gorev) for (const g of K.gorev.l) if (g.id === 'paket') g.h = Math.min(g.h, PAKET.hak);   // günde 3 sipariş gelmeden önce verilmiş görev
if (K.paketGun && K.paketGun.borc) { K.para += K.paketGun.borc; bildir(`Kurye döndü, +${K.paketGun.borc} ₺`, 'kasa'); K.paketGun.borc = 0; }   // oyun kurye yoldayken kapanmış
gorevYenile(); if (K.profilYeni) { delete K.profilYeni; bildir('Sol üstte Nuri\'nin profili var', 'ding'); } acilis(); requestAnimationFrame(dongu);
