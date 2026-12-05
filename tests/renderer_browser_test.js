
window.__runRenderTest = async function () {
  const logs = [];
  function log(name, ok, detail) { logs.push({ name: name, ok: Boolean(ok), detail: detail || "" }); }
  function wait(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }
  async function waitFor(predicate, timeout) {
    const limit = Date.now() + (timeout || 10000);
    while (Date.now() < limit) {
      if (predicate()) return true;
      await wait(100);
    }
    return false;
  }
  try {
    await wait(500);
    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 240;
    const ctx = canvas.getContext("2d");
    const draw = function () {
      ctx.fillStyle = "#e7bd65";
      ctx.fillRect(0, 0, 320, 240);
      ctx.fillStyle = "#111116";
      ctx.font = "28px Arial";
      ctx.fillText("GOLDEN " + Math.round(performance.now() / 100), 20, 130);
    };
    draw();
    const audio = new AudioContext();
    await audio.resume();
    log("audio context running", audio.state === "running", audio.state);
    const oscillator = audio.createOscillator();
    const audioDestination = audio.createMediaStreamDestination();
    oscillator.connect(audioDestination);
    oscillator.start();
    const sourceStream = new MediaStream([
      canvas.captureStream(30).getVideoTracks()[0],
      audioDestination.stream.getAudioTracks()[0]
    ]);
    const sourceRecorder = new MediaRecorder(sourceStream, { mimeType: "video/webm;codecs=vp8,opus" });
    const sourceChunks = [];
    sourceRecorder.ondataavailable = function (event) { if (event.data && event.data.size) sourceChunks.push(event.data); };
    const sourceStopped = new Promise(function (resolve) { sourceRecorder.onstop = resolve; });
    const drawTimer = setInterval(draw, 100);
    sourceRecorder.start(250);
    await wait(3000);
    clearInterval(drawTimer);
    sourceRecorder.stop();
    await sourceStopped;
    oscillator.stop();
    audio.close();
    const sourceSize = sourceChunks.reduce(function (sum, chunk) { return sum + chunk.size; }, 0);
    log("synthetic source recorded", sourceChunks.length > 0 && sourceSize > 5000, sourceChunks.length + " chunks, " + sourceSize + " bytes");
    let blob = new Blob(sourceChunks, { type: "video/webm" });
    blob = await GOLDEN_STUDIO_VIDEO.fixDuration(blob, 3000);
    const file = new File([blob], "product-with-audio.webm", { type: "video/webm", lastModified: Date.now() });
    const input = document.getElementById("demoVideoInput");
    const transfer = new DataTransfer();
    transfer.items.add(file);
    input.files = transfer.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
    await waitFor(function () { return document.getElementById("demoVideoStatus").textContent.indexOf("Video loaded locally") !== -1; }, 5000);
    const sourceVideo = document.getElementById("demoVideoPreview");
    log("source loaded", document.getElementById("demoVideoStatus").textContent.indexOf("Video loaded locally") !== -1, document.getElementById("demoVideoStatus").textContent);
    log("source duration", sourceVideo.duration >= 2.5, String(sourceVideo.duration));
    log("source has audio track", sourceVideo.captureStream().getAudioTracks().length === 1);
    log("render button enabled", !document.getElementById("demoRenderBtn").disabled);
    const start = document.getElementById("demoTrimStart");
    const end = document.getElementById("demoTrimEnd");
    start.value = "0.5";
    start.dispatchEvent(new Event("input", { bubbles: true }));
    end.value = "2.0";
    end.dispatchEvent(new Event("input", { bubbles: true }));
    log("trim selected", Number(start.value) === 0.5 && Number(end.value) === 2.0, start.value + "-" + end.value);
    document.getElementById("demoRenderBtn").click();
    const rendered = await waitFor(function () {
      const status = document.getElementById("demoRenderStatus").textContent;
      return status.indexOf("Render complete") !== -1 || status.indexOf("failed") !== -1 || status.indexOf("does not support") !== -1;
    }, 20000);
    const renderStatus = document.getElementById("demoRenderStatus").textContent;
    log("render completed", rendered && renderStatus.indexOf("Render complete") !== -1, renderStatus);
    const preview = document.getElementById("demoRenderedPreview");
    const metaReady = await waitFor(function () { return preview.readyState >= 1; }, 3000);
    log("rendered preview loaded", metaReady && !preview.hidden, "ready=" + preview.readyState + " hidden=" + preview.hidden);
    log("rendered duration", Math.abs(preview.duration - 1.5) < 0.35, String(preview.duration));
    log("rendered dimensions", preview.videoWidth === 320 && preview.videoHeight === 240, preview.videoWidth + "x" + preview.videoHeight);
    log("output metadata visible", !document.getElementById("demoRenderedMeta").hidden && document.getElementById("demoRenderedDuration").textContent !== "—", document.getElementById("demoRenderedDuration").textContent);
    log("audio metadata included", document.getElementById("demoRenderedAudio").textContent.indexOf("Source audio included") !== -1, document.getElementById("demoRenderedAudio").textContent);
    log("rendered format", document.getElementById("demoRenderedType").textContent.indexOf("video/webm") !== -1 && document.getElementById("demoRenderedType").textContent.indexOf("mediarecorder-webm") !== -1, document.getElementById("demoRenderedType").textContent);
    log("progress complete", document.getElementById("demoRenderProgress").value === 100, String(document.getElementById("demoRenderProgress").value));
    log("output says rendered", document.getElementById("demoOutputRendered").textContent.indexOf("Rendered WebM ready") !== -1, document.getElementById("demoOutputRendered").textContent);
    log("download enabled", !document.getElementById("demoDownloadRendered").disabled);
    log("source file preserved", input.files.length === 1 && input.files[0].name === "product-with-audio.webm", input.files.length ? input.files[0].name : "none");
    document.getElementById("demoDownloadRendered").click();
    await wait(800);
    log("download button clicked", true, "browser download directory checked by the harness");
    const playStarted = preview.play();
    await Promise.resolve(playStarted).catch(function () {});
    await wait(500);
    log("rendered preview plays", preview.currentTime > 0.05, String(preview.currentTime));
    const audioBytes = preview.webkitAudioDecodedByteCount;
    log("rendered audio decoded", typeof audioBytes !== "number" || audioBytes > 0, String(audioBytes));
    document.getElementById("demoMute").checked = true;
    document.getElementById("demoMute").dispatchEvent(new Event("change", { bubbles: true }));
    document.getElementById("demoRenderBtn").click();
    const mutedDone = await waitFor(function () {
      const status = document.getElementById("demoRenderStatus").textContent;
      return status.indexOf("Render complete") !== -1 || status.indexOf("failed") !== -1;
    }, 20000);
    log("muted render completed", mutedDone && document.getElementById("demoRenderStatus").textContent.indexOf("Render complete") !== -1, document.getElementById("demoRenderStatus").textContent);
    log("muted metadata", document.getElementById("demoRenderedAudio").textContent.indexOf("Muted by request") !== -1, document.getElementById("demoRenderedAudio").textContent);
    const mutedPreview = document.getElementById("demoRenderedPreview");
    const mutedPlay = mutedPreview.play();
    await Promise.resolve(mutedPlay).catch(function () {});
    await wait(500);
    const mutedAudioBytes = mutedPreview.webkitAudioDecodedByteCount;
    log("muted output has no decoded audio", typeof mutedAudioBytes !== "number" || mutedAudioBytes === 0, String(mutedAudioBytes));
    document.getElementById("demoMute").checked = false;
    document.getElementById("demoMute").dispatchEvent(new Event("change", { bubbles: true }));
    document.getElementById("demoRenderBtn").click();
    await wait(300);
    document.getElementById("demoCancelRender").click();
    const cancelled = await waitFor(function () { return document.getElementById("demoRenderStatus").textContent.indexOf("cancelled") !== -1; }, 5000);
    log("cancel render", cancelled, document.getElementById("demoRenderStatus").textContent);
    log("cancel clears output", document.getElementById("demoRenderedPreview").hidden && document.getElementById("demoDownloadRendered").disabled);
    const corrupt = new File([new Uint8Array([0, 1, 2, 3, 4, 5])], "corrupt.webm", { type: "video/webm" });
    const corruptTransfer = new DataTransfer();
    corruptTransfer.items.add(corrupt);
    input.files = corruptTransfer.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
    const corruptRejected = await waitFor(function () {
      return document.getElementById("demoVideoStatus").textContent.indexOf("could not decode") !== -1;
    }, 3000);
    log("corrupted source rejected", corruptRejected, document.getElementById("demoVideoStatus").textContent);
    return logs;
  } catch (error) {
    log("browser render exception", false, error && error.message ? error.message : String(error));
    return logs;
  }
};
