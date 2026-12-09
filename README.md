# Anka Derslik

Bolu Anka Derslik bursluluk deneme sınavının öğrenci kayıt sitesi. 9, 10 ve 11. sınıflar için başvuru alır.

## Kullanım

- Öğrenciler ana sayfadan başvurur. Ad, soyad, T.C. kimlik numarası, sınıf, öğrenci telefonu ve veli telefonu zorunludur.
- Yönetici, **Yönetim Girişi** bağlantısından ChatGPT hesabıyla oturum açar. Liste tüm başvuruları sayfalı gösterir. **Excel olarak indir** tüm kayıtları gerçek bir XLSX dosyasında verir. T.C. kimlik numarası tabloda maskelenir, yetkili Excel çıktısında tam yazılır.
- Eski formdan gelen kayıtların ortak iletişim telefonu korunur. Bu kayıtlarda toplanmamış alanlar Excel'de boş görünür.

## Çalıştırma

Node.js 22.13 veya üstüyle `npm ci` ve `npm run build` çalıştırın. Uygulama Vinext ve Cloudflare Workers kullanır. Kayıtlar `DB` adlı D1 bağlamında tutulur. Şema ve sıralı SQL geçişleri `db/` ve `drizzle/` dizinlerindedir.

Yerel geliştirmede derlemeden sonra her SQL geçişini sırayla, bir kez uygulayın:

```sh
for migration in drizzle/*.sql; do
  node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB \
    --local --config dist/server/wrangler.json --persist-to .wrangler/state --file "$migration"
done
npm run dev
```

Üretimde Sites kimlik katmanı oturumu doğrular. `ANKA_ADMIN_EMAIL` çalışma zamanı ayarı yetkili yönetici hesabını belirler. Yönetim sayfası, liste ve Excel uç noktaları yetkiyi sunucuda denetler. Başka bir barındırma ortamına taşırken yalnızca güvenilen kimlik ağ geçidinden gelen kullanıcı başlıklarını kabul edecek şekilde yapılandırın.

Depo uygulama kaynaklarını ve şema geçişlerini içerir. Öğrenci kayıtları D1'de, yönetici ayarı barındırma ortamındadır.
