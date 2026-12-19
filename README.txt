きらきら共有メモ — セットアップガイド
====================================

この版は Supabase を使い、みんなが同じ投稿一覧を見られる共有メモサイトです。
誰でも閲覧・投稿・画像添付できます。新しい投稿は画面に自動反映されます。

【最初に必要なもの】
・Supabase の無料アカウント
・GitHub Pages などの静的サイト公開先（または他のHTTPSホスティング）

1. Supabase プロジェクトを作る
   https://supabase.com/ を開き、サインインして New project を作成します。

2. データベースと画像置き場を作る
   Supabase のプロジェクト画面で SQL Editor を開きます。
   このZIP内の supabase-setup.sql を開き、中身を全部コピーして SQL Editor に貼り付け、
   Run を押します。

3. 接続情報を設定する
   Supabase の Project Settings > API（または Connect / API Keys）を開きます。
   Project URL と anon / publishable key を確認します。
   config.js を開き、次の2か所を自分の値に置き換えて保存します。
     window.SUPABASE_URL = "https://YOUR-PROJECT.supabase.co";
     window.SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY";

   注意：ブラウザに置くのは anon / publishable key のみです。
   service_role / secret key は絶対に config.js に入れないでください。

4. Webで公開する
   index.html, style.css, app.js, config.js を同じフォルダに置いて公開します。
   GitHub Pagesの場合は、GitHubリポジトリのルートにこの4ファイルをアップロードし、
   Settings > Pages から公開設定を行います。
   supabase-setup.sql と README.txt はサイトに置かなくても大丈夫です。

5. 動作確認
   公開URLを開き、メモと画像を投稿してみます。
   別の端末やブラウザでも同じURLを開き、同じ投稿が見えることを確認します。

【大事な注意】
・このサンプルは「誰でも読める・誰でも投稿できる」公開掲示板です。
  投稿内容や画像は公開されます。個人情報や秘密は投稿しないでください。
・現在、投稿の編集・削除、ログイン、通報、スパム対策はありません。
  公開すると荒らし投稿が入る可能性があります。利用者が増える前に、
  CAPTCHA / レート制限 / ログイン / 管理者モデレーション等を追加してください。
・画像は1ファイル8MBまで。Supabaseの無料枠・利用制限に注意してください。
・anon / publishable key は公開フロントエンドで使う前提のキーです。
  ただし、RLSポリシーを変更したり service_role key を公開したりしないでください。
・GitHub Pages等の公開設定とSupabaseの接続設定は、利用者本人が行う必要があります。
