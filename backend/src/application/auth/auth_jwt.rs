use axum::{
    body::Body,
    http::{Request, StatusCode},
    middleware::Next,
    response::Response,
};
use jsonwebtoken::{decode, DecodingKey, Validation};
use serde::{Deserialize, Serialize};
use tracing::info;
use std::env;
use dotenv::dotenv;

#[derive(Debug, Serialize, Deserialize)]
struct Claims {
    user_id: i32, // ユーザーID
    exp: usize, // 有効期限（UNIXタイムスタンプ）
}

// Middleware for JWT authentication
pub async fn auth_middleware(req: Request<Body>, next: Next) -> Result<Response, StatusCode> {
    // .envファイルを読み込み
    dotenv().ok();

    // JWTシークレットキーを環境変数から取得
    let secret_key = env::var("JWT_SECRET_KEY")
        .expect("JWT_SECRET_KEY environment variable must be set")
        .into_bytes();

    // トークンを取得（Authorizationヘッダーまたはクッキーから）
    let token = get_token_from_request(&req);

    if let Some(token) = token {
        // トークンを検証
        match decode::<Claims>(
            &token,
            &DecodingKey::from_secret(&secret_key),
            &Validation::default(),
        ) {
            Ok(token_data) => {
                info!("JWT valid for user_id: {}", token_data.claims.user_id);

                // 必要に応じてリクエスト拡張（例: ユーザー情報の追加）
                // req.extensions_mut().insert(token_data.claims.user_id);

                // 検証成功時は次のハンドラーに処理を移譲
                return Ok(next.run(req).await);
            }
            Err(err) => {
                info!("JWT validation failed: {}", err);
                return Err(StatusCode::UNAUTHORIZED);
            }
        }
    }

    // トークンが存在しないまたはフォーマットが不正
    Err(StatusCode::UNAUTHORIZED)
}

/// リクエストからトークンを取得する関数（Authorizationヘッダーまたはクッキーから）
fn get_token_from_request(req: &Request<Body>) -> Option<String> {
    // 1. Authorizationヘッダーからトークンを取得を試行
    if let Some(auth_header) = req.headers().get("Authorization") {
        if let Ok(auth_str) = auth_header.to_str() {
            if let Some(token) = auth_str.strip_prefix("Bearer ") {
                info!("Token found in Authorization header");
                return Some(token.to_string());
            }
        }
    }

    // 2. クッキーからトークンを取得を試行
    if let Some(cookie_header) = req.headers().get("Cookie") {
        if let Ok(cookie_str) = cookie_header.to_str() {
            for cookie_pair in cookie_str.split(';') {
                let cookie_pair = cookie_pair.trim();
                if let Some((name, value)) = cookie_pair.split_once('=') {
                    if name == "auth_token" {
                        info!("Token found in Cookie");
                        return Some(value.to_string());
                    }
                }
            }
        }
    }

    info!("No token found in request");
    None
}
