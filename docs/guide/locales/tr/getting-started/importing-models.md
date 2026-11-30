[Kullanım Kılavuzu](../README.md) › Başlarken

# Modelleri İçe Aktarma ve İçe Aktarma Sihirbazı

BrickLink Studio (`.io`), LDraw (`.ldr` / `.mpd`) veya kayıtlı `.biw` proje dosyalarını **Brick Instruction Works**'e aktarın ve adımları oluşturmadan önce proje varsayılanlarınızı gözden geçirin.

---

## Desteklenen Dosya Biçimleri

| Biçim | Açıklama |
| :--- | :--- |
| **BrickLink Studio (`.io`)** | Studio modelleri, alt modeller, gömülü özel parçalar ve baskılı çıkartmalar (`PE_TEX_PATH` / `PE_TEX_INFO`) için tam destek. |
| **LDraw (`.ldr`, `.mpd`)** | `!TEXMAP` / `!DATA` çıkartmaları ve mevcut `0 STEP` işaretleri dahil tek parçalı ve çok parçalı LDraw dosyaları. |
| **Brick Instruction Works Projesi (`.biw`)** | Modelinizi, adım geçersiz kılmalarını, kamera açılarını, özel temaları, yazı tiplerini ve önbelleğe alınmış parça geometrisini içeren taşınabilir proje arşivi. |

### Bir Dosya Nasıl İçe Aktarılır

1. Karşılama ekranında **Model Dosyası İçe Aktar** düğmesine tıklayın veya bir dosyayı sayfanın üzerine sürükleyip bırakın.
2. Zaten bir model açıksa Yan Menü'de **Model veya Proje İçe Aktar…** seçeneğine tıklayın (veya `Ctrl/⌘+O` tuşlarına basın).

> **İpucu:** Açık bir projenin üzerine güncellenmiş bir `.io`/`.ldr`/`.mpd` dosyası içe aktarmak [Akıllı Yeniden İçe Aktarma Karşılaştırmasını](../library-and-export/saving-and-reimporting.md) tetikler; böylece değişmeyen adımlardaki kamera açıları, sayfa sonları ve geçersiz kılmalar korunur.

---

## Eksik Parça Kontrolü

Adımları analiz etmeden önce Brick Instruction Works, başvurulan her parça şeklinin ve baskılı çıkartmanın tarayıcınızın yerel Parça Kütüphanesinde bulunup bulunmadığını kontrol eder. Eksik bir şey varsa **Eksik Parçalar** iletişim kutusu açılır:

![Adım oluşturmadan önce kullanılamayan parçaları listeleyen Eksik Parçalar iletişim kutusu](../../../../images/guide/desktop/missing-parts.png)

Bu iletişim kutusundan şunları yapabilirsiniz:

- **Eksik Parçaları İndir** — Resmi ve resmi olmayan LDraw şekillerini çevrimiçi yansılardan otomatik olarak indirin (gelecek içe aktarmalar için tarayıcınızda yerel olarak önbelleğe alınır).
- **Atla ve Devam Et** — Eksik parçalar için temiz yer tutucu geometri kullanarak hemen devam edin (`.dat` dosyalarını daha sonra [Parça Kütüphanesi](../library-and-export/bricks-library.md) içinden her zaman indirebilir veya içe aktarabilirsiniz).
- **İptal** — Açık bir projeyi değiştirmeden içe aktarmayı iptal edin.

> **Not:** Bu istemi [Uygulama Ayarları](../reference/app-settings.md) içinden **Otomatik İndir** veya **Asla İndirme** olarak değiştirebilirsiniz.

---

## İçe Aktarma Sihirbazı

Yeni model içe aktarmalarında **İçe Aktarma Sihirbazı**, yeni kılavuzunuza uygulanacak proje düzeyindeki varsayılanların salt okunur bir özetini gösterir:

![Dilimleme, Tema, Metin ve Etiketler, Çizim Stili ve Sayfa Biçimi varsayılanlarını gösteren İçe Aktarma Sihirbazı](../../../../images/guide/desktop/import-wizard.png)

Adımlar oluşturulmadan önce özelleştirmek için herhangi bir satıra tıklayın (her ayar sayfası sihirbaza dönmek için sol üstte bir `←` geri oku içerir):

1. **Dilimleme** — Yapım Düzeni ve Minifigür seçeneklerini belirlemek için [Adım Oluşturma](./step-generation.md) ekranını açar.
2. **Tema** — Görsel bir hazır ayar veya özel tema seçmek için [Tema Seçici ve Düzenleyici](../styling-and-layout/themes-and-styles.md) ekranını açar.
3. **Metin ve Etiketler** — **Sözsüz** (varsayılan resmi yalnızca simge modu) ile **Metin Etiketli** arasında geçiş yapmak için [Sayfa Ayarları](../styling-and-layout/page-setup.md) ekranını açar.
4. **Çizim Stili** — Aydınlatmayı (`Düz`, `Standart`, `Stüdyo`), parça dış çizgilerini, önceki parçaları soldurmayı ve yerleştirme oklarını yapılandırmak için [Stil ve Temalar](../styling-and-layout/themes-and-styles.md) ekranını açar.
5. **Sayfa Biçimi** — `Ekrana Sığdır` veya fiziksel bir baskı boyutu (`Letter`, `A4`, özel) ve yönelim seçmek için [Sayfa Ayarları](../styling-and-layout/page-setup.md) ekranını açar.

Her şey hazır göründüğünde **Kılavuz Oluştur** düğmesine tıklayın.

> **İpucu:** Basit modellerde sihirbazı atlamak veya her zaman doğrudan çalışma alanına geçmek mi istiyorsunuz? [Uygulama Ayarları](../reference/app-settings.md) içinden **İçe Aktarmada Sihirbazı Göster** (`Her Zaman`, `Gerektiğinde` veya `Asla`) ayarını yapılandırın.

---

## İlgili Konular

- [Adım Oluşturma ve Dilimleme](./step-generation.md)
- [Parça Kütüphanesi](../library-and-export/bricks-library.md)
- [Projeleri Kaydetme ve Akıllı Yeniden İçe Aktarma](../library-and-export/saving-and-reimporting.md)

---

[← Önceki: Karşılama ve Çalışma Alanı Turu](./welcome-and-workspace.md) · [Kullanım Kılavuzu](../README.md) · [Sonraki: Adım Oluşturma ve Dilimleme →](./step-generation.md)
