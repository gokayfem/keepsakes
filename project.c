// Compile with:
// zig cc -target wasm32-freestanding -O3 -nostdlib -ffp-contract=off \
//   -Wl,--no-entry -Wl,--export-memory -o project.wasm project.c
// Inputs are supplied by fast.js. Each trace is prefiltered identically to
// the JS solver. Only the hot voxel loop moves to WebAssembly.
#define N 96
#define EX(name) __attribute__((export_name(#name)))
static float volume[N*N*N];
static double q[N], b[257];
static int left[N*N];

EX(vol) float *vol(void) { return volume; }
EX(coords) double *coords(void) { return q; }
EX(filter) double *filter(void) { return b; }
EX(limits) int *limits(void) { return left; }

EX(add) void add(double x, double y, double z) {
  double dx[N], ux[N];
  for (int i=0; i<N; ++i) {
    double d=q[i]-x;
    dx[i]=d*d;
    ux[i]=q[i]*x;
  }
  for (int iz=0; iz<N; ++iz) {
    double dz=q[iz]-z, nz=1-z*q[iz];
    for (int iy=0; iy<N; ++iy) {
      int row=N*iz+iy, lo=left[row];
      float *v=volume+row*N;
      double dy=q[iy]-y, dd=dz*dz+dy*dy, nn=nz-y*q[iy];
      for (int i=lo; i<N-lo; ++i) {
        double t=128*__builtin_sqrt(dd+dx[i]);
        int k=(int)t;
        v[i]=(float)(v[i]+(nn-ux[i])*(b[k]+(t-k)*(b[k+1]-b[k])));
      }
    }
  }
}
