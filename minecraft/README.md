# Minecraft infrastructure (Rust)

This directory contains mcctl, a Rust control-plane CLI for isolated Minecraft Java server profiles.

**Important:** Minecraft Java servers still run on the Java Virtual Machine. Rust manages downloads, profile isolation, EULA state, and process startup; it does not replace the Minecraft server implementation.

## Requirements
- Rust stable (to build mcctl)
- Java 21 for current releases such as Minecraft 1.21.x
- Network access to Mojang's version manifest and Fabric Meta

## Build
    cd minecraft
    cargo build --release

The executable is at target/release/mcctl.

## Quick start
    mcctl install --version 1.21.1 --loader vanilla
    mcctl install --version 1.21.1 --loader fabric

Read the EULA at https://www.minecraft.net/eula. Only if you agree:
    mcctl accept-eula 1.21.1-fabric
    mcctl start 1.21.1-fabric --memory 4G

List profiles:
    mcctl list

The default data directory is minecraft-data/ relative to the current working directory. Override it with --root /path/to/data.

Each profile has its own directory and mods/ folder. Mods must match both the Minecraft version and loader (Fabric/Forge/NeoForge); do not mix incompatible JARs. This first infrastructure milestone installs vanilla and Fabric.

**Authentication mode:** profiles default to `online-mode=false` (offline/cracked-player compatibility). This means Minecraft does not verify player identities; someone may join using another player's username. Keep the server private or use a whitelist and a trusted authentication solution before allowing anyone you do not know to join. The setting is written to `server.properties` whenever the profile starts.

## Replit note
Replit Shell can build and test this manager. A persistent, publicly reachable Minecraft Java server also needs a host that permits long-running JVM processes, persistent storage, and inbound Minecraft TCP traffic (normally port 25565). An HTTP web deployment alone does not provide that.

## Safety and data
- The vanilla server JAR is downloaded from the official Mojang version manifest and SHA-1 checked before use.
- Fabric is installed using Fabric's official metadata/installer.
- The tool never silently accepts the Minecraft EULA.
- Profile IDs are validated to prevent path traversal.
- Keep world data and backups outside Git; do not commit server JARs, mods, world files, or credentials.
