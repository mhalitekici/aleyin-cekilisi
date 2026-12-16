# Test özeti

16 Aralık 2026 · Node.js 24 · PostgreSQL 16 · üretim derlemesi

| Kontrol | Sonuç | Kapsam |
| --- | --- | --- |
| TypeScript ve ESLint | Geçti | Rota türleri ve uygulama |
| Vitest birim | 6/6 | 5.000 rastgele permütasyon, 2–50 kişi, sıfırla başlayan kodlar, şifreleme, Türkçe adlar ve süre |
| Vitest PostgreSQL | 6/6 | Tekrarlanan oluşturma, kurtarma, oturumlar, rol ve etkinlik ayrımı, eski sekme, kapatma, silme, süre, temizlik, hatalı kod ve yavaşlatma |
| Playwright | 4/4 | Chromium ve WebKit üzerinde örnek çekiliş ve beş katılımcılı tam aile senaryosu |
| Next.js build | Geçti | Üretim derlemesi |
| npm audit | 0 | Kontrol sırasında kayıtlı güvenlik açığı saptanmadı |

Aynı katılımcının iki farklı oturumundan 12 eşzamanlı istek yapıldı. Tam bir istek alıcı adı aldı. Kalan 11 istek HTTP 409 ile eşleşen uygulama hatasını aldı. Gerçek tarayıcı testlerinde yenileme sonrası tekrar erişim HTTP 409 döndürdü.

Ana sayfa genişlik kontrolleri 360×800, 390×844, 430×932, 768×1024 ve 1440×900 üzerinde yapıldı. Ana akış masaüstü Chromium ve 390×844 mobil WebKit ile denendi. İlk kullanıcı için WebGL canvas, diğer oturumlarda azaltılmış hareket davranışı sınandı. Onaydan vazgeçme, katılımcı kodları, ismin kişinin kendisi olmaması, tüm alıcıların benzersizliği, yönetici ilerlemesi ve silme kontrol edildi. Ekran görüntüleri yerel, geçici verilere aittir. Yönetim ekranında kodlar ve bağlantı maskelidir.

Canlı sürümde üç farklı oturumda test verisi oluşturma, görsel yükleme, mobil genişlik, yetkisiz yönetim reddi, kodla giriş, 3B sahne, tek gösterim, tekrar reddi, ilerleme ve silme sonrası HTTP 404 doğrulandı. İkinci yayında özel yönetim bağlantısı ayrı bir tarayıcı oturumunda açıldı ve anahtarın adres çubuğundan temizlendiği doğrulandı. Geçici etkinlik tekrar silindi. GitHub Actions [ilk doğrulama çalışması](https://github.com/mhalitekici/aleyin-cekilisi/actions/runs/49814439412) başarılıdır. Güncel sürümün kayıtları [Actions](https://github.com/mhalitekici/aleyin-cekilisi/actions) bölümündedir.

Fiziksel cihazlar, gerçek aile verileri, gerçek WhatsApp mesajları, sağlayıcı kesintisi ve zamanlanmış görevin ertesi günkü tetiklenmesi kapsam dışıdır. Testler bağımsız güvenlik denetimi yerine geçmez.
