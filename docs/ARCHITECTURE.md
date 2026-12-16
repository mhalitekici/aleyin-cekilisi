# Mimari ve veri modeli

## İstek akışı

Tek Next.js uygulaması Vercel üzerinde çalışır. Ana sayfa ve oluşturma sihirbazı statik olarak sunulabilir. Özel ekranlar veriyi aynı kaynaktan JSON POST ile alır. Next.js sunucu bileşenlerinden eşleşme geçmez. Arayüzde hesap ve kullanıcı adı seçimi yoktur.

- `/create` dört giriş adımı ve oluşturma aşamasını içerir. Rastgele istek kimliği aynı işlemin ağ tekrarında ikinci etkinlik oluşturmasını önler.
- `/draw/[slug]` halka açık alanları, doğrulama sonrasında katılımcıyı gösterir. Katılımcı oturumu iki saattir. Ekrandaki ad ile sunucuda oturuma bağlı ad uyuşmazsa eski sekmedeki istek reddedilir.
- `/manage/[slug]` yönetici oturumunu ister. Kurtarma anahtarı özel bağlantının fragment bölümünde taşınır. Tarayıcı adresinden kaldırıldıktan sonra POST gövdesiyle doğrulanır. Yönetim oturumu 30 gündür.
- `/api/events/[...path]` sadece JSON POST kabul eder. Host ve Origin karşılaştırması, 16 KiB gövde sınırı, Zod, HttpOnly, SameSite=Lax, üretimde Secure, no-store ve rol denetimleri uygulanır.
- `/api/cleanup` günlük 03.00 UTC zamanlamasını ve CRON_SECRET denetimini kullanır. Süresi dolan oturumları, sınırlama kayıtlarını ve en az 7 gündür süresi dolmuş etkinlikleri siler.

## PostgreSQL

| Tablo | İşlev ve değişmezler |
| --- | --- |
| events | Rastgele 16 hex karakterli ortak adres, tekil oluşturma özeti, yönetici anahtarı özeti, açıklama, tarih, bütçe, tema ve süre |
| participants | Birleşik etkinlik ve kişi anahtarı, etkinlik içinde benzersiz normalleştirilmiş isim ve kod HMAC’i, şifreli kod, tüketim ve tamamlama zamanları |
| assignments | Her vericiye bir alıcı. Benzersiz alıcı, kendini çekme yasağı ve aynı etkinlikteki katılımcılara iki birleşik yabancı anahtar |
| sessions | Tek yönlü oturum özeti, etkinlik, kişi ve bitiş. Boş kişi alanı organizatör rolünü ifade eder |
| limits | Anahtarlı kapsam özeti, sayaç, pencere ve bekleme bitişi. Etkinlik adı, kod ya da açık IP saklamaz |
| ale_migrations | Uygulanmış dosyaların günlüğü |

Tam SQL şeması `drizzle/001.sql`. Şema geçişleri tek transaction, advisory lock ve dosya günlüğüyle çalışır. İleriye dönük yeni değişiklikler yeni numaralı SQL dosyası olmalıdır. Uygulama, Neon havuzlanmış bağlantısında hazırlanan sorgu önbelleğini kapatır. Şema geçişinde varsa doğrudan bağlantı kullanılır.

## Eşleştirme ve gizlilik

Sunucu Fisher–Yates karıştırmasında Node crypto.randomInt kullanır. Sabit noktası olan permütasyon reddedilir. Her karıştırma mevcut sıralamadan bağımsız eşit olasılıklı bir permütasyon verdiği için geçerli sonuçlar eşit olasılıklıdır. İki kişilik etkinlikte tek olası değiş tokuş çıkar. Etkinlik, tüm kişiler ve tüm eşleşmeler aynı işlemde yazılır.

Kodlar 0000–9999 aralığında rastgele üretilir, çakışmalar yeniden çekilir. Arama için etkinliğe bağlı HMAC-SHA256, yöneticiye geri gösterme için rastgele IV ve etkinlik/kişi ek verisiyle AES-256-GCM kullanılır. Çerezler rastgele 256 bit taşıyıcı kimliklerdir. Oturum özeti ve kapsamlar ayrı bir kimlik anahtarına bağlıdır. Yanlış girişlerde cihaz, IP, IP ve etkinlik çifti ile tüm etkinlik için PostgreSQL satır kilitleriyle artan bekleme uygulanır. Blok sırasındaki tekrarlar beklemeyi uzatmaz. Dört hane ve kodların organizatörde olması güven sınırıdır.

## Tek gösterim

Onay öncesi hiçbir ekran sonucu tüketmez. Etkinlik satırı paylaşımlı kilitlenir. Etkinliğin açık ve zamanının geçmemiş olması, katılımcı oturumu ve açık onay doğrulanır. Koşullu UPDATE, revealed_at boşsa yazar ve RETURNING ile yalnızca eşleşen adı döndürür. Eşzamanlı ikinci işlem artık boş olmayan satırı değiştiremez. Kapatma ve silme işlemleri özel satır kilidi kullanır. Yönetici ilerlemesi tüketim anında güncellenir. Kaydetme onayı ismi arayüzden temizler. Sonuç tarayıcı deposuna yazılmaz. Sayfa geçmişten yeniden açıldığında yeniden yüklenir.

## Görseller

Tema değerleri src/lib/model.ts içinde. SVG ve CSS alternatifi önce çalışır. Görünür olduğunda WebGL2 destekli ve azaltılmış hareket istemeyen istemciler React Three Fiber sahnesini yükler. Parametrik kumaş, kurdele şeritleri, işlemeler, aydınlatma ve kamera hareketi Three.js ile oluşturulur. Sonucu gösteren zamanlayıcı sahneden bağımsızdır. Ana sayfadaki deneme, sabit örnek isimle sunucuya istek göndermeden çalışır.
