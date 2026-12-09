# Anka Derslik

Bolu Anka Derslik 2027 bursluluk sınavının öğrenci ön başvuru sitesi. 9, 10 ve 11. sınıflar için 9–10 Ocak 2027 tarihlerinde yapılacak üç oturuma başvuru alır.

## Kullanım

- Öğrenciler ana sayfadan başvurur. Ad, soyad, T.C. kimlik numarası, sınıf, öğrenci telefonu ve veli telefonu zorunludur.
- Yönetici, **Yönetim Girişi** bağlantısından kurumsal kullanıcı adı ve şifresiyle oturum açar. Liste tüm başvuruları sayfalı gösterir. **Excel olarak indir** tüm kayıtları gerçek bir XLSX dosyasında verir. T.C. kimlik numarası tabloda maskelenir, yetkili Excel çıktısında tam yazılır.
- Eski formdan gelen kayıtların ortak iletişim telefonu korunur. Bu kayıtlarda toplanmamış alanlar Excel'de boş görünür.
- Site; derece burslarını, tüm katılımcılara sağlanan %10 eğitim bursunu, oturum saatlerini, son başvuru tarihini, sonuç tarihini ve kurum iletişim bilgilerini gösterir.

## Vercel yayını

Vercel projesini bu deponun kök dizinine ve `main` dalına bağlayın. Depodaki `vercel.json` Vite derlemesini ve `dist/vercel` çıktı dizinini seçer. Bu yayına özel ortam değişkeni gerekmez.

Vercel öğrenci formunu kendi alan adında sunar. Formun `POST /api/basvuru` isteği mevcut Sites kayıt servisine iletilir. Böylece her iki adresten gelen başvurular aynı D1 veritabanına yazılır. `/yonetim` aynı alan adındaki kurumsal yönetim panelini açar. Yönetici oturumu ve Excel indirme bu panelde çalışır. Bu kurulum için Sites yayını etkin kalmalıdır.

Vercel çıktısını yerelde üretmek için:

```sh
npm ci --include=dev
npm run build:vercel
```

## Sites ve yerel sunucu

Node.js 22.13 veya üstüyle `npm ci` ve `npm run build` çalıştırın. Uygulama Vinext ve Cloudflare Workers kullanır. Kayıtlar `DB` adlı D1 bağlamında tutulur. Şema ve sıralı SQL geçişleri `db/` ve `drizzle/` dizinlerindedir.

Yerel geliştirmede derlemeden sonra her SQL geçişini sırayla, bir kez uygulayın:

```sh
for migration in drizzle/*.sql; do
  node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB \
    --local --config dist/server/wrangler.json --persist-to .wrangler/state --file "$migration"
done
npm run dev
```

Yönetici parolasının tuzlanmış PBKDF2-SHA256 özeti, sunucuda gizli çalışma zamanı değişkeni olarak `ANKA_ADMIN_CREDENTIAL` içinde tutulur (16 bayt tuz ve 32 bayt özet, hex, nokta ile ayrılmış, 100.000 yineleme). Oturum sekiz saat sürer. Çıkışta oturum sunucuda iptal edilir. Liste ve Excel uç noktaları her istekte oturumu denetler.

Depo uygulama kaynaklarını ve şema geçişlerini içerir. Öğrenci kayıtları D1'de, yönetici ayarı barındırma ortamındadır.
