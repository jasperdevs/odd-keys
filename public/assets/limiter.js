/* Keeps loud chords from distorting. It looks at each sample as it comes, so it adds no delay between the key and the sound. */
registerProcessor("limiter", class extends AudioWorkletProcessor {
  gain = 1;
  back = 1 - Math.exp(-1 / (sampleRate * 0.25));
  process([given], [out]) {
    if (!given.length) return true;
    for (let i = 0; i < out[0].length; i++) {
      let peak = 0;
      for (const channel of given) peak = Math.max(peak, Math.abs(channel[i]));
      const most = peak > 0.92 ? 0.92 / peak : 1;
      this.gain = most < this.gain ? most : Math.min(most, this.gain + (1 - this.gain) * this.back);
      for (let c = 0; c < out.length; c++) out[c][i] = (given[c] ?? given[0])[i] * this.gain;
    }
    return true;
  }
});
