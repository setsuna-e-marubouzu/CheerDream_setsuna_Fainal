# Digital Content Engine

セキュアなデジタルコンテンツ販売プラットフォームのコアロジック実装。Cloudinary、Airtable、Stripeを統合し、未購入者向けの動的透かし表示と購入者向けの期間限定署名付きURL配信を実現します。

## 主な機能

### 🔐 Cloudinaryセキュア配信
- **未購入者向け**：Transformation APIを使用した動的透かし付き画像表示
- **購入者向け**：期間限定で有効な署名付きURL（Signed URLs）生成

### 📊 Airtable DB連携
- 商品情報の一元管理
- 注文データのリアルタイム記録
- API Routesによる効率的なデータ操作

### 💳 Stripe決済統合
- Stripe Checkout Session統合
- Webhook処理による決済ステータス自動更新
- 本番環境対応（sk_live / pk_live）

## クイックスタート

### 1. 環境変数の設定

```bash
cp .env.local.example .env.local
```

`.env.local` に以下の情報を入力：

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

## プロジェクト構造

```
digital-content-engine/
├── app/
│   ├── api/                    # API Routes
│   │   ├── cloudinary/         # Cloudinary API
│   │   ├── airtable/           # Airtable API
│   │   └── stripe/             # Stripe API
│   ├── checkout/               # チェックアウトページ
│   ├── success/                # 支払い成功ページ
│   ├── cancel/                 # 支払いキャンセルページ
│   ├── page.tsx                # ホームページ
│   └── layout.tsx              # ルートレイアウト
├── lib/
│   ├── cloudinary.ts           # Cloudinaryユーティリティ
│   ├── airtable.ts             # Airtableユーティリティ
│   └── stripe.ts               # Stripeユーティリティ
└── public/                     # 静的ファイル
```

## API エンドポイント

### Cloudinary
- `GET /api/cloudinary/watermarked` - 透かし付き画像URL取得
- `POST /api/cloudinary/signed-url` - 署名付きURL生成

### Airtable
- `GET /api/airtable/products` - 商品一覧取得

### Stripe
- `POST /api/stripe/checkout` - Checkout Session作成
- `POST /api/stripe/webhook` - Webhook処理

## セキュリティ

- すべての秘密鍵はサーバーサイドのみで処理
- Webhook署名の常時検証
- 署名付きURLの有効期限管理
- 環境変数による安全な認証情報管理

## ドキュメント

- `ENVIRONMENT_VARIABLES.md` - 環境変数設定ガイド
- `AIRTABLE_SETUP.md` - Airtableテーブル構造指示書
- `IMPLEMENTATION_GUIDE.md` - 詳細な実装ガイド

## 本番環境へのデプロイ

### Vercel

1. GitHub リポジトリに push
2. Vercel ダッシュボードでプロジェクト作成
3. Environment Variables を設定
4. デプロイ実行

### Stripe Webhook設定

1. Stripe ダッシュボードで Webhook エンドポイント登録
2. エンドポイント：`https://your-domain.com/api/stripe/webhook`
3. 監視イベント：`checkout.session.completed`, `payment_intent.payment_failed`

## 技術スタック

- **フレームワーク**: Next.js 16 (App Router)
- **言語**: TypeScript
- **スタイリング**: Tailwind CSS
- **API統合**:
  - Cloudinary v2.8.0
  - Airtable v0.12.2
  - Stripe v20.1.2
- **バリデーション**: Zod

## ライセンス

MIT

## サポート

問題が発生した場合は、`IMPLEMENTATION_GUIDE.md` のトラブルシューティングセクションを参照してください。

---

**作成日**: 2025年1月9日  
**バージョン**: 1.0.0
