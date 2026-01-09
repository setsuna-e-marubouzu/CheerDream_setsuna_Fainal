# Airtableテーブル構造設定ガイド

このドキュメントは、Airtableで作成すべきテーブル構造を詳細に説明しています。

## 前提条件

1. [Airtable](https://airtable.com)にサインアップ
2. 新しいベースを作成
3. ベース ID を確認（URL: `https://airtable.com/appXXXXXXXXXXXXXX/...`）

## テーブル1: Products（商品テーブル）

### 概要
デジタルコンテンツの商品情報を管理するテーブルです。

### テーブル名
```
Products
```

### カラム構成

| フィールド名 | 型 | 説明 | 必須 | 例 |
|------------|-----|------|------|-----|
| `name` | Single line text | 商品名 | ✅ | `Digital Marketing Guide` |
| `description` | Long text | 商品説明 | ✅ | `Complete guide to digital marketing strategies...` |
| `price` | Number | 価格（日本円） | ✅ | `5000` |
| `cloudinaryPublicId` | Single line text | Cloudinaryのパブリック ID | ✅ | `my-content/guide-v1` |
| `imageUrl` | URL | 商品画像のURL（オプション） | ❌ | `https://example.com/image.jpg` |
| `createdAt` | Date | 作成日時 | ✅ | `2025-01-09` |

### セットアップ手順

1. Airtableで新しいテーブルを作成
2. テーブル名を `Products` に設定
3. 以下のフィールドを追加：

```
1. name (Single line text)
2. description (Long text)
3. price (Number)
4. cloudinaryPublicId (Single line text)
5. imageUrl (URL)
6. createdAt (Date)
```

### サンプルデータ

```
| name | description | price | cloudinaryPublicId | imageUrl | createdAt |
|------|-------------|-------|-------------------|----------|-----------|
| Digital Marketing Guide | Complete guide to digital marketing strategies | 5000 | my-content/guide-v1 | https://example.com/guide.jpg | 2025-01-09 |
| Web Design Course | Comprehensive web design course | 8000 | my-content/course-web-design | https://example.com/course.jpg | 2025-01-09 |
```

---

## テーブル2: Orders（注文テーブル）

### 概要
顧客の注文情報と決済ステータスを管理するテーブルです。

### テーブル名
```
Orders
```

### カラム構成

| フィールド名 | 型 | 説明 | 必須 | 例 |
|------------|-----|------|------|-----|
| `customerId` | Single line text | 顧客ID（メールアドレス） | ✅ | `customer@example.com` |
| `customerEmail` | Email | 顧客メールアドレス | ✅ | `customer@example.com` |
| `productId` | Single line text | 商品ID（Airtable Record ID） | ✅ | `recXXXXXXXXXXXXXX` |
| `productName` | Single line text | 商品名 | ✅ | `Digital Marketing Guide` |
| `amount` | Number | 購入金額（日本円） | ✅ | `5000` |
| `stripePaymentIntentId` | Single line text | Stripe Payment Intent ID | ✅ | `pi_1234567890abcdef` |
| `status` | Single select | 注文ステータス | ✅ | `completed` |
| `expiresAt` | Number | アクセス有効期限（UNIX タイムスタンプ） | ✅ | `1704931200` |
| `createdAt` | Date | 注文作成日時 | ✅ | `2025-01-09` |

### ステータスの選択肢

`status` フィールドの Single select オプション：
- `pending` - 決済待機中
- `completed` - 決済完了
- `failed` - 決済失敗

### セットアップ手順

1. Airtableで新しいテーブルを作成
2. テーブル名を `Orders` に設定
3. 以下のフィールドを追加：

```
1. customerId (Single line text)
2. customerEmail (Email)
3. productId (Single line text)
4. productName (Single line text)
5. amount (Number)
6. stripePaymentIntentId (Single line text)
7. status (Single select) - Options: pending, completed, failed
8. expiresAt (Number)
9. createdAt (Date)
```

### サンプルデータ

```
| customerId | customerEmail | productId | productName | amount | stripePaymentIntentId | status | expiresAt | createdAt |
|-----------|---------------|-----------|-------------|--------|----------------------|--------|-----------|-----------|
| customer@example.com | customer@example.com | recXXXXXXXXXXXXXX | Digital Marketing Guide | 5000 | pi_1234567890abcdef | completed | 1704931200 | 2025-01-09 |
```

---

## API連携の確認

### Products テーブルの取得

```bash
curl -H "Authorization: Bearer YOUR_AIRTABLE_API_TOKEN" \
  "https://api.airtable.com/v0/YOUR_BASE_ID/Products"
```

### Orders テーブルへのレコード追加

```bash
curl -X POST \
  -H "Authorization: Bearer YOUR_AIRTABLE_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "records": [
      {
        "fields": {
          "customerId": "customer@example.com",
          "customerEmail": "customer@example.com",
          "productId": "recXXXXXXXXXXXXXX",
          "productName": "Digital Marketing Guide",
          "amount": 5000,
          "stripePaymentIntentId": "pi_1234567890abcdef",
          "status": "completed",
          "expiresAt": 1704931200,
          "createdAt": "2025-01-09"
        }
      }
    ]
  }' \
  "https://api.airtable.com/v0/YOUR_BASE_ID/Orders"
```

---

## フィールドタイプの詳細

### Single line text
- 1行のテキスト入力
- 最大255文字
- 例：商品名、顧客ID

### Long text
- 複数行のテキスト入力
- 制限なし
- 例：商品説明

### Number
- 数値フィールド
- 整数または小数
- 例：価格、タイムスタンプ

### Email
- メールアドレス専用フィールド
- 自動的にバリデーション
- 例：顧客メールアドレス

### URL
- URL専用フィールド
- 自動的にリンク化
- 例：画像URL

### Date
- 日付フィールド
- 形式：YYYY-MM-DD
- 例：作成日時

### Single select
- 複数の選択肢から1つを選択
- 例：注文ステータス

---

## ベストプラクティス

### 1. データの整合性

- `productId` は Airtable の Record ID を使用
- `expiresAt` は常に UNIX タイムスタンプで保存
- `createdAt` は ISO 8601 形式で保存

### 2. インデックスの設定

パフォーマンス向上のため、以下のフィールドにインデックスを設定：
- `Orders.stripePaymentIntentId`
- `Orders.customerEmail`
- `Products.cloudinaryPublicId`

### 3. バックアップ

定期的に Airtable データをバックアップ：
- Airtable API を使用してデータをエクスポート
- 外部ストレージに保存

### 4. アクセス権限

- API トークンは秘密に保管
- 本番環境では最小限の権限を付与

---

## トラブルシューティング

### API接続エラー

```
Error: Invalid request unknown url base
```

**原因：** ベース ID が正しくない
**解決：** Airtable URL から正しいベース ID を確認

### フィールドタイプエラー

```
Error: Invalid field type
```

**原因：** フィールドタイプが不正
**解決：** 上記の「カラム構成」セクションを参照して正しいタイプを設定

### 認証エラー

```
Error: Invalid authentication headers
```

**原因：** API トークンが無効
**解決：** Airtable から新しいトークンを生成

---

## 参考リンク

- [Airtable API ドキュメント](https://airtable.com/api)
- [Airtable フィールドタイプ](https://support.airtable.com/hc/en-us/articles/203255215)
- [Airtable セキュリティ](https://support.airtable.com/hc/en-us/articles/208572979)
