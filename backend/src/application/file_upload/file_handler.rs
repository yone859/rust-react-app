use axum::{
    body::Body,
    extract::{Multipart, Path},
    http::{header, StatusCode},
    response::{IntoResponse, Response},
    Json,
};
use futures_util::stream::StreamExt;
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use tokio::fs::File;
use tokio::io::AsyncWriteExt;
use tokio_util::io::ReaderStream;
use uuid::Uuid;

#[derive(Serialize, Deserialize)]
pub struct FileInfo {
    pub name: String,
    pub size: u64,
    pub upload_date: String,
}

#[derive(Serialize)]
pub struct UploadResponse {
    pub message: String,
    pub filename: String,
}

#[derive(Serialize)]
pub struct FileListResponse {
    pub files: Vec<FileInfo>,
}

const UPLOAD_DIR: &str = "/app/uploads";

pub async fn upload_file(mut multipart: Multipart) -> Result<Json<UploadResponse>, StatusCode> {
    // アップロードディレクトリを作成
    if let Err(_) = fs::create_dir_all(UPLOAD_DIR) {
        return Err(StatusCode::INTERNAL_SERVER_ERROR);
    }

    while let Some(field) = multipart.next_field().await.map_err(|_| StatusCode::BAD_REQUEST)? {
        let name = field.name().unwrap_or("").to_string();
        let filename = field.file_name().unwrap_or("").to_string();

        if name == "file" && !filename.is_empty() {
            // ファイル名にUUIDを付与してユニーク性を保つ
            let unique_id = Uuid::new_v4().to_string();
            let safe_filename = format!("{}_{}", unique_id, filename);
            let file_path = PathBuf::from(UPLOAD_DIR).join(&safe_filename);

            // ファイルを保存
            let data = field.bytes().await.map_err(|_| StatusCode::BAD_REQUEST)?;
            let mut file = File::create(&file_path)
                .await
                .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

            file.write_all(&data)
                .await
                .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

            return Ok(Json(UploadResponse {
                message: "ファイルがアップロードされました".to_string(),
                filename: safe_filename,
            }));
        }
    }

    Err(StatusCode::BAD_REQUEST)
}

pub async fn list_files() -> Result<Json<FileListResponse>, StatusCode> {
    let mut files = Vec::new();

    if let Ok(entries) = fs::read_dir(UPLOAD_DIR) {
        for entry in entries {
            if let Ok(entry) = entry {
                let path = entry.path();
                if path.is_file() {
                    if let (Some(filename), Ok(metadata)) = (path.file_name(), entry.metadata()) {
                        let filename_str = filename.to_string_lossy().to_string();
                        let size = metadata.len();
                        let upload_date = metadata
                            .modified()
                            .map(|time| {
                                chrono::DateTime::<chrono::Utc>::from(time)
                                    .format("%Y-%m-%d %H:%M:%S")
                                    .to_string()
                            })
                            .unwrap_or_else(|_| "Unknown".to_string());

                        files.push(FileInfo {
                            name: filename_str,
                            size,
                            upload_date,
                        });
                    }
                }
            }
        }
    }

    // ファイル名でソート
    files.sort_by(|a, b| a.name.cmp(&b.name));

    Ok(Json(FileListResponse { files }))
}

pub async fn download_file(Path(filename): Path<String>) -> Result<Response, StatusCode> {
    let file_path = PathBuf::from(UPLOAD_DIR).join(&filename);

    // ファイルの存在確認
    if !file_path.exists() || !file_path.is_file() {
        return Err(StatusCode::NOT_FOUND);
    }

    // セキュリティチェック: パストラバーサル攻撃を防ぐ
    let canonical_upload_dir = fs::canonicalize(UPLOAD_DIR).map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;
    let canonical_file_path = fs::canonicalize(&file_path).map_err(|_| StatusCode::NOT_FOUND)?;

    if !canonical_file_path.starts_with(canonical_upload_dir) {
        return Err(StatusCode::FORBIDDEN);
    }

    // ファイルを読み込み
    let file = File::open(&file_path)
        .await
        .map_err(|_| StatusCode::INTERNAL_SERVER_ERROR)?;

    let stream = ReaderStream::new(file);
    let body = Body::from_stream(stream);

    // Content-Dispositionヘッダーを設定してダウンロードを促す
    let headers = [
        (header::CONTENT_TYPE, "application/octet-stream"),
        (header::CONTENT_DISPOSITION, &format!("attachment; filename=\"{}\"", filename)),
    ];

    Ok((headers, body).into_response())
}