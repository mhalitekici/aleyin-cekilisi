# Aleyin Çekilişi

[Çekiliş oluştur](https://aleyin-cekilisi.vercel.app/create) · [Canlı uygulama](https://aleyin-cekilisi.vercel.app) · [Gizlilik](https://aleyin-cekilisi.vercel.app/privacy)

Hediyeler sürpriz, mesafeler önemsiz. Aile ve arkadaş grupları için Türkçe hediye çekilişi. Üye olmak gerekmez.

![Ana sayfa](docs/screenshots/desktop.png)

## Ailede nasıl kullanılır?

1. Başlığı ve organizatör adını yaz. Hediye alacaksan kendini de katılımcılara ekle. İsimleri ayrı satırlara yapıştırabilirsin.
2. Temayı seç ve listeyi kontrol et. Oluşturduktan sonra değişiklik yapılamaz.
3. **Özel yönetim bağlantısını** bir parola yöneticisinde sakla. Bu bağlantı tüm kişisel kodları gösterir. Gruba gönderme.
4. Ortak çekiliş bağlantısını gruba, dört haneli kodları ayrı ayrı ilgili kişilere gönder. WhatsApp’ta alıcıyı sen seçersin.
5. Katılımcı kodla girip torbayı sallar ve onaylar. Sonuç bir kez gönderilir. Ekranı kapatmadan sonucunun görüntüsünü kaydet.

[Telefon görünümü](docs/screenshots/mobile.png) · [Tema seçimi](docs/screenshots/themes.png) · [Örnek sonuç](docs/screenshots/result.png)

## Teknik yapı

Next.js App Router ve React, TypeScript, CSS, Lucide, Zod, React Three Fiber ve Three.js. Sunucu katmanı Drizzle ve postgres.js ile PostgreSQL kullanır. GitHub main → Vercel Frankfurt → Neon Frankfurt. Harici analiz servisi yoktur. [Mimari ve veritabanı](docs/ARCHITECTURE.md) · [Mühendislik raporu](docs/FINAL_REPORT.md)

## Yerelde çalıştırma

Node.js 24, npm ve PostgreSQL 16 ile doğrulandı. Bu bilgisayarda yerel ayarlar hazırdır. Yeni kurulumda aşağıdaki hazırlığı yap.

1. İki boş yerel PostgreSQL veritabanı hazırla. Geliştirme için `ale_dev`, testler için yalnızca `127.0.0.1` veya `localhost` üzerindeki `ale_test` kullan.
2. `.env.example` dosyasını `.env.local` olarak kopyala. `DATABASE_URL` geliştirme, `TEST_DATABASE_URL` test bağlantısıdır. Üretim bağlantısını kullanma. İsteğe bağlı `DATABASE_URL_UNPOOLED` yalnızca şema geçişleri içindir. Yerel geliştirmede boş kalabilir.
3. `CODE_KEY` kod arama özeti, `BOX_KEY` kod şifreleme, `AUTH_KEY` oturum ve kurtarma, `CRON_SECRET` zamanlanmış temizlik içindir. Her biri için farklı 32 rastgele baytın 64 haneli küçük harfli hex karşılığını kullan. Yeni yerel kurulumda boş anahtar alanlarını aşağıdaki komutla doldurabilirsin. Mevcut anahtarları değiştirmek saklanan kodları erişilemez hale getirebilir.

```sh
node -e "const fs=require('node:fs'),p='.env.local';fs.writeFileSync(p,fs.readFileSync(p,'utf8').replace(/^(CODE_KEY|BOX_KEY|AUTH_KEY|CRON_SECRET)=(?=\r?$)/gm,m=>m+require('node:crypto').randomBytes(32).toString('hex')))"
npm ci --ignore-scripts
npm run migrate
npm run dev
```

[Yerel sunucu](http://localhost:3000). Bu Windows çalışma alanındaki bağımsız PostgreSQL örneği yeniden başlatma sonrasında kapalıysa proje kökünden PowerShell ile aç.

```powershell
& "C:\Program Files\PostgreSQL\16\bin\pg_ctl.exe" start -D .local/pg -l .local/pg.log -o "-h 127.0.0.1 -p 54571"
```

## Kontroller

```sh
npm run lint
npm run typecheck
npm test
npm run test:db
npm run build
npx playwright install chromium webkit
npm run e2e
npm audit
```

Tarayıcı testleri 3417 portunda yerel üretim derlemesini kullanır ve deneme verileriyle ekran görüntülerini yeniler. GitHub Actions aynı kontrolleri geçici PostgreSQL hizmetiyle çalıştırır. npm audit yerelde ayrıca çalıştırılır.

## Yayın ve bakım

Mevcut yayın için kurulum tamamlandı. Yeni bir ortam kurulacaksa Vercel’de GitHub deposunu Next.js projesi olarak içe aktar. [Neon Marketplace](https://vercel.com/marketplace/neon) üzerinden Free ve Frankfurt seç. Üretim veritabanını yalnızca Production hedefine, Sensitive açık biçimde bağla. Gelen `DATABASE_URL` ve `DATABASE_URL_UNPOOLED` değişkenlerini değerlerini yazdırmadan doğrula. Dört uygulama anahtarını Production ortamına gizli olarak ekle. Yerel anahtarları kullanma.

Vercel main dalını otomatik yayımlar. `npm run vercel-build` üretim ortamında önce şemayı uygular, hata durumunda yayını durdurur. Preview ve Development için gerçek verileri çoğaltma. Bu ortamlar bağımsız bir veritabanı ve ayrı anahtarlar olmadan gerçek çekiliş işlevlerini çalıştırmaz. Canlı doğrulama için `node scripts/smoke.mjs https://aleyin-cekilisi.vercel.app` geçici bir çekiliş açar ve test sonunda siler.

## Kullanım sınırları

Bu sistem aile içi güvene dayanır. Kodu bilen herkes, kodları dağıtan organizatör dahil, o katılımcı gibi davranabilir. Kodlar güçlü kimlik doğrulaması sağlamaz. Sonuç tüketildikten sonra ağ kesilirse geri getirilemeyebilir. Kopyalama ve ekran kaydı engellenmez. Katılım 90 gün sonra sona erer. Kalıcı uygulama kaydı 7 günlük ek süreden sonraki günlük temizlikte silinir. Organizatör dilerse daha önce silebilir.

Playfair Display ve Manrope yazı tipleri Fontsource paketlerinden yerel sunulur (SIL OFL). Lucide ikonları ISC, Three.js ve React Three Fiber MIT lisanslıdır. [Görsel kaynak notu](docs/ART.md).
