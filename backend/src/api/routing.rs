use crate::application::auth::{login, sign_up};
use crate::application::file_upload::file_handler;
use crate::{
    application::auth::auth_jwt,
    application::career_contents::{create_career, edit_career, show_career},
};
use axum::{
    middleware,
    response::{IntoResponse, Redirect},
    routing,
};
use dotenv::dotenv;
use http::{header::HeaderValue, HeaderName, Method};
use std::env;
use tower_http::cors::{Any, CorsLayer};

pub async fn running_router() {
    let app = axum::Router::new()
        //トップページ情報取得
        // .route("/", routing::get(handle_index))
        .route("/", routing::get(health_check)) // ルートパス追加
        .route("/health", routing::get(health_check)) // ヘルスチェック用
        // .route("/sign-up", routing::post(sign_up::create_login_info))
        .route("/login", routing::post(login::check_password))
        .route("/get-basic-info", routing::get(show_career::get_basic_info))
        .route(
            "/top",
            routing::get(show_career::show_top)
                .route_layer(middleware::from_fn(auth_jwt::auth_middleware)),
        ) // JWT認証を追加
        // ファイルアップロード・ダウンロード機能（認証不要）
        .route("/dummy/upload", routing::post(file_handler::upload_file))
        .route("/dummy/files", routing::get(file_handler::list_files))
        .route(
            "/dummy/download/:filename",
            routing::get(file_handler::download_file),
        )
        // .route("/edit-work-experience", routing::post(edit_career::updata_career))
        // .route("/create-work-experience", routing::post(create_career::insert_career))
        .layer(
            CorsLayer::new()
                .allow_origin([
                    "http://localhost:3000".parse::<HeaderValue>().unwrap(),
                    "http://127.0.0.1:3000".parse::<HeaderValue>().unwrap(),
                    "https://yt-career.com".parse::<HeaderValue>().unwrap(),
                    "https://www.yt-career.com".parse::<HeaderValue>().unwrap(),
                    // Cloud RunのフロントエンドURLを追加
                    "https://yt-career-frontend-qgodh4aqbq-an.a.run.app".parse::<HeaderValue>().unwrap(),
                ])
                .allow_methods([
                    Method::GET,
                    Method::POST,
                    Method::PUT,
                    Method::DELETE,
                    Method::OPTIONS,
                ])
                .allow_headers([
                    HeaderName::from_static("content-type"),
                    HeaderName::from_static("authorization"),
                    HeaderName::from_static("x-requested-with"),
                ])
                .expose_headers([
                    HeaderName::from_static("set-cookie"),
                ])
                .allow_credentials(true), // クッキーの送受信を許可
        );

    dotenv().ok();

    // .envファイルからHOSTとPORTを読み取り、Cloud RunのPORT環境変数で上書き可能
    let host = env::var("HOST").unwrap_or_else(|_| "0.0.0.0".to_string());
    let port = env::var("PORT").unwrap_or_else(|_| "8080".to_string());
    let addr = format!("{}:{}", host, port);

    println!("Starting server on {}", addr);
    let listener = tokio::net::TcpListener::bind(&addr).await.unwrap();
    axum::serve(listener, app).await.unwrap();
}

async fn health_check() -> impl IntoResponse {
    "OK"
}

// async fn handle_index()-> axum::response::Html<String> {
//   let tera = tera::Tera::new("templates/*").unwrap();

//   let mut context = tera::Context::new();
//   context.insert("title", "Index page");
//   context.insert("message", "これはサンプルです。");

//   let output = tera.render("index.html", &context);
//   axum::response::Html(output.unwrap())
// }
