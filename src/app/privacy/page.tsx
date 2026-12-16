import { Frame } from "@/components/shared";
export default function Privacy() {
  return (
    <Frame>
      <article className="sheet prose">
        <h1>Gizlilik</h1>
        <h2>Kim neyi görebilir?</h2>
        <p>
          Ortak bağlantıyı bilenler çekiliş bilgilerini ve organizatörün adını
          görebilir. Açıklamaya özel bilgi yazma. Katılımcıların isimleri,
          eşleşmeler ve şifrelenmiş kodlar Neon PostgreSQL’de saklanır. Uygulama
          Vercel’de çalışır.
        </p>
        <p>
          Organizatör kodları ve kimlerin çektiğini görür. Yönetim ekranında
          eşleşmeler gösterilmez. Kodu bilen biri, organizatör dahil, o kişi
          adına çekiliş yapabilir. Dört haneli kodlar aile içi kullanım içindir.
          Güçlü kimlik doğrulaması sağlamaz. Kodunu ve özel yönetim bağlantını
          gizli tut.
        </p>
        <h2>Sonucun yalnızca bir kez açılır</h2>
        <p>
          Onay verdiğinde sunucu sonucu tek seferde gönderir. O sırada bağlantı
          koparsa sonuç kaybolabilir. Ekranı kapatmadan önce görüntüsünü kaydet.
          Ekran kaydı ve cihazdaki kopyalar senin sorumluluğunda.
        </p>
        <h2>Verilerin ne zaman silinir?</h2>
        <p>
          Katılım 90 gün sonra sona erer. Süresi dolan kayıtlar 7 gün daha
          saklanır ve sonraki günlük temizlikte silinir. Organizatör daha önce
          de çekilişi ve ilişkili kayıtları silebilir. Sağlayıcıların
          yedeklerinde bir süre kopyalar kalabilir.
        </p>
        <h2>Çerezler</h2>
        <p>
          Oturum için katılımcıda 2 saat, organizatörde 30 gün süreli çerezler
          kullanırız. Kötüye kullanımı sınırlamak için bir günlük cihaz çerezi
          ve IP adresinden türetilmiş kısa süreli özetler kullanırız. Reklam ve
          takip çerezi yoktur. WhatsApp ile paylaşımı sen başlatırsın.
        </p>
      </article>
    </Frame>
  );
}
