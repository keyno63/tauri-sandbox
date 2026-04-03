# Tauri File Viewer Sample

このサンプルは、Tauri アプリから起動時のカレントディレクトリを読み取り、
その配下のファイルとディレクトリを一覧表示します。

## 必要なもの

- Node.js
- Rust
- Tauri CLI

## 起動

```powershell
npm install
npm run tauri dev
```

`list_current_dir` コマンドは Rust 側で `std::env::current_dir()` を使っているため、
通常はこのプロジェクトのルートディレクトリが表示対象になります。

## build

```powershell
 npm run tauri build
```

`/src-tauri/target/release/`に生成物がでます。

## LICENSE

Apache License 2.0  
See [LICENSE](LICENSE)
