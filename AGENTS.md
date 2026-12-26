## TahaMCP v1.0 — ortak hafıza katmanı




## Başlangıç
1. Kullanıcının son talebini belirle; önce `README.md`, `STATUS.md` ve `INDEX.md` oku. Bu üç dosya giriş bağlamıdır; tüm depoyu okumak zorunda değilsin.
2. Mevcut dalı/HEAD'i, kaydedilmemiş değişiklikleri ve aktif işin durumunu kontrol et. Kullanıcının değişikliklerini koru. STATUS güncel değilse Git ve gerçek dosyalarla çapraz kontrol et.
3. INDEX'ten yalnız göreve gerekli kaynakları, ilgili yürürlükteki kararları (`DECISIONS.md`) ve gerekiyorsa `MEDIA.md` kayıtlarını aç. Belirsizlikte hedefli arama yap; toplu indeksleme ve bütün klasörü bağlama yükleme varsayılan değildir.
4. Görev açık değilse sor; tek seferde tek aktif iş üzerinde ilerle. Güvenli, geri alınabilir küçük adımlar kullan. Kullanıcı kapsamı ve proje kuralları çelişirse belirt; kritik kararları onaya sun.

## İş sırasında
- Çıktı ve durum iddialarını dosya/commit/test/inceleme kanıtına bağla; yapılmayanı yapılmış sayma. Gizli anahtarlar, erişim belirteçleri, kişisel veriler veya ham sohbet dökümleri hafızaya eklenmez.
- Kalıcı metin, yapılandırılmış veri ve küçük kod Git'te; hacimli dosya, ikili belge ve medya Drive'dadır. `MEDIA.md` konum ve sürüm kaydıdır; dosyanın yerelde veya Drive'da bulunduğunu erişerek doğrula.
- Yalnız görev için gerekli dosyaları değiştir. Yürürlükteki kuralları kaynağından oku. Yeni kalıcı kararları DECISIONS'a, tekrar kullanılabilir deneyimleri ilgili kural/rehbere, geçici bulguları STATUS'a yaz. Onaylanmamış öneriyi onaylanmış kural diye sunma.
- Bağlam dolmadan, oturum devrinden önce ve anlamlı çalışma adımı tamamlandığında STATUS'ı kısa ve doğru biçimde güncelle. Her araç çağrısını loglama.

## Kapanış / devir
- Sonuçları doğrula; test yapılamadıysa gerekçesini kaydet. Dosya linkleri ve Drive kayıtlarını güncelle. Çalışmanın kapsamı ile değişiklikleri karşılaştır.
- STATUS'ta tamamlanan, sıradaki tek eylem, engel/onay, kanıt/ilgili dal ve dosyalar açık olmalı; bitmemiş işi bitmiş olarak işaretleme.
- Kullanıcının çalışma şekline göre değişiklikleri tutarlı bir Git commitine bağla. Commit/push öncesi yalnız bu işin dosyalarını ve hassas bilgi/medya olmadığını kontrol et. Zorla push, silme veya çakışan içerik üzerine yazma yapma. Devirde doğrulanmış commit/dal referansı ver; kendi commit SHA'sını aynı dosyaya yazmak zorunda değilsin.
- Yeni oturumun ilk komutu: "AGENTS.md ve STATUS.md'yi oku; aktif işe devam et." Eski sohbeti varsayma.

