import { useEffect, useRef, useState } from 'react';
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';

export type Expression = { frames: number; face: number; smile: number };

// Video stays on this device. Only counts are kept; no one is identified.
export default function Camera({ stats }: { stats: Expression }) {
  const video = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!on) return;
    let timer: number | undefined;
    let stream: MediaStream | undefined;
    let cancelled = false;
    (async () => {
      const files = await FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
      const model = await FaceLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task' },
        outputFaceBlendshapes: true,
        runningMode: 'VIDEO',
      });
      stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (cancelled) return stream.getTracks().forEach((t) => t.stop());
      video.current!.srcObject = stream;
      await video.current!.play();
      timer = window.setInterval(() => {
        const shapes = model.detectForVideo(video.current!, performance.now()).faceBlendshapes?.[0]?.categories;
        stats.frames++;
        if (!shapes) return;
        stats.face++;
        if (shapes.some((s) => s.categoryName.startsWith('mouthSmile') && s.score > 0.4)) stats.smile++;
      }, 500);
    })().catch(() => setNote('Camera analysis is unavailable.'));
    return () => {
      cancelled = true;
      clearInterval(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [on, stats]);

  return (
    <div>
      <label><input type="checkbox" style={{ width: 'auto' }} checked={on} onChange={(e) => setOn(e.target.checked)} /> Analyze my expressions with the camera</label>
      {on && <video ref={video} muted playsInline width={200} />}
      <p>{note}</p>
    </div>
  );
}
