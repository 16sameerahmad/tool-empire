import { describe, it, expect } from "vitest";
import { videoToMp3, buildExtractArgs } from "./logic";

describe("mp4-to-mp3", () => {
  it("exports videoToMp3 function", () => {
    expect(typeof videoToMp3).toBe("function");
  });

  it("mp3 args match the original command exactly", () => {
    expect(buildExtractArgs("input.mp4")).toEqual({
      args: ["-i", "input.mp4", "-vn", "-c:a", "libmp3lame", "-b:a", "192k", "output.mp3"],
      outputName: "output.mp3",
      mimeType: "audio/mpeg",
    });
    expect(buildExtractArgs("input.mkv", "mp3", "320k").args).toContain("320k");
  });

  it("wav args use pcm_s16le with no bitrate", () => {
    const wav = buildExtractArgs("input.mp4", "wav", "320k");
    expect(wav.args).toEqual(["-i", "input.mp4", "-vn", "-c:a", "pcm_s16le", "output.wav"]);
    expect(wav.args).not.toContain("-b:a");
    expect(wav.outputName).toBe("output.wav");
    expect(wav.mimeType).toBe("audio/wav");
  });
});
