/* Hands what the microphone hears to the page, in small pieces. Nothing is stored or sent anywhere. */
registerProcessor("ear", class extends AudioWorkletProcessor {
  block = new Float32Array(512);
  at = 0;
  process([given]) {
    if (!given.length) return true;
    for (let i = 0; i < given[0].length; i++) {
      this.block[this.at++] = given[0][i];
      if (this.at === 512) { this.port.postMessage({ block: this.block, end: currentFrame + i + 1 }, [this.block.buffer]); this.block = new Float32Array(512); this.at = 0; }
    }
    return true;
  }
});
