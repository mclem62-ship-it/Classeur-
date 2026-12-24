# axes qui séparent le mieux les cartes malgré reflets, lumière et cadrage imparfait
import numpy as np,sys,scipy.linalg as sl
T=sys.argv[1];out=sys.argv[2];D=64
C=np.fromfile(T+'/clean.f32','<f4').reshape(-1,528).astype(np.float64);A=np.fromfile(T+'/aug.f32','<f4').reshape(-1,528).astype(np.float64);I=np.repeat(np.fromfile(T+'/aug.idx','<u4'),12)
m=C.mean(0);d=A-C[I];Sw=d.T@d/len(d);St=np.cov(C.T);Sw+=np.eye(528)*np.trace(Sw)/528*.02
w,V=sl.eigh(St,Sw);o=np.argsort(-w)[:D];print('valeurs propres',np.round(w[o][[0,7,15,31,47,63]],2));P=V[:,o]*np.sqrt(w[o]/(1+w[o]))
np.concatenate([m,P.ravel()]).astype('<f4').tofile(out);print('modèle',P.shape)
