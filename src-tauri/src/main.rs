// No console window next to the game on Windows.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    echo_lib::run()
}
