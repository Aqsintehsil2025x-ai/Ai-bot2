use anyhow::{bail, Context, Result};
use clap::{Parser, Subcommand};
use serde::Serialize;
use std::{io::{self, Write}, process::{Command, Stdio}, time::Duration};

#[derive(Parser)]
#[command(name="xyrin-local", version, about="Xyrin Local Executor — explicit-consent test runner")]
struct Cli { #[command(subcommand)] command: Action }

#[derive(Subcommand)]
enum Action {
    /// Show safe, read-only diagnostics available on this computer.
    List,
    /// Run one predefined diagnostic after interactive confirmation.
    Run { task: String },
}

#[derive(Serialize)]
struct Audit<'a> {
    task: &'a str,
    approved: bool,
    program: &'a str,
    args: &'a [&'a str],
    exit_code: Option<i32>,
}

fn main() -> Result<()> {
    let cli = Cli::parse();
    match cli.command {
        Action::List => {
            println!("Xyrin Local Executor — SAFE TESTS ONLY");
            println!("system-info   OS and kernel version (read-only)");
            println!("disk-space    Available disk space (read-only)");
            println!("network-check DNS lookup for xyrin-agent-core-5wk7.onrender.com");
            println!("No arbitrary shell, scripts, admin/root, file writes, or package installs.");
        }
        Action::Run { task } => run_task(&task)?,
    }
    Ok(())
}

fn run_task(task: &str) -> Result<()> {
    let (program, args): (&str, &[&str]) = match task {
        "system-info" => if cfg!(target_os = "windows") {
            ("cmd", &["/C", "ver"])
        } else if cfg!(target_os = "macos") {
            ("sw_vers", &[])
        } else {
            ("uname", &["-a"])
        },
        "disk-space" => if cfg!(target_os = "windows") {
            ("wmic", &["logicaldisk", "get", "caption,freespace,size"])
        } else {
            ("df", &["-h"])
        },
        "network-check" => if cfg!(target_os = "windows") {
            ("nslookup", &["xyrin-agent-core-5wk7.onrender.com"])
        } else {
            ("getent", &["ahosts", "xyrin-agent-core-5wk7.onrender.com"])
        },
        _ => bail!("Unknown task. Run 'xyrin-local list' to see allowed tests."),
    };

    println!("Task: {task}");
    println!("Command: {program} {}", args.join(" "));
    println!("This predefined test is read-only and runs without administrator privileges.");
    print!("Approve this one-time execution? Type YES: ");
    io::stdout().flush()?;
    let mut approval = String::new();
    io::stdin().read_line(&mut approval)?;
    if approval.trim() != "YES" {
        println!("Cancelled. Nothing was executed.");
        println!("{}", serde_json::to_string(&Audit { task, approved: false, program, args, exit_code: None })?);
        return Ok(());
    }

    let output = Command::new(program)
        .args(args)
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .output()
        .with_context(|| format!("Could not start approved diagnostic: {program}"))?;

    let stdout = String::from_utf8_lossy(&output.stdout);
    let stderr = String::from_utf8_lossy(&output.stderr);
    println!("--- output (max 12 KiB) ---");
    let combined = format!("{stdout}{stderr}");
    let clipped: String = combined.chars().take(12 * 1024).collect();
    print!("{clipped}");
    if combined.chars().count() > 12 * 1024 { println!("\n[output truncated]"); }
    println!("--- end ---");
    println!("{}", serde_json::to_string(&Audit { task, approved: true, program, args, exit_code: output.status.code() })?);
    if !output.status.success() { bail!("Diagnostic returned non-zero exit status."); }
    Ok(())
}
