/// The whole game lives in ../game. This only opens a window for it.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("could not start Echo");
}
