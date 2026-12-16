# Performans

16 Aralık 2026 tarihinde Lighthouse 13.8.0 ile Chromium headless, standart mobil benzetiminde tekil laboratuvar ölçümleri alındı. Bunlar gerçek kullanıcı yüzdelikleri veya hız garantisi değildir.

| Ölçüm | İlk yerel derleme | Üretim ana sayfası |
| --- | ---: | ---: |
| Performans | 90 | 99 |
| Erişilebilirlik | 100 | 100 |
| İyi uygulamalar | 96 | 96 |
| En büyük içeriğin görünmesi (LCP) | 3,3 sn | 2,2 sn |

Canlı adreste ilk içerik 1,0 sn, toplam engelleme 10 ms, görsel yerleşim kayması 0 ve Speed Index 1,9 sn ölçüldü. Kaynak sürümü accf880. İki ölçümde ağ ve sunucu farklı olduğu için puan farkının tamamı tek değişikliğe bağlanamaz.

Ana görsel Next Image ile ekran genişliğine göre sunulur. Yazı tipleri yereldir. WebGL bileşeni görünene kadar yüklenmez. Sahne piksel oranı 1,65 ile sınırlıdır. Lighthouse kullanılmayan JavaScript için yaklaşık 50 KiB fırsat ve Chrome denetleyicisinde CSP bildirimi raporladı. Konsol hatası denetimi geçti. Güvenlik politikası bu puan için gevşetilmedi. 3B akıcılık fiziksel telefonda ölçülmedi.
