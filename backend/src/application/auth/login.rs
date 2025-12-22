use crate::domain::{db_connection::DbInfo, entities::auth};
use axum::{
    http::{HeaderMap, HeaderValue, StatusCode},
    response::{IntoResponse, Response},
    Form, Json,
};
use chrono::{NaiveDate, NaiveDateTime};
use dotenv::dotenv;
use jsonwebtoken::{encode, EncodingKey, Header};
use rand::{distributions::Alphanumeric, thread_rng, Rng};
use sea_orm::{
    ActiveModelTrait, ActiveValue, ColumnTrait, DbConn, DbErr, EntityTrait, QueryFilter,
    QueryOrder, QuerySelect, Set,
};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::collections::BTreeMap;
use std::{collections::HashMap, env, fmt::Write};
use tracing::{error, info};

#[derive(Serialize, Deserialize)]
//フォームリクエスト
pub struct RequestForm {
    login_id: String,
    password: String,
}

#[derive(Debug, Serialize, Deserialize)]
// Claims項目
struct Claims {
    user_id: i32, // ユーザーID
    exp: usize,   // 有効期限（UNIXタイムスタンプ）
}

#[derive(Serialize)]
// レスポンス
pub struct LoginResponse {
    message: String,
    token: Option<String>,
}

pub async fn check_password(Json(payload): Json<RequestForm>) -> Response {
    //DB接続情報
    let db_info = DbInfo::new().await;
    let db: &DbConn = db_info.get_db_connection();

    //ログインIDやパスワードやsoltなどをテーブルから取得する
    let mut auth_info: Option<auth::Model> = get_auth_info(&db, &payload)
        .await
        .expect("database select error!");

    let user_id: i32;
    let mut salt: String = "".to_string();
    let mut hash: String = "".to_string();
    let expire_date: NaiveDate;

    // SELECTの結果をチェック
    match auth_info {
        // レコードがある場合
        Some(record) => {
            user_id = record.id;
            salt = record.salt.unwrap();
            hash = record.hash.unwrap();
            expire_date = record.expire_date.unwrap();
        }
        // レコードがない場合、存在しないユーザーとして401で返す。
        None => {
            let response = LoginResponse {
                message: "Invalid credentials".to_string(),
                token: None,
            };
            return (StatusCode::UNAUTHORIZED, Json(response)).into_response();
        }
    }

    // ユーザーIDとPWの組み合わせが正しいかチェック
    if salt + &generate_hash_password(&payload.password) == hash {
        // .envファイルを読み込み
        dotenv().ok();

        // JWTシークレットキーを環境変数から取得
        let secret_key =
            env::var("JWT_SECRET_KEY").expect("JWT_SECRET_KEY environment variable must be set");

        // let mut claims = BTreeMap::new();
        // claims.insert("user_id", user_id.to_string());
        // claims.insert("login_id", payload.login_id);

        // JWTトークン有効期限
        let expiration: usize = expire_date.and_hms(0, 0, 0).timestamp() as usize;

        let claims = Claims {
            user_id,
            exp: expiration,
        };

        let token = encode(
            &Header::default(),
            &claims,
            &EncodingKey::from_secret(secret_key.as_ref()),
        )
        .unwrap();

        let response = LoginResponse {
            message: "Login successful".to_string(),
            token: Some(token.clone()),
        };

        // HTTPOnlyクッキーを設定
        let mut headers = HeaderMap::new();

        // 環境に応じてSecure属性を制御
        let environment = env::var("ENVIRONMENT").unwrap_or("development".to_string());
        let is_production = environment == "production";

        let cookie_value = if is_production {
            // 本番環境（Cloud Run）では最もシンプルな設定に変更
            format!(
                "auth_token={}; Path=/; Max-Age=86400; HttpOnly; SameSite=None; Secure",
                token
            )
        } else {
            // 開発環境では Secure なし
            format!(
                "auth_token={}; Path=/; Max-Age=86400; HttpOnly; SameSite=Lax",
                token
            )
        };


        headers.insert("Set-Cookie", HeaderValue::from_str(&cookie_value).unwrap());

        (StatusCode::OK, headers, Json(response)).into_response()
    } else {
        // ユーザーIDとPWの組み合わせ不整合として401で返す。
        let response = LoginResponse {
            message: "Invalid credentials".to_string(),
            token: None,
        };
        (StatusCode::UNAUTHORIZED, Json(response)).into_response()
    }
}

//ログインIDやパスワードやsoltなどをテーブルから取得する
async fn get_auth_info(
    db: &DbConn,
    request_data: &RequestForm,
) -> Result<Option<auth::Model>, DbErr> {
    auth::Entity::find()
        .filter(auth::Column::LoginId.eq(request_data.login_id.clone()))
        .one(db) // `one`メソッドを使って1つのレコードを取得
        .await
}

// ハッシュ化関数
fn generate_hash_password(password: &str) -> String {
    let mut hasher = Sha256::new();
    hasher.update(password);
    let result = hasher.finalize();
    let mut hash_string = String::new();
    for byte in result {
        write!(&mut hash_string, "{:02x}", byte).unwrap();
    }
    hash_string
}
