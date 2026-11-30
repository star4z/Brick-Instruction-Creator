[Kullanım Kılavuzu](../README.md) › Kütüphane, Projeler ve Dışa Aktarma

# Projeleri Kaydetme ve Akıllı Yeniden İçe Aktarma

Çalışmanızı tarayıcınızda otomatik olarak güvende tutun, taşınabilir `.biw` proje dosyaları arşivleyin ve kılavuz düzeninizi kaybetmeden güncellenmiş modelleri yeniden içe aktarın.

---

## Otomatik Tarayıcı Kaydı

Siz çalışırken Brick Instruction Works, etkin kılavuzunuzu tarayıcınızın yerel **IndexedDB** depolamasına otomatik olarak kaydeder. Sayfayı yenilerseniz veya tarayıcı sekmenizi kapatıp yeniden açarsanız kılavuzunuz tam kaldığınız yerden açılır.

> **İpucu:** Tarayıcı otomatik kaydı etkin oturumlar için kullanışlıdır, ancak uzun vadeli yedeklemeler veya cihazlar arası paylaşım için her zaman bir `.biw` proje dosyası dışa aktarın.

---

## `.biw` Projelerini Dışa Aktarma ve Açma

1. Sol Yan Menü'de **Projeyi Dışa Aktar (.biw)** seçeneğine tıklayın (veya `Ctrl/⌘+S` tuşlarına basın).
2. Kayıtlı bir projeyi daha sonra yeniden açmak için Karşılama ekranında **Proje İçe Aktar** düğmesine tıklayın, Yan Menü'de **Model veya Proje İçe Aktar…** (`Ctrl/⌘+O`) seçeneğini kullanın veya `.biw` dosyasını pencereye sürükleyip bırakın.

### Bir `.biw` Dosyasının İçinde Neler Saklanır?

Bir `.biw` dosyası şunları içeren bağımsız, taşınabilir bir arşivdir:

- Kaynak tuğla modeliniz ve oluşturulan adım hiyerarşisi.
- Her anlamsal adım bazlı geçersiz kılma (özel kamera açıları, yakınlaştırma/kadrajlama, patlatılmış `X/Y/Z` parça kaydırmaları, zorlanmış/gizlenmiş yerleştirme okları, menteşe pozları, sabitlenmiş sayfa sonları ve adım notları).
- Sayfa Ayarları, Adım Aralığı Grupları, Ön/Arka Kapak üst verileri, tasarımcı logoları ve etkin özel tema (yüklenen özel yazı tipleri dahil).
- Projenin başka bir bilgisayarda çevrimdışı bile temiz biçimde açılması için model tarafından kullanılan gömülü `.dat` parça şekilleri ve baskılı çıkartmalar.

---

## Akıllı Yeniden İçe Aktarma Karşılaştırması

Kamera açılarını ve sayfa sonlarını parlatmak için bir saat harcadıktan sonra MOC'unuzda küçük bir yapısal düzeltme mi fark ettiniz? Baştan başlamanız gerekmez:

1. `.io`, `.ldr` veya `.mpd` dosyanızı BrickLink Studio veya LDraw düzenleyicinizde güncelleyip kaydedin.
2. Mevcut kılavuzunuz Brick Instruction Works içinde açıkken **Model veya Proje İçe Aktar…** (`Ctrl/⌘+O`) seçeneğine tıklayın ve güncellenmiş dosyayı seçin.
3. Brick Instruction Works, değişmeyen adımları parça bileşimlerine göre anlamsal olarak eşleştirir ve eşleşen her adımdaki kamera açılarını, sayfa sonlarını, sunum kaydırmalarını ve tema ayarlarını korur.

---

## İlgili Konular

- [Modelleri İçe Aktarma ve İçe Aktarma Sihirbazı](../getting-started/importing-models.md)
- [Dışa Aktarma ve Yazdırma](./exporting-and-printing.md)
- [Adım Kamerası ve Kadrajlama](../editing/camera-and-framing.md)

---

[← Önceki: Dışa Aktarma ve Yazdırma](./exporting-and-printing.md) · [Kullanım Kılavuzu](../README.md) · [Sonraki: Uygulama Ayarları →](../reference/app-settings.md)
