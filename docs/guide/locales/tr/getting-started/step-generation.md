[Kullanım Kılavuzu](../README.md) › Başlarken

# Adım Oluşturma ve Dilimleme

**Brick Instruction Works**'ün tuğla modelinizi yapılabilir bölümlere, alt montajlara ve minifigür talimatlarına nasıl böleceğini kontrol edin.

---

## Adım Oluşturmayı Açma

- **İçe aktarma sırasında:** [İçe Aktarma Sihirbazı](./importing-models.md) içinde **Dilimleme** satırına tıklayın.
- **İçe aktarma sonrasında:** Adımları istediğiniz zaman yeniden düzenlemek ve yeniden oluşturmak için sol Yan Menü'de **Adım Oluşturma** seçeneğine tıklayın.

![3D model önizlemesi, Yapım Düzeni seçenekleri ve Minifigür kontrolleriyle Adım Oluşturma penceresi](../../../../images/guide/desktop/step-generation.png)

---

## Etkileşimli 3D Dilimleme Önizlemesi

İletişim kutusunun sol yarısı modelinizin canlı 3D önizlemesini çizer:

- Her yönü incelemek için döndürmek üzere **sürükleyin**, yakınlaştırmak için **kaydırın / kıstırın** ve **kaydırın**.
- Çok bölümlü bir öneri seçtiğinizde (büyük veya uzun modeller için), bölüm sınırlarının tam olarak nereye düştüğünü görebilmeniz için bölümler hafifçe birbirinden ayrılır.
- **Bölüm renkleri** (her bölümü vurgulayan) ile **parça renkleri** arasında geçiş yapmak için 3D görünümün sağ üst köşesindeki **palet düğmesine** tıklayın.

---

## Yapım Düzeni Seçenekleri

Brick Instruction Works, modelinizin fiziksel bağlantı grafiğini (çiviler, anti-çiviler, SNOT yan çivileri, çubuklar, klipsler, Technic pimleri/aksları ve menteşeler) analiz eder ve en uygun düzenleme modlarını sunar:

- **Tek Sürekli Yapım** — Tekrarlanan alt montajları (`2×`, `4×`) ve SNOT modüllerini otomatik olarak açıklama kutularına çıkararak tek bir sürekli yapım dizisinde temiz, havada parça bırakmayan adımlar oluşturur.
- **Mevcut Dosya Adımlarını Koru** *(yalnızca `.io`/`.ldr`/`.mpd` dosyanız `STEP` işaretleri içerdiğinde gösterilir)* — Kaynak dosyanızda kayıtlı tam adım sınırlarını yeniden dilimlemeden korur.
- **Otomatik Bölümleme Önerileri** *(büyük, uzun veya çok katlı modeller için gösterilir)* — Geometriye bağlı olarak şunları da görebilirsiniz:
  - **Ayrılabilir Alt Montajlar** — En az bağlantı noktasıyla birleşen doğal modüler bölümleri ayırır.
  - **Modüler Katlar** — Çok katlı binaları kat düzeyine göre temiz biçimde böler.
  - **Ön ve Arka Yarılar** veya **Taban Çeyrekleri** — Uzun araçları veya geniş düzenleri yönetilebilir yapım bölümlerine ayırır.
  - **Taban Plakasına Göre Böl** — Çoklu taban plakalı yapımları tek seferde bir taban plakası olacak şekilde düzenler.

---

## Minifigür Adımları ve Yerleşimi

Modeliniz minifigürler içerdiğinde, Yapım Düzeni'nin altında iki özel kontrol görünür:

### Minifigür Adımları

- **Patlatılmış** *(varsayılan)* — Boyun çivisi merkezli hizalama oklarıyla resmi yığılmış minifigür açıklaması.
- **Adım Adım** — Her minifigürü ardışık adımlar halinde inşa eder.
- **Klasik** — Kompakt tek adımlı minifigür montajı.

### Minifigür Yerleşimi

- **Başlangıçta** — Modern resmi kitapçıklara uygun olarak minifigür yapımlarını kılavuzun başına yerleştirir.
- **Poşet / Bölüm** *(varsayılan)* — Her minifigürü ilgili yapım bölümü veya taban plakasıyla gruplar.
- **Yerleştirmeden Önce** — Her minifigür yapımını sahneye yerleştirildiği adımdan hemen önce ekler.

---

## İlgili Konular

- [Modelleri İçe Aktarma ve İçe Aktarma Sihirbazı](./importing-models.md)
- [Sayfa Sonları, Birleştirme ve Adım Notları](../editing/page-breaks-and-layout.md)
- [Sorun Giderme ve Model Sorunları](../reference/troubleshooting.md)

---

[← Önceki: Modelleri İçe Aktarma ve İçe Aktarma Sihirbazı](./importing-models.md) · [Kullanım Kılavuzu](../README.md) · [Sonraki: Sayfalar ve Adımlar Arasında Gezinme →](./navigating-pages.md)
