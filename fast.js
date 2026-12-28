// Loaded after physics.js and const wasm64. An unavailable or blocked
// WebAssembly runtime automatically retains the original JS implementation.
if (typeof WebAssembly !== "undefined" && N === 96 && L === 257) {
  try {
    const binary = Uint8Array.from(atob(wasm64), c => c.charCodeAt(0));
    const api = new WebAssembly.Instance(new WebAssembly.Module(binary)).exports;
    const mem = api.memory.buffer;
    const a = new Float32Array(mem, api.vol(), size);
    const b = new Float64Array(mem, api.filter(), L);
    const bounds = new Int32Array(mem, api.limits(), N*N);
    new Float64Array(mem, api.coords(), N).set(coord);
    for (let z=0; z<N; z++) for (let y=0; y<N; y++) {
      const rad = .92**2 - coord[z]**2 - coord[y]**2;
      bounds[z*N + y] = rad <= 0 ? N : Math.max(0, Math.ceil((1 - Math.sqrt(rad)/edge)*N/2 - .5));
    }
    project = function projectWasm(traces, ids, cb=null) {
      const kinds = [1,5,18,55,140,ids.length];
      let sumW = 0;
      a.fill(0);
      for (let ii=0; ii<ids.length; ii++) {
        const i=ids[ii], {x,y,z,w}=recv[i], t=traces[i];
        for (let j=2; j<255; j++) b[j]=w*2*(t[j]-j*(8*(t[j+1]-t[j-1])-t[j+2]+t[j-2])/12)*(128/j)**3;
        api.add(x,y,z);
        sumW += w;
        if (cb && kinds.includes(ii+1)) {
          const out = new Float32Array(size);
          for (let j=0; j<size; j++) out[j] = a[j]/sumW;
          cb(ii+1, out);
        }
      }
      // Return a separately owned buffer. The partial sum may be needed after
      // another projection starts or transferred out of the worker.
      return a.slice();
    };
  } catch (error) {
    console.warn("WebAssembly unavailable, using JavaScript backprojection", error);
  }
}
