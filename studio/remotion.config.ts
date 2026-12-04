import fs from "fs";
import path from "path";
import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setAudioCodec("aac");

const findHeadlessShell = (rootDir: string): string | null => {
  const base = path.join(rootDir, ".remotion", "chrome-headless-shell");
  if (!fs.existsSync(base)) return null;
  for (const versionDir of fs.readdirSync(base)) {
    const exe = path.join(
      base,
      versionDir,
      "win64",
      "chrome-headless-shell-win64",
      "chrome-headless-shell.exe",
    );
    if (fs.existsSync(exe)) return exe;
  }
  return null;
};

const browserExe =
  findHeadlessShell(process.cwd()) ??
  findHeadlessShell(path.resolve(process.cwd(), "studio"));
if (browserExe) {
  Config.setBrowserExecutable(browserExe);
}

const gyanFfmpegDir = path.join(
  process.env.LOCALAPPDATA ?? "",
  "Microsoft",
  "WinGet",
  "Packages",
  "Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe",
  "ffmpeg-9.0.2-full_build",
  "bin",
);
if (fs.existsSync(path.join(gyanFfmpegDir, "ffmpeg.exe"))) {
  Config.setBinariesDirectory(gyanFfmpegDir);
}
