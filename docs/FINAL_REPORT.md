# Aleyin Çekilişi · Mühendislik raporu

**16 Aralık 2026** · [Uygulamayı aç](https://aleyin-cekilisi.vercel.app) · [GitHub](https://github.com/mhalitekici/aleyin-cekilisi)

## Yayın özeti

Türkçe aile çekilişi Vercel’de yayımlandı. Neon’da gerçek veri yazma, bağımsız tarayıcılarda okuma, sonuç tüketimi ve silme doğrulandı. Ücretsiz Neon kaynağı Frankfurt’ta. Üretim verisi yerel testlerden ayrı. Mevcut kurulum için kullanıcıdan ek anahtar veya ödeme gerekmiyor.

Canlı kontrolün yapıldığı sürüm **abe77c8f7a87f791d34fe39b4656c943b55bc3ea**. Özel yönetim bağlantısıyla ayrı oturumda kurtarma da doğrulandı. Son uygulama kodu **0b1141727161dbb3353aa26848841d04491487be**. [Dokümantasyon dahil güncel main kaydı](https://github.com/mhalitekici/aleyin-cekilisi/commits/main/). İnceleme arşivindeki YAYIN.txt dosyası paketleme anındaki tam Git kimliğini verir.

## Ürün

- Tek ortak bağlantı, 2–50 kişi, özel dört haneli kodlar, Türkçe ad doğrulaması ve çoklu satır girişi.
- Etkinlik başlığı, organizatör, açıklama, tarih, bütçe, para birimi ve tema önizlemesi. Oluşturma sonunda eşleşmeler sabitlenir.
- Ayrı kurtarma bağlantılı yönetim, kişisel kod kopyalama, WhatsApp mesajı hazırlama, durum takibi, onaylı kapatma ve silme.
- Yılbaşı, Bayram, Doğum Günü, Sevgililer Günü ve Klasik. Ortak tema değerleri arka plan, torba, parçacıklar, kart ve süslemeleri belirler.
- WebGL 3B torba, altın kurdele, ışık, katlanan kâğıt ve kutlama. Onaydan sonra yaklaşık 3,8 saniye süren animasyon. SVG alternatifi ve azaltılmış hareket desteği. Ana sayfada veritabanından bağımsız deneme.

![Ana sayfa](screenshots/desktop.png)

## Sistem

Next.js 16.5.2, React 19.3.1, TypeScript, özgün CSS, React Three Fiber, Three.js, Lucide, Zod, Drizzle ve postgres.js kullanıldı. Sunucu/istemci tek projede. Veriler events, participants, assignments, sessions ve limits tablolarındadır. Şema günlükle ve kilitle uygulanır. [Ayrıntılı mimari](ARCHITECTURE.md) ve [SQL şeması](../drizzle/001.sql).

Fisher–Yates ve sabit nokta reddiyle eşit olasılıklı geçerli permütasyon üretilir. Katılımcı, kod ve eşleşmeler tek işlemde kaydedilir. Birleşik yabancı anahtarlar farklı etkinlik üyelerinin eşleşmesini engeller. Kod HMAC ile aranır, yönetici erişimi için AES-256-GCM ile korunur. Yetki, sunucuda özetlenen rastgele oturum kimliğine dayanır. Kod denemelerinde geçici ve artan bekleme uygulanır.

Sonuç yalnızca katılımcı onayıyla koşullu SQL güncellemesinden döner. Aynı tarayıcıda oturum değişirse ekranda kalan farklı adın onayı reddedilir. İstemci sonucu yalnızca açık ekranın belleğinde tutar. Yönetici ekranı eşleşmeleri sorgulamaz. Gizli sayfalarda önbellekleme ve indeksleme sınırlandırıldı. İstek kaynağı ve gövde tipi denetlenir.

## Doğrulama

- [16 otomatik test](TESTS.md) geçti. 5.000 çekiliş senaryosu ve 12 eşzamanlı açma isteğinde tek başarılı sonuç doğrulandı. Üretim derlemesi, tür ve lint kontrolleri başarılı. npm audit bulgusu yok.
- [Lighthouse](PERFORMANCE.md) canlı ana sayfada performans 99, erişilebilirlik 100, iyi uygulamalar 96 ölçtü. Chrome denetleyicisindeki CSP bildirimi ve küçük JavaScript tasarruf fırsatları devam ediyor.
- [Vercel ve Neon işletim notları](DEPLOYMENT.md). Mevcut ücretsiz kotalarda aylık ek maliyet tahmini 0 ABD doları. Ücretli hizmet etkinleştirilmedi.

## Kullanım sınırları

Dört haneli kod, güçlü kimlik doğrulaması sağlamaz. Kodu bilen organizatör de bir katılımcı gibi davranabilir. Sonuç sunucuda tüketildikten sonra bağlantı koparsa geri getirilemeyebilir. Ekran kaydı ve yerel kopyalama engellenemez. Organizatör özel bağlantısını korumalıdır.

Katılım süresi 90 gündür. Kalıcı silme 7 gün sonra günlük bakım göreviyle yapılır. Temizlik işlevi yerel PostgreSQL’de doğrulandı. İlk zamanlanmış canlı çalışması henüz gözlenmedi. Fiziksel telefon ve gerçek WhatsApp gönderimi test edilmedi. Cihazı fiziksel olarak sallama ve ses isteğe bağlı özellikleri eklenmedi.

## Görsel kayıtlar

[Telefon](screenshots/mobile.png) · [Sihirbaz](screenshots/wizard.png) · [Temalar](screenshots/themes.png) · [Yönetim](screenshots/organizer.png) · [Kod girişi](screenshots/otp.png) · [Torba](screenshots/bag.png) · [Animasyon](screenshots/animation.png) · [Sonuç](screenshots/result.png) · [Tamamlandı](screenshots/completed.png) · [Görsel üretimi](ART.md)
