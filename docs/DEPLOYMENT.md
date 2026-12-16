# Yayın ve bakım

- [Canlı adres](https://aleyin-cekilisi.vercel.app)
- [Kaynak kod](https://github.com/mhalitekici/aleyin-cekilisi)
- [GitHub Actions](https://github.com/mhalitekici/aleyin-cekilisi/actions)
- [Vercel projesi](https://vercel.com/mhalitekicis-projects/aleyin-cekilisi)

16 Aralık 2026’da Vercel Marketplace üzerinden aleyin-cekilisi-db Frankfurt Free oluşturuldu. Managed Better Auth ve Realtime kapalı. Neon yalnızca Production ortamına Sensitive seçeneği açık olarak bağlandı. DATABASE_URL havuzlanmış uygulama bağlantısı ve DATABASE_URL_UNPOOLED şema bağlantısıdır. CODE_KEY, BOX_KEY, AUTH_KEY ve CRON_SECRET ayrı gizli değerlerdir. Hiçbiri NEXT_PUBLIC öneki taşımaz.

## Güncellemeyi doğrulama

1. Yerel testler sonrasında main dalına gönder. Vercel yeni üretim derlemesini başlatır.
2. Deployments bölümünde ilgili Git kimliğini ve “PostgreSQL şeması hazır.” satırını doğrula. Bağlantı kopuksa projenin Environment Variables ekranında iki Neon değişkeninin Production kapsamında bulunduğunu kontrol et. Değerleri kopyalama veya ekrana bastırma.
3. Yeni bir veritabanı açmadan önce mevcut aleyin-cekilisi-db kaynağındaki Connected Projects bölümünü kontrol et. Bağlantıyı geri kurduysan yeniden dağıt.
4. Yayın sonrası proje kökünde `node scripts/smoke.mjs https://aleyin-cekilisi.vercel.app` çalıştır. Betik geçici veriyi siler ve artık bulunamadığını doğrular.
5. Arızada Vercel’de önceki çalışan dağıtıma dön. Veritabanı şeması otomatik geriye alınmaz. Mevcut veriyi koruyan ileri yönlü geçiş hazırla.

## Maliyet

Hedef aylık ek maliyet ücretsiz kotalar içinde 0 ABD dolarıdır. Neon kurulum ekranı proje başına 1 GB depolama ve 100 CU-saat gösterdi. Ücretli plan veya özel alan adı satın alınmadı. Kotalar için sağlayıcı panelleri esas alınmalıdır. Proje Vercel’de günde tek temizlik görevi tanımlar. İlk zamanlanmış çalışmanın gerçekleştiği henüz gözlenmedi.
