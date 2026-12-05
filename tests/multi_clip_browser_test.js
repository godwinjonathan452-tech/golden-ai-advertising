window.__runMultiClipTest = async function () {
  const logs = [];
  function log(name, ok, detail) { logs.push({ name: name, ok: Boolean(ok), detail: detail || "" }); }
  function wait(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }
  async function waitFor(predicate, timeout) {
    const limit = Date.now() + (timeout || 12000);
    while (Date.now() < limit) {
      if (predicate()) return true;
      await wait(100);
    }
    return false;
  }
  function text(id) { return document.getElementById(id).textContent; }

  async function recordClip(name, color, label, frequency) {
    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 240;
    const ctx = canvas.getContext("2d");
    const draw = function () {
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 320, 240);
      ctx.fillStyle = "#111116";
      ctx.font = "28px Arial";
      ctx.fillText(label, 20, 130);
    };
    draw();
    const audio = new AudioContext();
    await audio.resume();
    const oscillator = audio.createOscillator();
    oscillator.frequency.value = frequency;
    const destination = audio.createMediaStreamDestination();
    oscillator.connect(destination);
    oscillator.start();
    const stream = new MediaStream([
      canvas.captureStream(30).getVideoTracks()[0],
      destination.stream.getAudioTracks()[0]
    ]);
    const recorder = new MediaRecorder(stream, { mimeType: "video/webm;codecs=vp8,opus" });
    const chunks = [];
    recorder.ondataavailable = function (event) { if (event.data && event.data.size) chunks.push(event.data); };
    const stopped = new Promise(function (resolve) { recorder.onstop = resolve; });
    const timer = setInterval(draw, 100);
    recorder.start(250);
    await wait(2600);
    clearInterval(timer);
    recorder.stop();
    await stopped;
    oscillator.stop();
    audio.close();
    let blob = new Blob(chunks, { type: "video/webm" });
    blob = await GOLDEN_STUDIO_VIDEO.fixDuration(blob, 2600);
    return new File([blob], name, { type: "video/webm", lastModified: Date.now() });
  }

  try {
    await wait(500);
    const first = await recordClip("clip-one.webm", "#e7bd65", "CLIP ONE", 440);
    const second = await recordClip("clip-two.webm", "#4aa3df", "CLIP TWO", 660);
    log("synthetic clips recorded", first.size > 5000 && second.size > 5000, first.size + " + " + second.size + " bytes");

    const input = document.getElementById("demoVideoInput");
    const transfer = new DataTransfer();
    transfer.items.add(first);
    transfer.items.add(second);
    input.files = transfer.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));

    const loaded = await waitFor(function () { return text("demoVideoStatus").indexOf("2 clips loaded locally") !== -1; }, 12000);
    log("two clips loaded", loaded, text("demoVideoStatus"));
    const items = function () { return Array.from(document.querySelectorAll("#demoClipList .editor-clip")); };
    log("clip list shows both clips", items().length === 2, String(items().length));
    log("clip summary states two clips", text("demoClipSummary").indexOf("2 clips") !== -1, text("demoClipSummary"));
    log("sequence render button enabled", !document.getElementById("demoRenderBtn").disabled);
    log("sequence preview button enabled", !document.getElementById("demoPreviewSequence").disabled);

    const start = document.getElementById("demoTrimStart");
    const end = document.getElementById("demoTrimEnd");
    start.value = "0.4";
    start.dispatchEvent(new Event("input", { bubbles: true }));
    end.value = "1.4";
    end.dispatchEvent(new Event("input", { bubbles: true }));

    const secondEdit = items()[1].querySelector("button");
    secondEdit.click();
    const editingSecond = await waitFor(function () { return text("demoEditStatus").indexOf("Editing clip 2") !== -1; }, 4000);
    log("second clip selected", editingSecond, text("demoEditStatus"));
    start.value = "0.5";
    start.dispatchEvent(new Event("input", { bubbles: true }));
    end.value = "1.5";
    end.dispatchEvent(new Event("input", { bubbles: true }));

    const upButton = items()[1].querySelectorAll("button")[1];
    upButton.click();
    await wait(200);
    const orderAfterMove = items().map(function (item) { return item.querySelector(".editor-clip-name").textContent; }).join(",");
    log("clip reorder works", orderAfterMove === "clip-two.webm,clip-one.webm", orderAfterMove);
    log("sequence duration updates", text("demoClipSummary").indexOf("0:02.0 selected") !== -1, text("demoClipSummary"));

    document.getElementById("demoPreviewSequence").click();
    const previewStarted = await waitFor(function () { return text("demoEditStatus").indexOf("Previewing the complete sequence") !== -1; }, 3000);
    log("sequence preview starts", previewStarted, text("demoEditStatus"));
    const previewFinished = await waitFor(function () { return text("demoEditStatus").indexOf("Sequence preview finished") !== -1; }, 10000);
    log("sequence preview finishes", previewFinished, text("demoEditStatus"));

    document.getElementById("demoRenderBtn").click();
    const rendered = await waitFor(function () {
      return text("demoRenderStatus").indexOf("Sequence render complete") !== -1
        || text("demoRenderStatus").indexOf("failed") !== -1
        || text("demoRenderStatus").indexOf("does not support") !== -1;
    }, 30000);
    const renderStatus = text("demoRenderStatus");
    log("sequence render completed", rendered && renderStatus.indexOf("Sequence render complete") !== -1, renderStatus);

    const preview = document.getElementById("demoRenderedPreview");
    const metaReady = await waitFor(function () { return preview.readyState >= 1; }, 4000);
    log("sequence preview loaded", metaReady && !preview.hidden, "ready=" + preview.readyState + " hidden=" + preview.hidden);
    log("sequence duration is 2 seconds", Math.abs(preview.duration - 2.0) < 0.4, String(preview.duration));
    log("sequence dimensions", preview.videoWidth === 320 && preview.videoHeight === 240, preview.videoWidth + "x" + preview.videoHeight);
    log("sequence audio metadata", text("demoRenderedAudio").indexOf("Source audio included") !== -1, text("demoRenderedAudio"));
    log("sequence format states two clips", text("demoRenderedType").indexOf("2 clips") !== -1, text("demoRenderedType"));
    log("sequence progress complete", document.getElementById("demoRenderProgress").value === 100, String(document.getElementById("demoRenderProgress").value));
    log("sequence download enabled", !document.getElementById("demoDownloadRendered").disabled);
    log("source files preserved", input.files.length === 2 && input.files[0].name === "clip-one.webm" && input.files[1].name === "clip-two.webm", input.files.length + " files");

    document.getElementById("demoDownloadRendered").click();
    await wait(800);
    log("sequence download clicked", true, "browser download directory checked by the harness");

    const play = preview.play();
    await Promise.resolve(play).catch(function () {});
    await wait(500);
    log("sequence preview plays", preview.currentTime > 0.05, String(preview.currentTime));
    const audioBytes = preview.webkitAudioDecodedByteCount;
    log("sequence audio decoded", typeof audioBytes !== "number" || audioBytes > 0, String(audioBytes));

    document.getElementById("demoRenderBtn").click();
    await wait(250);
    document.getElementById("demoCancelRender").click();
    const cancelled = await waitFor(function () { return text("demoRenderStatus").indexOf("cancelled") !== -1; }, 5000);
    log("sequence cancel works", cancelled, text("demoRenderStatus"));
    log("sequence cancel clears output", preview.hidden && document.getElementById("demoDownloadRendered").disabled);

    const mute = document.getElementById("demoMute");
    mute.checked = true;
    mute.dispatchEvent(new Event("change", { bubbles: true }));
    document.getElementById("demoRenderBtn").click();
    const mutedDone = await waitFor(function () {
      return text("demoRenderStatus").indexOf("Sequence render complete") !== -1
        || text("demoRenderStatus").indexOf("failed") !== -1;
    }, 30000);
    log("muted sequence render completed", mutedDone && text("demoRenderStatus").indexOf("Sequence render complete") !== -1, text("demoRenderStatus"));
    log("muted sequence metadata", text("demoRenderedAudio").indexOf("Muted by request") !== -1, text("demoRenderedAudio"));
    const mutedPlay = preview.play();
    await Promise.resolve(mutedPlay).catch(function () {});
    await wait(500);
    const mutedAudioBytes = preview.webkitAudioDecodedByteCount;
    log("muted sequence has no decoded audio", typeof mutedAudioBytes !== "number" || mutedAudioBytes === 0, String(mutedAudioBytes));
    mute.checked = false;
    mute.dispatchEvent(new Event("change", { bubbles: true }));

    document.getElementById("demoSavePlan").click();
    await wait(100);
    let savedSchema = "";
    try {
      const saved = JSON.parse(localStorage.getItem("goldenAdvertisingDemoEditV1") || "null");
      savedSchema = saved ? saved.schema : "";
    } catch (error) {
      savedSchema = "parse-error";
    }
    log("sequence plan saves", savedSchema === "golden-demo-sequence/v1", savedSchema);
    document.getElementById("demoClearPlan").click();
    await wait(100);
    log("sequence plan clears", text("demoOutputPlan") === "Not saved", text("demoOutputPlan"));

    const beforeRemoveFiles = input.files.length;
    items()[0].querySelectorAll("button")[3].click();
    await wait(400);
    log("remove clip keeps source files", items().length === 1 && input.files.length === beforeRemoveFiles, items().length + " cards, " + input.files.length + " source files");

    return logs;
  } catch (error) {
    log("multi-clip browser exception", false, error && error.message ? error.message : String(error));
    return logs;
  }
};
