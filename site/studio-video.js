/*
 * GOLDEN AI ADVERTISING STUDIO — WebM duration repair
 * Version 1.2.1 · Founder: Godwin Jonathan
 *
 * MediaRecorder can write a WebM Segment without an Info/Duration element.
 * Some players then report Infinity and cannot seek. This module inserts or
 * updates the standard EBML Duration element locally. No server, no dependency.
 */

(function (global) {
    "use strict";

    const ID = {
        SEGMENT: 0x18538067,
        INFO: 0x1549a966,
        TIMECODE_SCALE: 0x2ad7b1,
        DURATION: 0x4489
    };

    function vintLength(first) {
        if (!first) return 0;
        let length = 1;
        let mask = 0x80;
        while (length <= 8 && !(first & mask)) {
            length += 1;
            mask >>= 1;
        }
        return length <= 8 ? length : 0;
    }

    function readVint(bytes, position, keepMarker) {
        const length = vintLength(bytes[position]);
        if (!length || position + length > bytes.length) return null;
        let value = keepMarker ? bytes[position] : bytes[position] & ((0x80 >> (length - 1)) - 1);
        for (let index = 1; index < length; index += 1) {
            value = value * 256 + bytes[position + index];
        }
        return { value: value, length: length };
    }

    function sizeIsUnknown(bytes, position, length) {
        const marker = 0x80 >> (length - 1);
        if ((bytes[position] & marker) === 0) return false;
        if ((bytes[position] & (marker - 1)) !== (marker - 1)) return false;
        for (let index = 1; index < length; index += 1) {
            if (bytes[position + index] !== 0xff) return false;
        }
        return true;
    }

    function readElement(bytes, position) {
        if (position >= bytes.length) return null;
        const id = readVint(bytes, position, true);
        if (!id) return null;
        const sizePosition = position + id.length;
        const size = readVint(bytes, sizePosition, false);
        if (!size) return null;
        const dataStart = sizePosition + size.length;
        const unknown = sizeIsUnknown(bytes, sizePosition, size.length);
        const dataEnd = unknown ? bytes.length : dataStart + size.value;
        if (dataEnd > bytes.length) return null;
        return {
            start: position,
            id: id.value,
            idLength: id.length,
            size: size.value,
            sizeLength: size.length,
            sizePosition: sizePosition,
            dataStart: dataStart,
            dataEnd: dataEnd,
            sizeUnknown: unknown
        };
    }

    function readUint(bytes, start, length) {
        let value = 0;
        for (let index = 0; index < length; index += 1) {
            value = value * 256 + bytes[start + index];
        }
        return value;
    }

    function encodeSize(value) {
        let length = 1;
        while (length <= 8 && value >= Math.pow(2, 7 * length) - 1) length += 1;
        if (length > 8) return null;
        const output = new Uint8Array(length);
        let remaining = value;
        for (let index = length - 1; index >= 0; index -= 1) {
            output[index] = remaining & 0xff;
            remaining = Math.floor(remaining / 256);
        }
        output[0] |= 0x80 >> (length - 1);
        return output;
    }

    function locateInfo(bytes) {
        let position = 0;
        let segment = null;
        while (position < bytes.length) {
            const element = readElement(bytes, position);
            if (!element) break;
            if (element.id === ID.SEGMENT) {
                segment = element;
                break;
            }
            if (element.sizeUnknown) break;
            position = element.dataEnd;
        }
        if (!segment) return null;

        const limit = segment.sizeUnknown ? bytes.length : segment.dataEnd;
        let cursor = segment.dataStart;
        while (cursor < limit) {
            const element = readElement(bytes, cursor);
            if (!element) break;
            if (element.id === ID.INFO) {
                if (element.sizeUnknown) return null;
                return { segment: segment, info: element };
            }
            if (element.sizeUnknown) break;
            cursor = element.dataEnd;
        }
        return null;
    }

    function scanInfo(bytes, info) {
        let scale = 1000000;
        let duration = null;
        let cursor = info.dataStart;
        while (cursor < info.dataEnd) {
            const element = readElement(bytes, cursor);
            if (!element || element.dataEnd > info.dataEnd) break;
            if (element.id === ID.TIMECODE_SCALE) {
                const value = readUint(bytes, element.dataStart, element.size);
                if (value > 0) scale = value;
            }
            if (element.id === ID.DURATION) duration = element;
            cursor = element.dataEnd;
        }
        return { scale: scale, duration: duration };
    }

    function hasDuration(bytes) {
        const input = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
        const location = locateInfo(input);
        if (!location) return false;
        return Boolean(scanInfo(input, location.info).duration);
    }

    function fixDurationBytes(bytes, durationMs) {
        const input = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
        const milliseconds = Number(durationMs);
        if (!Number.isFinite(milliseconds) || milliseconds <= 0) return null;

        const location = locateInfo(input);
        if (!location) return null;
        const info = location.info;
        const segment = location.segment;
        const scanned = scanInfo(input, info);
        const ticks = milliseconds * 1000000 / (scanned.scale || 1000000);

        if (scanned.duration) {
            if (scanned.duration.size !== 4 && scanned.duration.size !== 8) return null;
            const output = new Uint8Array(input);
            const view = new DataView(output.buffer, output.byteOffset, output.byteLength);
            if (scanned.duration.size === 4) {
                view.setFloat32(scanned.duration.dataStart, ticks, false);
            } else {
                view.setFloat64(scanned.duration.dataStart, ticks, false);
            }
            return output;
        }

        const durationElement = new Uint8Array(11);
        durationElement[0] = 0x44;
        durationElement[1] = 0x89;
        durationElement[2] = 0x88;
        new DataView(durationElement.buffer).setFloat64(3, ticks, false);

        const newInfoSize = info.size + durationElement.length;
        const newSizeBytes = encodeSize(newInfoSize);
        if (!newSizeBytes) return null;

        const newHeader = new Uint8Array(info.idLength + newSizeBytes.length);
        newHeader.set(input.subarray(info.start, info.start + info.idLength), 0);
        newHeader.set(newSizeBytes, info.idLength);

        const before = input.subarray(0, info.start);
        const payload = input.subarray(info.dataStart, info.dataEnd);
        const after = input.subarray(info.dataEnd);
        const output = new Uint8Array(
            before.length + newHeader.length + payload.length + durationElement.length + after.length
        );
        let position = 0;
        output.set(before, position);
        position += before.length;
        output.set(newHeader, position);
        position += newHeader.length;
        output.set(payload, position);
        position += payload.length;
        output.set(durationElement, position);
        position += durationElement.length;
        output.set(after, position);

        if (!segment.sizeUnknown) {
            const newSegmentSize = segment.size + (output.length - input.length);
            const segmentSizeBytes = encodeSize(newSegmentSize);
            if (!segmentSizeBytes || segmentSizeBytes.length !== segment.sizeLength) return null;
            output.set(segmentSizeBytes, segment.sizePosition);
        }
        return output;
    }

    async function fixDuration(blob, durationMs) {
        if (!blob || typeof blob.arrayBuffer !== "function") return blob;
        try {
            const bytes = new Uint8Array(await blob.arrayBuffer());
            const fixed = fixDurationBytes(bytes, durationMs);
            if (!fixed) return blob;
            return new Blob([fixed], { type: blob.type || "video/webm" });
        } catch (error) {
            return blob;
        }
    }

    global.GOLDEN_STUDIO_VIDEO = {
        fixDuration: fixDuration,
        fixDurationBytes: fixDurationBytes,
        hasDuration: hasDuration
    };
})(typeof window !== "undefined" ? window : globalThis);
