# Xyrin Local Executor

A cross-platform (Windows, Linux, macOS) Rust diagnostic runner.

## Current security scope

- No shell command strings are accepted from the network or AI.
- Only three fixed, read-only diagnostics are available.
- Every run requires a fresh interactive `YES` confirmation.
- No administrator/root escalation, filesystem writes, package installs, persistence, or background execution.
- Standard output is capped at 12 KiB.
- The app is not connected to the remote Core yet. No remote command can reach this computer.

## Build

Install Rust stable, then:

```sh
cargo build --release
```

## Use

```sh
cargo run -- list
cargo run -- run system-info
cargo run -- run disk-space
cargo run -- run network-check
```

Windows, Linux, and macOS use platform-native diagnostic programs. Some minimal systems may not include a listed utility; the runner reports the error without trying another command.

## Next integration phase

Remote pairing must use a short-lived one-time code, device-bound credentials, outbound TLS connection, explicit per-task approval on the local device, revocation, and an append-only local audit log. Do not expose a general shell endpoint.
