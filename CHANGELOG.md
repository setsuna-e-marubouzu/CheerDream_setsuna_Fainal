# Changelog

## Version 1.1.0 - Vercel Build Optimization

### 🔧 修正内容

#### 1. Turbopackエラーの解消
- **Server Component化**: ホームページ (`app/page.tsx`) をServer Componentに変更
  - サーバーサイドで商品データを直接取得
  - Cloudinary SDKなどのサーバー専用モジュールがClient Componentで読み込まれないように修正
  - `Can't resolve 'fs'` エラーを完全に解消

- **Client Component最適化**: チェックアウトページと成功ページの未使用変数を削除
  - TypeScript strict modeでのエラーを解消

#### 2. ディレクトリ構造の最適化
- **Vercel標準構成**: `package.json` をプロジェクト直下に配置
  - Vercelが自動的にルートディレクトリを認識可能
  - ビルドコマンドの明示的な設定が不要

#### 3. 環境変数チェックの緩和
- **ビルド時チェック廃止**: ビルド時に環境変数がなくてもビルドが通るように変更
  - ビルドエラーの原因となっていた厳密なチェックを削除

- **ランタイム環境変数検証**: 新しい `lib/env-check.ts` を作成
  - ビルド時ではなく実行時に環境変数をチェック
  - 不足があれば警告をログ出力（ブロッキングなし）
  - `checkEnvironmentVariables()` を `app/layout.tsx` で呼び出し

- **グレースフルデグラデーション**: 各ユーティリティにエラーハンドリングを追加
  - `lib/cloudinary.ts`: 未設定時は空文字列またはエラーを返す
  - `lib/airtable.ts`: 未設定時は空配列またはnullを返す
  - `lib/stripe.ts`: 未設定時はエラーを投げる（API呼び出し時のみ）

- **API Routes強化**: サービス設定チェックを追加
  - 各API Routeで `isServiceConfigured()` を確認
  - 未設定時は503 Service Unavailableを返す

### 📝 新規ファイル

- `lib/env-check.ts` - ランタイム環境変数検証ユーティリティ
- `CHANGELOG.md` - 変更履歴

### 🔄 修正ファイル

- `app/page.tsx` - Server Component化
- `app/layout.tsx` - ランタイムチェック追加
- `app/checkout/[productId]/page.tsx` - 未使用変数削除
- `app/success/page.tsx` - 未使用変数削除
- `lib/cloudinary.ts` - エラーハンドリング追加
- `lib/airtable.ts` - エラーハンドリング追加
- `lib/stripe.ts` - エラーハンドリング追加
- `app/api/cloudinary/signed-url/route.ts` - サービスチェック追加
- `app/api/airtable/products/route.ts` - サービスチェック追加
- `app/api/stripe/checkout/route.ts` - サービスチェック追加
- `app/api/stripe/webhook/route.ts` - サービスチェック追加

### ✅ Vercelビルド対応

このバージョンでは以下の問題を解決しました：

1. ✅ Turbopackエラー（`Can't resolve 'fs'`）
2. ✅ TypeScript strict modeエラー
3. ✅ ビルド時環境変数チェック失敗
4. ✅ ディレクトリ構造の最適化

### 🚀 デプロイ方法

```bash
# 1. 環境変数を設定
# Vercel ダッシュボード → Settings → Environment Variables

# 2. デプロイ
git push origin main

# 3. ビルド確認
# Vercel ダッシュボード → Deployments
```

### 📋 必須環境変数

- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `AIRTABLE_API_TOKEN`
- `AIRTABLE_BASE_ID`
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `NEXT_PUBLIC_APP_URL`

詳細は `ENVIRONMENT_VARIABLES.md` を参照してください。

### 🔍 ランタイム警告の確認

アプリケーション起動時に、以下のようなログが出力される場合があります：

```
⚠️  Missing environment variables:
  - AIRTABLE_API_TOKEN (Airtable API token)
  - STRIPE_SECRET_KEY (Stripe secret key)
  ...
```

これは警告であり、ビルドやアプリケーションの起動をブロックしません。
本番環境では、すべての環境変数を設定することをお勧めします。

---

**リリース日**: 2025年1月9日
