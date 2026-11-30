[Kullanım Kılavuzu](../README.md) › Ayarlar ve Başvuru

# Sorun Giderme ve Model Sorunları

Havada kalan parçaları, eksik LDraw şekillerini ve fiziksel baskı ölçeği uyarılarını teşhis edin—ve bu kılavuzun ekran görüntülerini nasıl yeniden oluşturacağınızı öğrenin.

---

## Model Sorunları Denetçisi

Brick Instruction Works bir tanılama uyarısı algıladığında—örneğin gerçekten havada kalan (bağlantısız) parçalar, eksik parça şekilleri, bağlantı toleransı uyarıları veya seçtiğiniz fiziksel kağıt boyutu için çok küçük kalan adımlar—sol Yan Menü'deki **Model Sorunları** düğmesinde (ve daraltılmış menü simgesinde) bir rozet görünür.

Şunlar için **Model Sorunları** penceresini açın:

- Algılanan her sorunun kategorize edilmiş listesini görüntüleyin.
- Doğrudan etkilenen adıma veya parçaya atlayın.
- Uyarıyı çözmek için [Parça Kütüphanesi](../library-and-export/bricks-library.md) veya [Sayfa Ayarları](../styling-and-layout/page-setup.md) ekranını açın.

---

## Yaygın Sorunlar ve Çözümler

### Parçalar Kutu Gibi Görünüyor veya Eksik

Bir model, tarayıcınızda henüz önbelleğe alınmamış nadir, resmi olmayan veya yeni çıkan parçalara başvuruyorsa:

![Adım oluşturmadan önce kullanılamayan parçaları listeleyen Eksik Parçalar iletişim kutusu](../../../../images/guide/desktop/missing-parts.png)

1. İçe aktarma sırasında sorulduğunda **Eksik Parçaları Çevrimiçi İndir** düğmesine tıklayın **veya**
2. Etkin model için eksik parçaları indirmek, başlangıç paketleri almak veya yerel bir LDraw `complete.zip` / `.dat` dosyasını içe aktarmak için **Parça Kütüphanesi → İndir ve İçe Aktar** sekmesini açın.

### Havada Kalan Parça Uyarıları

Brick Instruction Works hibrit bir fiziksel bağlantı grafiği (çiviler, anti-çiviler, SNOT yan çivileri, çubuklar/klipsler, Technic pimleri/aksları ve menteşeler) oluşturur. Bir parça havada kalıyor olarak işaretlenirse:

- BrickLink Studio veya LDraw düzenleyicinizde parçanın temiz biçimde oturduğunu (bir çivinin kesri kadar kayık olmadığını) kontrol edin ve [Akıllı Yeniden İçe Aktarma](../library-and-export/saving-and-reimporting.md) ile yeniden içe aktarın.
- Bilinçli olarak ayrı duran aksesuarlar veya figürler için Brick Instruction Works bunları otomatik olarak kendi sıralı yapım adımlarına ayırır.

### Baskı İçin Çok Küçük Adımlar

`Ekrana Sığdır` modundan fiziksel bir kağıt boyutuna (`Letter`, `A4` vb.) geçtiğinizde Sayfa Ayarları, her adımın rahat baskı çivi ölçeğini (`>= 0,5 cm` / çivi) karşılayıp karşılamadığını kontrol eder. Bir uyarı görünürse:

- [Sayfa Ayarları](../styling-and-layout/page-setup.md) içinde genel olarak veya bir **Adım Aralığı Grubu** ile yerel olarak ızgara yoğunluğunu azaltın (örneğin `1-up` veya `2-up`), **veya**
- Daha büyük bir kağıt biçimine geçin (`Tabloid` veya `A3` gibi).

---

## Kılavuz Ekran Görüntülerini Yeniden Oluşturma (Katkıda Bulunanlar)

`docs/images/manual/` içindeki her ekran görüntüsü Playwright kullanılarak canlı üretim derlemesinden deterministik olarak yakalanır. Derledikten (`npm run build`) sonra tüm 23 ekran görüntüsünü şu komutla yenileyin:

```bash
node scripts/capture-manual-screenshots.mjs
```

---

## İlgili Konular

- [Parça Kütüphanesi](../library-and-export/bricks-library.md)
- [Sayfa Ayarları ve Kitapçık Düzeni](../styling-and-layout/page-setup.md)
- [Projeleri Kaydetme ve Akıllı Yeniden İçe Aktarma](../library-and-export/saving-and-reimporting.md)

---

[← Önceki: Mobil ve Dokunmatik Ergonomi](./mobile-and-touch.md) · [Kullanım Kılavuzu](../README.md)
