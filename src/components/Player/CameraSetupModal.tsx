import React, { useEffect, useState, useRef } from 'react';
import { Camera, Mic, Video, VideoOff, Check, X } from 'lucide-react';

interface CameraSetupModalProps {
  onConfirm: (stream: MediaStream | null, cameraEnabled: boolean, micEnabled: boolean) => void;
  onClose: () => void;
}

export const CameraSetupModal: React.FC<CameraSetupModalProps> = ({ onConfirm, onClose }) => {
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedVideoId, setSelectedVideoId] = useState<string>('');
  const [selectedAudioId, setSelectedAudioId] = useState<string>('');
  const [cameraEnabled, setCameraEnabled] = useState<boolean>(true);
  const [micEnabled, setMicEnabled] = useState<boolean>(true);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  // Set once the stream is handed to the app, so unmounting the modal
  // doesn't switch off the camera the player just confirmed.
  const handedOffRef = useRef(false);

  useEffect(() => {
    let disposed = false;
    async function getDevices() {
      let tempStream: MediaStream | null = null;
      try {
        tempStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true }).catch(() => null);
        if (disposed) return;
        const devices = await navigator.mediaDevices.enumerateDevices();
        if (disposed) return;
        const vDevs = devices.filter((d) => d.kind === 'videoinput');
        const aDevs = devices.filter((d) => d.kind === 'audioinput');

        setVideoDevices(vDevs);
        setAudioDevices(aDevs);

        if (vDevs.length > 0) setSelectedVideoId(vDevs[0].deviceId);
        if (aDevs.length > 0) setSelectedAudioId(aDevs[0].deviceId);
      } catch (e) {
        console.warn('Camera device enumeration notice:', e);
      } finally {
        tempStream?.getTracks().forEach((t) => t.stop());
      }
    }
    getDevices();
    return () => { disposed = true; };
  }, []);

  useEffect(() => {
    let activeStream: MediaStream | null = null;
    let cancelled = false;

    async function startPreview() {
      // The previous effect owns and releases its stream during cleanup.
      setStream(null);
      if (videoRef.current) videoRef.current.srcObject = null;
      if (!cameraEnabled && !micEnabled) return;

      try {
        const newStream = await navigator.mediaDevices.getUserMedia({
          video: cameraEnabled ? (selectedVideoId ? { deviceId: { exact: selectedVideoId } } : true) : false,
          audio: micEnabled ? (selectedAudioId ? { deviceId: { exact: selectedAudioId } } : true) : false,
        });
        // The settings changed (or the modal closed) while we waited for
        // permission: release this camera instead of leaving it running.
        if (cancelled) {
          newStream.getTracks().forEach((t) => t.stop());
          return;
        }
        activeStream = newStream;

        setStream(activeStream);
        if (videoRef.current) {
          videoRef.current.srcObject = activeStream;
        }
      } catch (err) {
        console.warn('Media preview error:', err);
      }
    }

    startPreview();

    return () => {
      cancelled = true;
      if (activeStream && !handedOffRef.current) {
        activeStream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [selectedVideoId, selectedAudioId, cameraEnabled, micEnabled]);

  const handleSave = () => {
    handedOffRef.current = true;
    onConfirm(stream, cameraEnabled, micEnabled);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden p-6 space-y-5 text-slate-100">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Camera className="w-5 h-5 text-emerald-400" />
            <h3 className="font-black text-base uppercase tracking-wide">WEBCAM & MIC SETUP</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative w-full aspect-video rounded-2xl bg-slate-950 overflow-hidden border border-slate-800 flex items-center justify-center shadow-inner">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover ${cameraEnabled && stream ? 'opacity-100' : 'opacity-0'}`}
          />
          {(!cameraEnabled || !stream) && (
            <div className="flex flex-col items-center gap-2 text-slate-500 text-xs font-semibold">
              <VideoOff className="w-8 h-8 text-red-400" />
              CAMERA TURNED OFF
            </div>
          )}
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-300 mb-1">
              <span className="flex items-center gap-1.5">
                <Video className="w-3.5 h-3.5 text-emerald-400" /> CAMERA DEVICE
              </span>
              <button
                onClick={() => setCameraEnabled(!cameraEnabled)}
                className={`text-[10px] uppercase font-black px-2 py-0.5 rounded border ${
                  cameraEnabled ? 'bg-emerald-950 text-emerald-400 border-emerald-500/50' : 'bg-red-950 text-red-400 border-red-500/50'
                }`}
              >
                {cameraEnabled ? 'ENABLED' : 'DISABLED'}
              </button>
            </div>
            <select
              value={selectedVideoId}
              onChange={(e) => setSelectedVideoId(e.target.value)}
              disabled={!cameraEnabled}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              {videoDevices.map((d) => (
                <option key={d.deviceId} value={d.deviceId}>
                  {d.label || `Camera ${d.deviceId.substring(0, 5)}`}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-300 mb-1">
              <span className="flex items-center gap-1.5">
                <Mic className="w-3.5 h-3.5 text-emerald-400" /> MICROPHONE
              </span>
              <button
                onClick={() => setMicEnabled(!micEnabled)}
                className={`text-[10px] uppercase font-black px-2 py-0.5 rounded border ${
                  micEnabled ? 'bg-emerald-950 text-emerald-400 border-emerald-500/50' : 'bg-red-950 text-red-400 border-red-500/50'
                }`}
              >
                {micEnabled ? 'ENABLED' : 'DISABLED'}
              </button>
            </div>
            <select
              value={selectedAudioId}
              onChange={(e) => setSelectedAudioId(e.target.value)}
              disabled={!micEnabled}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
            >
              {audioDevices.map((d) => (
                <option key={d.deviceId} value={d.deviceId}>
                  {d.label || `Microphone ${d.deviceId.substring(0, 5)}`}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          disabled={(cameraEnabled || micEnabled) && !stream}
          onClick={handleSave}
          className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-black rounded-xl hover:brightness-110 transition-all text-sm uppercase tracking-wider shadow-lg flex items-center justify-center gap-2"
        >
          <Check className="w-4 h-4 stroke-[3]" />
          READY TO PLAY
        </button>
      </div>
    </div>
  );
};
