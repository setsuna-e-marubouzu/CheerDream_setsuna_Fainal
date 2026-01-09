# デジタルコンテンツ販売エンジン - 実装ガイド

## プロジェクト概要

このプロジェクトは、Cloudinary、Airtable、Stripeを統合したデジタルコンテンツ販売サイトのコアロジックを実装しています。

### 主な機能

1. **Cloudinaryセキュア配信**
   - 未購入者向け：動的透かし付き画像表示
   - 購入者向け：期間限定署名付きURL生成

2. **Airtable DB連携**
   - 商品情報の管理
   - 注文データの記録

3. **Stripe決済統合**
   - Checkout Session作成
   - Webhook処理による決済ステータス更新

---

## プロジェクト構造

```
digital-content-engine/
├── app/
│   ├── api/
│   │   ├── cloudinary/
│   │   │   ├── signed-url/route.ts      # 署名付きURL生成
│   │   │   └── watermarked/route.ts     # 透かし画像URL生成
│   │   ├── airtable/
│   │   │   └── products/route.ts        # 商品一覧取得
│   │   └── stripe/
│   │       ├── checkout/route.ts        # Checkout Session作成
│   │       └── webhook/route.ts         # Webhook処理
│   ├── checkout/[productId]/page.tsx    # チェックアウトページ
│   ├── success/page.tsx                 # 支払い成功ページ
│   ├── cancel/page.tsx                  # 支払いキャンセルページ
│   ├── layout.tsx                       # ルートレイアウト
│   ├── page.tsx                         # ホームページ
│   └── globals.css                      # グローバルスタイル
├── lib/
│   ├── cloudinary.ts                    # Cloudinaryユーティリティ
│   ├── airtable.ts                      # Airtableユーティリティ
│   └── stripe.ts                        # Stripeユーティリティ
├── public/
│   └── images/                          # 静的画像ディレクトリ
├── .env.local                           # ローカル環境変数
├── next.config.js                       # Next.js設定
├── tsconfig.json                        # TypeScript設定
└── package.json                         # 依存パッケージ
```

---

## セットアップ手順

### 1. 環境変数の設定

`.env.local` ファイルを作成し、以下の環境変数を設定：

```bash
# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Airtable
AIRTABLE_API_TOKEN=your_airtable_api_token
AIRTABLE_BASE_ID=your_base_id

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_xxxxx
STRIPE_SECRET_KEY=sk_live_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

詳細は `ENVIRONMENT_VARIABLES.md` を参照してください。

### 2. Airtableテーブルの作成

`AIRTABLE_SETUP.md` に従い、以下のテーブルを作成：

- **Products** - 商品情報
- **Orders** - 注文情報

### 3. 依存パッケージのインストール

```bash
pnpm install
```

### 4. 開発サーバーの起動

```bash
pnpm dev
```

ブラウザで `http://localhost:3000` にアクセス

---

## API エンドポイント

### Cloudinary API

#### GET `/api/cloudinary/watermarked`
未購入者向けの透かし付き画像URLを取得

**パラメータ：**
- `publicId` (string) - Cloudinaryのパブリック ID

**レスポンス：**
```json
{
  "success": true,
  "url": "https://res.cloudinary.com/.../..."
}
```

#### POST `/api/cloudinary/signed-url`
購入者向けの署名付きURLを生成

**リクエストボディ：**
```json
{
  "publicId": "my-content/guide-v1",
  "paymentIntentId": "pi_1234567890abcdef",
  "expirationHours": 24
}
```

**レスポンス：**
```json
{
  "success": true,
  "url": "https://res.cloudinary.com/.../s_xxxxx/...",
  "expiresAt": 1704931200
}
```

### Airtable API

#### GET `/api/airtable/products`
すべての商品を取得

**オプションパラメータ：**
- `id` (string) - 特定の商品ID

**レスポンス：**
```json
{
  "success": true,
  "data": [
    {
      "id": "recXXXXXXXXXXXXXX",
      "name": "Digital Marketing Guide",
      "description": "Complete guide...",
      "price": 5000,
      "cloudinaryPublicId": "my-content/guide-v1"
    }
  ]
}
```

### Stripe API

#### POST `/api/stripe/checkout`
Checkout Sessionを作成

**リクエストボディ：**
```json
{
  "productId": "recXXXXXXXXXXXXXX",
  "customerEmail": "customer@example.com"
}
```

**レスポンス：**
```json
{
  "success": true,
  "sessionId": "cs_live_xxxxx",
  "orderId": "recYYYYYYYYYYYYYY"
}
```

#### POST `/api/stripe/webhook`
Stripeからのウェブフック処理

**ヘッダー：**
- `stripe-signature` - Stripe署名

**処理対象イベント：**
- `checkout.session.completed` - 決済完了
- `payment_intent.payment_failed` - 決済失敗

---

## コアロジックの詳細

### 1. Cloudinaryセキュア配信

#### 透かし画像の生成

```typescript
// lib/cloudinary.ts
export function getWatermarkedImageUrl(publicId: string): string {
  // Transformation APIを使用して動的透かしを追加
  // 変換内容：
  // - サイズ: 800x600
  // - 品質: 自動最適化
  // - 透かし: "PREVIEW"テキスト（40% 透明度）
}
```

#### 署名付きURLの生成

```typescript
export function generateSignedUrl(
  publicId: string,
  expirationHours: number = 24
): string {
  // Cloudinary APIを使用して署名付きURLを生成
  // 有効期限: 指定時間後
  // 解像度: 1200x900（フル品質）
}
```

### 2. Airtable連携

#### 商品一覧の取得

```typescript
// lib/airtable.ts
export async function getProducts(): Promise<Product[]> {
  // Airtable APIから全商品を取得
  // キャッシュ戦略: なし（リアルタイム更新）
}
```

#### 注文の作成

```typescript
export async function createOrder(order: Omit<Order, 'id'>): Promise<Order> {
  // Airtableに新規注文レコードを作成
  // 初期ステータス: pending
  // 有効期限: 24時間後
}
```

### 3. Stripe決済フロー

#### Checkout Sessionの作成

```typescript
// lib/stripe.ts
export async function createCheckoutSession(
  productId: string,
  productName: string,
  amount: number,
  customerEmail: string
): Promise<string> {
  // Stripe Checkout Sessionを作成
  // 通貨: JPY（日本円）
  // リダイレクトURL: /success, /cancel
}
```

#### Webhook処理

```typescript
// app/api/stripe/webhook/route.ts
// checkout.session.completed イベント処理：
// 1. Payment Intent IDを取得
// 2. Airtableで対応する注文を検索
// 3. ステータスを "completed" に更新

// payment_intent.payment_failed イベント処理：
// 1. Airtableで対応する注文を検索
// 2. ステータスを "failed" に更新
```

---

## セキュリティ考慮事項

### 1. 秘密鍵の管理

- すべての秘密鍵はサーバーサイドのみで処理
- `NEXT_PUBLIC_`プレフィックスなしの環境変数は自動的に保護される
- フロントエンドには公開キーのみを公開

### 2. Webhook署名検証

```typescript
// Stripe Webhookの署名を常に検証
const event = verifyWebhookSignature(body, signature);
if (!event) {
  return NextResponse.json({ error: 'Invalid signature' }, { status: 403 });
}
```

### 3. アクセス制御

- 署名付きURLは Payment Intent ID で検証
- 有効期限切れのアクセスは拒否
- 注文ステータスが "completed" のみ許可

---

## トラブルシューティング

### Cloudinaryエラー

**エラー：** `Invalid cloud name`
- **原因：** `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` が正しくない
- **解決：** Cloudinaryダッシュボードで確認

### Airtableエラー

**エラー：** `Invalid API token`
- **原因：** `AIRTABLE_API_TOKEN` が無効
- **解決：** 新しいトークンを生成

### Stripeエラー

**エラー：** `Invalid API key`
- **原因：** `STRIPE_SECRET_KEY` が正しくない
- **解決：** Stripeダッシュボードで確認

---

## 本番環境へのデプロイ

### Vercelへのデプロイ

1. GitHub リポジトリに push
2. Vercel ダッシュボードでプロジェクトを作成
3. Environment Variables を設定（`ENVIRONMENT_VARIABLES.md` 参照）
4. デプロイを実行

### Stripe Webhook設定

1. Stripe ダッシュボードで Webhook エンドポイントを登録
2. エンドポイント：`https://your-domain.com/api/stripe/webhook`
3. 監視イベント：`checkout.session.completed`, `payment_intent.payment_failed`

### Airtable バックアップ

定期的にデータをバックアップ：
```bash
curl -H "Authorization: Bearer YOUR_AIRTABLE_API_TOKEN" \
  "https://api.airtable.com/v0/YOUR_BASE_ID/Products" > backup.json
```

---

## パフォーマンス最適化

### 1. キャッシング戦略

- 商品一覧：ISR（Incremental Static Regeneration）で60秒ごとに再生成
- 署名付きURL：リアルタイム生成（キャッシュなし）

### 2. 画像最適化

- Cloudinary Transformation APIで自動リサイズ
- WebP形式への自動変換
- 品質の自動最適化

### 3. API呼び出しの最適化

- バッチ処理でAirtable API呼び出しを削減
- Stripe API呼び出しの最小化

---

## 今後の拡張

### 推奨される機能追加

1. **ユーザー認証**
   - Manus OAuth統合
   - ユーザープロファイル管理

2. **ダウンロード履歴**
   - ユーザーの購入履歴管理
   - 複数回ダウンロード対応

3. **メール通知**
   - 購入確認メール
   - ダウンロードリンク配信

4. **分析ダッシュボード**
   - 売上レポート
   - ユーザー分析

5. **複数言語対応**
   - i18n統合
   - 多言語UI

---

## 参考リンク

- [Cloudinary ドキュメント](https://cloudinary.com/documentation)
- [Airtable API](https://airtable.com/api)
- [Stripe ドキュメント](https://stripe.com/docs)
- [Next.js ドキュメント](https://nextjs.org/docs)

---

## サポート

問題が発生した場合は、以下の手順で対応してください：

1. ログを確認（`pnpm dev` の出力）
2. 環境変数を再確認
3. API キーの有効性を確認
4. 各サービスのダッシュボードで設定を確認
