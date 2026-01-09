# 環境変数設定ガイド

このドキュメントは、Vercelの「Environment Variables」に登録すべき環境変数の完全なリストです。

## Vercelへの登録方法

1. Vercelダッシュボードにログイン
2. プロジェクトを選択
3. **Settings** → **Environment Variables** に移動
4. 以下の環境変数を追加

## 必須環境変数

### Cloudinary設定

| 環境変数名 | 説明 | 例 | 必須 |
|-----------|------|-----|------|
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinaryのクラウド名（フロントエンドで使用） | `your_cloud_name` | ✅ |
| `CLOUDINARY_API_KEY` | Cloudinary APIキー（サーバーサイドのみ） | `123456789012345` | ✅ |
| `CLOUDINARY_API_SECRET` | Cloudinary APIシークレット（サーバーサイドのみ） | `abcdefghijklmnopqrstuvwxyz` | ✅ |

**取得方法：**
- [Cloudinaryダッシュボード](https://cloudinary.com/console)にログイン
- **Settings** → **API Keys** から取得

### Airtable設定

| 環境変数名 | 説明 | 例 | 必須 |
|-----------|------|-----|------|
| `AIRTABLE_API_TOKEN` | Airtable APIトークン（サーバーサイドのみ） | `pat_xxxxxxxxxxxxxxxxxxxxx` | ✅ |
| `AIRTABLE_BASE_ID` | Airtableベース ID | `appXXXXXXXXXXXXXX` | ✅ |

**取得方法：**
- [Airtable APIドキュメント](https://airtable.com/api)にアクセス
- **Authenticate** セクションからトークンを生成
- ベース ID は各ベースのURL（`https://airtable.com/appXXXXXXXXXXXXXX/...`）から取得

### Stripe設定

| 環境変数名 | 説明 | 例 | 必須 |
|-----------|------|-----|------|
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe公開キー（フロントエンドで使用） | `pk_live_xxxxxxxxxxxxx` | ✅ |
| `STRIPE_SECRET_KEY` | Stripe秘密キー（サーバーサイドのみ） | `sk_live_xxxxxxxxxxxxx` | ✅ |
| `STRIPE_WEBHOOK_SECRET` | Stripe Webhookシークレット | `whsec_xxxxxxxxxxxxx` | ✅ |

**取得方法：**
- [Stripeダッシュボード](https://dashboard.stripe.com)にログイン
- **Developers** → **API Keys** から公開キーと秘密キーを取得
- **Developers** → **Webhooks** から Webhook エンドポイント（`/api/stripe/webhook`）を設定し、シークレットを取得

### アプリケーション設定

| 環境変数名 | 説明 | 例 | 必須 |
|-----------|------|-----|------|
| `NEXT_PUBLIC_APP_URL` | アプリケーションのURL | `https://your-domain.com` | ✅ |

## セキュリティに関する注意事項

### 公開キーと秘密キーの区別

- **`NEXT_PUBLIC_`プレフィックス付き**：フロントエンドで使用可能（公開情報）
  - `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
  - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
  - `NEXT_PUBLIC_APP_URL`

- **プレフィックスなし**：サーバーサイドのみで使用（秘密情報）
  - `CLOUDINARY_API_SECRET`
  - `CLOUDINARY_API_KEY`
  - `AIRTABLE_API_TOKEN`
  - `STRIPE_SECRET_KEY`
  - `STRIPE_WEBHOOK_SECRET`

### ベストプラクティス

1. **秘密キーの管理**
   - 秘密キーを絶対にフロントエンドコードに含めない
   - `NEXT_PUBLIC_`プレフィックスなしの環境変数は自動的にサーバーサイドのみに制限される

2. **Webhook署名の検証**
   - `STRIPE_WEBHOOK_SECRET`は Webhook リクエストの署名を検証するために使用
   - 本番環境では必ず署名検証を実施

3. **定期的なキーローテーション**
   - 定期的に API キーを更新
   - 漏洩の疑いがある場合は即座に新しいキーを生成

## Webhook設定

### Stripe Webhook エンドポイント

Stripe ダッシュボードで以下のエンドポイントを登録してください：

```
https://your-domain.com/api/stripe/webhook
```

**監視するイベント：**
- `checkout.session.completed` - 決済完了時
- `payment_intent.payment_failed` - 決済失敗時

## 環境変数の検証

アプリケーション起動時に、すべての必須環境変数が設定されていることを確認してください。

```typescript
// lib/config.ts の例
const requiredEnvVars = [
  'NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
  'AIRTABLE_API_TOKEN',
  'AIRTABLE_BASE_ID',
  'NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY',
  'STRIPE_SECRET_KEY',
  'STRIPE_WEBHOOK_SECRET',
  'NEXT_PUBLIC_APP_URL',
];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
}
```

## ローカル開発環境での設定

`.env.local` ファイルを作成し、以下の形式で環境変数を設定：

```bash
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

AIRTABLE_API_TOKEN=your_airtable_api_token
AIRTABLE_BASE_ID=your_base_id

NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx
STRIPE_SECRET_KEY=sk_test_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_test_xxxxx

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**注意：** `.env.local` ファイルは `.gitignore` に追加し、バージョン管理から除外してください。
