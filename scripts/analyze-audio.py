"""Optional offline analysis. Requires numpy, scipy and FFmpeg. Never writes masters."""
from pathlib import Path
import numpy as np
from scipy.signal import correlate, find_peaks
import subprocess as sp
import json

for source in sorted(Path('audio-incoming').glob('music-*.wav')):
    raw=sp.check_output(['ffmpeg','-v','error','-i',str(source),'-ac','1','-ar','16000','-f','f32le','-'])
    x=np.frombuffer(raw,dtype='<f4')
    blocks=np.lib.stride_tricks.sliding_window_view(x,1024)[::160]
    spec=np.abs(np.fft.rfft(blocks*np.hanning(1024),axis=1))
    centroid=(spec.sum(axis=0)@np.fft.rfftfreq(1024,1/16000))/spec.sum()
    flux=np.maximum(0,np.diff(np.log1p(spec*10),axis=0)).sum(axis=1)
    ac=correlate(flux-flux.mean(),flux-flux.mean())[len(flux)-1:]
    peaks=find_peaks(ac)[0]
    peaks=peaks[(peaks>=33)&(peaks<=100)]
    bpms=[round(6000/int(i),1) for i in peaks[np.argsort(ac[peaks])[::-1][:3]]]
    rms=np.sqrt(np.mean(x[:len(x)//160*160].reshape(-1,160)**2,axis=1))
    live=np.flatnonzero(rms>10**(-50/20))
    meter=sp.run(['ffmpeg','-hide_banner','-i',str(source),'-af','loudnorm=I=-18:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True,errors='replace').stderr
    levels=json.loads(meter[meter.rfind('{'):meter.rfind('}')+1])
    print(source.name, 'BPM',bpms,'centroid',round(centroid),'RMS',round(10*np.log10(np.mean(x*x)),1),'lead/tail',live[0]/100,(len(rms)-1-live[-1])/100,'I/TP/LRA',*[levels[k] for k in ('input_i','input_tp','input_lra')],flush=True)
