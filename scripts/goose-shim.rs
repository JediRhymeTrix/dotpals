use std::env;
use std::path::PathBuf;
use std::process::{exit, Command};

fn main() {
    let sh = ["ProgramFiles", "ProgramW6432", "ProgramFiles(x86)", "LOCALAPPDATA"]
        .into_iter()
        .filter_map(env::var_os)
        .map(PathBuf::from)
        .flat_map(|root| [root.join("Git"), root.join("Programs").join("Git")])
        .flat_map(|root| [root.join("bin").join("sh.exe"), root.join("usr").join("bin").join("sh.exe")])
        .find(|path| path.is_file());
    let Some(sh) = sh else {
        eprintln!("sh: Git for Windows' sh.exe was not found");
        exit(127);
    };
    match Command::new(sh).args(env::args_os().skip(1)).status() {
        Ok(status) => exit(status.code().unwrap_or(1)),
        Err(error) => {
            eprintln!("sh: could not run Git for Windows' shell: {error}");
            exit(126);
        }
    }
}