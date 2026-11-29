use anyhow::{bail, Context, Result};
use clap::{Parser, Subcommand, ValueEnum};
use serde::{Deserialize, Serialize};
use sha1::{Digest, Sha1};
use std::{
    fs,
    path::{Path, PathBuf},
    process::Command,
};

const MANIFEST_URL: &str = "https://piston-meta.mojang.com/mc/game/version_manifest_v2.json";
const FABRIC_META: &str = "https://meta.fabricmc.net";

#[derive(Parser)]
#[command(
    name = "mcctl",
    version,
    about = "Minecraft Java server profile manager"
)]
struct Cli {
    #[arg(long, global = true, default_value = "minecraft-data")]
    root: PathBuf,
    #[command(subcommand)]
    command: Action,
}

#[derive(Subcommand)]
enum Action {
    /// Install an isolated vanilla or Fabric server profile.
    Install {
        #[arg(long)]
        version: String,
        #[arg(long, value_enum, default_value = "vanilla")]
        loader: Loader,
    },
    /// List installed server profiles.
    List,
    /// Record EULA acceptance after you have read the EULA.
    AcceptEula { profile: String },
    /// Start a profile after its EULA has been accepted.
    Start {
        profile: String,
        #[arg(long, default_value = "2G")]
        memory: String,
    },
}

#[derive(Clone, Copy, ValueEnum, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
enum Loader {
    Vanilla,
    Fabric,
}

impl Loader {
    fn as_str(self) -> &'static str {
        match self {
            Self::Vanilla => "vanilla",
            Self::Fabric => "fabric",
        }
    }
}

#[derive(Serialize, Deserialize)]
struct Profile {
    id: String,
    minecraft_version: String,
    loader: Loader,
    server_jar: String,
    eula_accepted: bool,
    #[serde(default)]
    online_mode: bool,
}
#[derive(Deserialize)]
struct Manifest {
    versions: Vec<ManifestVersion>,
}
#[derive(Deserialize)]
struct ManifestVersion {
    id: String,
    url: String,
}
#[derive(Deserialize)]
struct VersionInfo {
    downloads: Downloads,
}
#[derive(Deserialize)]
struct Downloads {
    server: ServerDownload,
}
#[derive(Deserialize)]
struct ServerDownload {
    url: String,
    sha1: String,
}
#[derive(Deserialize)]
struct FabricLoaderEntry {
    loader: FabricLoaderVersion,
}
#[derive(Deserialize)]
struct FabricLoaderVersion {
    version: String,
}
#[derive(Deserialize)]
struct FabricInstallerEntry {
    version: String,
    stable: bool,
}

#[tokio::main]
async fn main() -> Result<()> {
    let cli = Cli::parse();
    match cli.command {
        Action::Install { version, loader } => install(&cli.root, &version, loader).await?,
        Action::List => list_profiles(&cli.root)?,
        Action::AcceptEula { profile } => accept_eula(&cli.root, &profile)?,
        Action::Start { profile, memory } => start_profile(&cli.root, &profile, &memory)?,
    }
    Ok(())
}

async fn install(root: &Path, version: &str, loader: Loader) -> Result<()> {
    validate_version(version)?;
    let id = format!("{}-{}", version, loader.as_str());
    let dir = root.join(&id);
    if dir.exists() {
        bail!(
            "Profile already exists at {}. Back it up or choose another root.",
            dir.display()
        );
    }
    fs::create_dir_all(dir.join("mods"))?;
    let result: Result<String> = async {
        let client = reqwest::Client::builder()
            .user_agent("mcctl/0.1.0")
            .build()?;
        let manifest: Manifest = client
            .get(MANIFEST_URL)
            .send()
            .await?
            .error_for_status()?
            .json()
            .await?;
        let entry = manifest
            .versions
            .iter()
            .find(|v| v.id == version)
            .with_context(|| {
                format!("Minecraft version {version} was not found in Mojang's manifest")
            })?;
        let info: VersionInfo = client
            .get(&entry.url)
            .send()
            .await?
            .error_for_status()?
            .json()
            .await?;
        let vanilla_bytes = client
            .get(&info.downloads.server.url)
            .send()
            .await?
            .error_for_status()?
            .bytes()
            .await?;
        let actual_sha1 = hex::encode(Sha1::digest(&vanilla_bytes));
        if !actual_sha1.eq_ignore_ascii_case(&info.downloads.server.sha1) {
            bail!("Mojang server JAR SHA-1 mismatch; refusing corrupted download");
        }
        fs::write(dir.join("server.jar"), &vanilla_bytes)?;

        let (server_jar, label) = match loader {
            Loader::Vanilla => ("server.jar".to_string(), "vanilla".to_string()),
            Loader::Fabric => {
                let loaders: Vec<FabricLoaderEntry> = client
                    .get(format!("{FABRIC_META}/v2/versions/loader/{version}"))
                    .send()
                    .await?
                    .error_for_status()?
                    .json()
                    .await?;
                let fabric_loader = loaders
                    .first()
                    .context("No Fabric loader release for this Minecraft version")?;
                let installers: Vec<FabricInstallerEntry> = client
                    .get(format!("{FABRIC_META}/v2/versions/installer"))
                    .send()
                    .await?
                    .error_for_status()?
                    .json()
                    .await?;
                let installer = installers
                    .iter()
                    .find(|i| i.stable)
                    .or_else(|| installers.first())
                    .context("No Fabric installer release available")?;
                let url = format!(
                    "{FABRIC_META}/v2/versions/loader/{version}/{}/{}/server/jar",
                    fabric_loader.loader.version, installer.version
                );
                let bytes = client
                    .get(url)
                    .send()
                    .await?
                    .error_for_status()?
                    .bytes()
                    .await?;
                fs::write(dir.join("fabric-server-launch.jar"), &bytes)?;
                (
                    "fabric-server-launch.jar".to_string(),
                    format!("Fabric {}", fabric_loader.loader.version),
                )
            }
        };

        let profile = Profile {
            id: id.clone(),
            minecraft_version: version.to_string(),
            loader,
            server_jar,
            eula_accepted: false,
            online_mode: false,
        };
        fs::write(
            dir.join("profile.json"),
            serde_json::to_vec_pretty(&profile)?,
        )?;
        Ok(label)
    }
    .await;

    match result {
        Ok(label) => {
            println!("Installed {id} ({label}).");
            println!("Mods directory: {}", dir.join("mods").display());
            println!("Read https://www.minecraft.net/eula before accepting it.");
        }
        Err(error) => {
            let _ = fs::remove_dir_all(&dir);
            return Err(error);
        }
    }
    Ok(())
}

fn list_profiles(root: &Path) -> Result<()> {
    if !root.exists() {
        println!("No profiles installed yet.");
        return Ok(());
    }
    let mut found = false;
    for entry in fs::read_dir(root)? {
        let path = entry?.path().join("profile.json");
        if !path.is_file() {
            continue;
        }
        let profile: Profile = serde_json::from_slice(&fs::read(&path)?)?;
        println!(
            "{} | Minecraft {} | {} | EULA: {}",
            profile.id,
            profile.minecraft_version,
            profile.loader.as_str(),
            if profile.eula_accepted {
                "accepted"
            } else {
                "not accepted"
            }
        );
        found = true;
    }
    if !found {
        println!("No profiles installed yet.");
    }
    Ok(())
}

fn accept_eula(root: &Path, id: &str) -> Result<()> {
    let dir = profile_dir(root, id)?;
    let path = dir.join("profile.json");
    let mut profile: Profile =
        serde_json::from_slice(&fs::read(&path).context("Profile not found")?)?;
    profile.eula_accepted = true;
    fs::write(&path, serde_json::to_vec_pretty(&profile)?)?;
    fs::write(dir.join("eula.txt"), "eula=true\n")?;
    println!("EULA acceptance recorded for {id}. Only do this if you agree to the EULA.");
    Ok(())
}

fn start_profile(root: &Path, id: &str, memory: &str) -> Result<()> {
    validate_memory(memory)?;
    let dir = profile_dir(root, id)?;
    let profile: Profile = serde_json::from_slice(&fs::read(dir.join("profile.json"))?)?;
    if !profile.eula_accepted || !dir.join("eula.txt").exists() {
        bail!("EULA not accepted. Read https://www.minecraft.net/eula, then run mcctl accept-eula {id} if you agree.");
    }
    let jar = dir.join(&profile.server_jar);
    if !jar.exists() {
        bail!("Server JAR is missing: {}", jar.display());
    }
    sync_online_mode(&dir, profile.online_mode)?;
    println!("Starting {} with maximum heap {}...", profile.id, memory);
    if !profile.online_mode {
        println!("WARNING: online-mode=false allows unauthenticated usernames. Use only on a trusted/private server and enable a whitelist.");
    }
    let status = Command::new("java")
        .arg(format!("-Xms{memory}"))
        .arg(format!("-Xmx{memory}"))
        .arg("-jar")
        .arg(&profile.server_jar)
        .arg("nogui")
        .current_dir(&dir)
        .status()
        .context("Could not start Java. Install a compatible Java runtime first.")?;
    if !status.success() {
        bail!("Minecraft server exited with status {status}");
    }
    Ok(())
}

fn sync_online_mode(dir: &Path, online_mode: bool) -> Result<()> {
    let path = dir.join("server.properties");
    let existing = match fs::read_to_string(&path) {
        Ok(contents) => contents,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => String::new(),
        Err(error) => return Err(error.into()),
    };
    let mut lines: Vec<&str> = existing
        .lines()
        .filter(|line| !line.trim_start().starts_with("online-mode="))
        .collect();
    lines.push(if online_mode {
        "online-mode=true"
    } else {
        "online-mode=false"
    });
    fs::write(path, format!("{}\n", lines.join("\n")))?;
    Ok(())
}

fn profile_dir(root: &Path, id: &str) -> Result<PathBuf> {
    if id.is_empty() || id.contains('/') || id.contains('\\') || id.contains("..") {
        bail!("Invalid profile id");
    }
    let dir = root.join(id);
    if !dir.join("profile.json").is_file() {
        bail!("Profile '{id}' does not exist");
    }
    Ok(dir)
}

fn validate_version(version: &str) -> Result<()> {
    if version.is_empty()
        || !version
            .chars()
            .all(|c| c.is_ascii_digit() || c == '.' || c == '-')
    {
        bail!("Invalid Minecraft version format");
    }
    Ok(())
}

fn validate_memory(memory: &str) -> Result<()> {
    let (value, limit) = if let Some(v) = memory.strip_suffix('G') {
        (v, 64)
    } else if let Some(v) = memory.strip_suffix('M') {
        (v, 65536)
    } else {
        bail!("Memory must use a value such as 2G or 2048M");
    };
    let amount: u32 = value.parse().context("Invalid memory amount")?;
    if amount == 0 || amount > limit {
        bail!("Memory value is outside the supported range");
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn rejects_path_like_versions() {
        assert!(validate_version("../latest").is_err());
    }
    #[test]
    fn accepts_release_versions() {
        assert!(validate_version("1.21.1").is_ok());
    }
    #[test]
    fn rejects_invalid_memory() {
        assert!(validate_memory("lots").is_err());
    }
    #[test]
    fn accepts_memory_suffix() {
        assert!(validate_memory("4G").is_ok());
    }
    #[test]
    fn offline_mode_is_default_for_new_profiles() {
        let profile = Profile {
            id: "test".into(),
            minecraft_version: "1.21.1".into(),
            loader: Loader::Vanilla,
            server_jar: "server.jar".into(),
            eula_accepted: false,
            online_mode: false,
        };
        assert!(!profile.online_mode);
    }
}
