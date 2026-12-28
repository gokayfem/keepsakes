"""Small joint-embedding predictor. Train on synthetic surface recordings only."""
import json, math
import torch as t
from torch import nn
import numpy as np
t.manual_seed(6)
t.set_num_threads(3)
data=t.from_numpy(np.fromfile('data.f32',dtype=np.float32).reshape(-1,5,257))
data=data/(data[:,:4].square().mean((1,2),keepdim=True).sqrt()+1e-9)
W,K=48,14
tr,te=data[:20000],data[20000:]
def sample(data,n):
    sel=t.randint(len(data),(n,))
    ts=t.randint(2,208,(n,))[:,None]+t.arange(W)
    x=data[sel[:,None],:,ts].transpose(1,2)
    return x[:,:4],x[:,4]
E=nn.Linear(W,K,bias=False)
B=nn.Linear(W,K,bias=False)
with t.no_grad():
    E.weight.copy_(math.sqrt(2/W)*t.cos(math.pi*t.arange(K)[:,None]*(t.arange(W)+.5)/W))
    E.weight[0]/=math.sqrt(2)
B.load_state_dict(E.state_dict())
B.requires_grad_(False)
net=nn.Sequential(nn.Linear(4*K,128,bias=False),nn.ReLU(),nn.Linear(128,128,bias=False),nn.ReLU(),nn.Linear(128,K,bias=False))
opt=t.optim.Adam([{'params':net.parameters()}, {'params':E.parameters(),'lr':.00012}], lr=.0015)
steps=20000
sched=t.optim.lr_scheduler.CosineAnnealingLR(opt,steps)
def forward(x):
    z=E(x)
    return net(z.flatten(1))+.5*(z[:,1]+z[:,2])
def export():
    with t.no_grad():
        _,y=sample(tr,32768)
        D=t.linalg.lstsq(B(y).double(),y.double()).solution.T.float()
        weights=[E.weight,net[0].weight,net[2].weight,net[4].weight,D,B.weight]
        json.dump([np.round(m.detach().numpy().astype(float),7).tolist() for m in weights],open('weights.json','w'),separators=(',',':'))
        x,y=sample(te,8192)
        for pred in [x[:,1:3].mean(1),forward(x)@D.T]:
            w=slice(14,34)
            print('test central NRMSE',((pred[:,w]-y[:,w]).norm()/y[:,w].norm()).item(),flush=True)
for i in range(steps):
    x,y=sample(tr,640)
    # Latent regression; retain variance with a tied linear projection penalty.
    pred=forward(x)
    loss=(pred-B(y)).square().mean()+5*(E(x)@E.weight-x).square().mean()
    opt.zero_grad()
    loss.backward()
    opt.step()
    sched.step()
    with t.no_grad(): B.weight.lerp_(E.weight,.005)
    if (i+1)%4000==0:
        print(i,loss.item(),flush=True)
        export()
