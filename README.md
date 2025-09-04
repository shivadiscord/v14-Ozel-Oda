# Discord Özel Oda Bot

Discord v14 için geliştirilmiş özel oda oluşturma ve yönetme botu.

## Özellikler

- 🎙️ Otomatik özel ses kanalı oluşturma
- 🔧 Kapsamlı oda yönetim sistemi
- 🎯 Modern buton etkileşimleri
- 🛡️ Gelişmiş izin yönetimi
- 📱 Kullanıcı dostu arayüz

## Kurulum

1. **Gereksinimler:**
   - Node.js v16.9.0 veya üstü
   - Discord Bot Token

2. **Kurulum adımları:**
   ```bash
   npm install
   ```

3. **Konfigürasyon:**
   - `config.js` dosyasını açın
   - Bot tokeninizi `token` alanına yerleştirin
   - Client ID'nizi `clientId` alanına yerleştirin
   - Emoji isimlerini sunucunuzdaki emoji isimleriyle değiştirin

4. **Botu başlatın:**
   ```bash
   npm start
   ```

## Komutlar

- `.yardım` - Bot komutlarını ve özelliklerini gösterir
- `.ozeloda` - Özel oda sistemini aktive eder

## Bot İzinleri

Bot için gerekli izinler:
- Kanalları Yönet
- Rolleri Yönet  
- Üyeleri Taşı
- Mesaj Gönder
- Embed Bağlantıları
- Slash Komutları Kullan
- Ses Kanallarına Bağlan

## Kullanım

1. `.ozeloda` komutunu çalıştırarak sistemi aktive edin
2. "Oda Oluştur" ses kanalına girerek özel odanızı oluşturun
3. "Yönetim" kanalındaki butonları kullanarak odanızı yönetin

## Özel Oda Yönetimi

- 🔒 **Gizle/Kilitle:** Odayı gizler ve girişleri engeller
- ✏️ **İsim Değiştir:** Oda ismini özelleştir
- 👥 **Limit Ayarla:** Maksimum kullanıcı sayısını belirle
- ❌ **Dışarıya Kapat:** Yalnızca izin verilenler girebilir
- ✅ **Erişim Ver:** Belirli kullanıcılara erişim izni ver
- 👢 **Erişim Yasakla:** Belirli kullanıcıları yasakla
- 👻 **Görünmez Yap:** Odayı listeden gizle
- 🔄 **Sahiplik Devret:** Oda sahipliğini başkasına devret
- 🗑️ **Sil:** Odayı kalıcı olarak sil

## Destek

Herhangi bir sorun yaşarsanız, botun log çıktılarını kontrol edin ve gerekli izinlerin verildiğinden emin olun.