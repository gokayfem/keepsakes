 // The sphere denotes the virtual sensor array. It recedes after measurement.
 c+=listening*rim*(gauss((r-1.)*unit*.77)*.9+.22*exp(-abs(r-1.)*58.));
 c+=listening*ice*.14*gauss((r-.982)*unit*.77);
 outc=vec4(sqrt(max(c,0.)/6.),1.);
}
